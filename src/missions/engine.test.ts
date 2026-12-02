import {describe,it,expect} from 'vitest';
import {
  circuitLevels,
  evaluateCircuit,
  missionOrder,
  missionReducer,
  questions,
  startMission,
  vaultCode,
} from './engine';
import {gameReducer,initialState,type GameState} from '../game/game';
import {story} from '../data/story';
import {restoreGame} from '../game/persistence';

const levelSolutions: readonly (readonly [number,number][])[] = [
  [[1,2],[4,2],[5,3]],
  [[4,3],[5,1],[6,2],[10,1],[11,2]],
  [[9,2],[5,3],[6,3],[2,2],[3,2]],
];

describe('missions',()=>{
  it('validates answers and disallows stale questions',()=>{
    expect(questions.identity.some(q=>q.prompt.includes('02/05/2022')&&q.options[q.correct]==='Un aniversario')).toBe(true);
    let s=startMission('identity');
    expect(missionReducer(s,{type:'ANSWER',missionId:'identity',index:1,option:0})).toBe(s);
    s=missionReducer(s,{type:'ANSWER',missionId:'identity',index:0,option:0});
    expect(s).toMatchObject({error:true,index:0});
    questions.identity.forEach((q,index)=>{s=missionReducer(s,{type:'ANSWER',missionId:'identity',index,option:q.correct});});
    expect(s.status).toBe('done');
  });
  it('validates circuit rotation, timeout/retry, and requires solved path before advancing',()=>{
    let s=startMission('memory');
    if(s.id!=='memory'||s.status!=='active') throw Error('Expected active circuit mission');
    expect(evaluateCircuit(circuitLevels[0],s.rotations).solved).toBe(false);
    expect(missionReducer(s,{type:'CIRCUIT_NEXT',level:0,attempt:0})).toBe(s);
    expect(missionReducer(s,{type:'CIRCUIT_ROTATE',level:0,attempt:0,cell:0})).toBe(s);
    expect(missionReducer(s,{type:'CIRCUIT_ROTATE',level:0,attempt:0,cell:8})).toBe(s);

    s=missionReducer(s,{type:'CIRCUIT_TIMEOUT',level:0,attempt:0});
    expect(s).toMatchObject({timedOut:true,attempt:0});
    expect(missionReducer(s,{type:'CIRCUIT_ROTATE',level:0,attempt:0,cell:1})).toBe(s);
    s=missionReducer(s,{type:'CIRCUIT_RETRY',level:0,attempt:0});
    expect(s).toMatchObject({timedOut:false,attempt:1});

    for(const [cell,turns] of levelSolutions[0]){
      for(let t=0;t<turns;t++) s=missionReducer(s,{type:'CIRCUIT_ROTATE',level:0,attempt:1,cell});
    }
    if(s.id!=='memory'||s.status!=='active') throw Error('Expected active circuit mission');
    expect(evaluateCircuit(circuitLevels[0],s.rotations).solved).toBe(true);
    expect(missionReducer(s,{type:'CIRCUIT_TIMEOUT',level:0,attempt:1})).toBe(s);
    expect(missionReducer(s,{type:'CIRCUIT_ROTATE',level:0,attempt:1,cell:1})).toBe(s);
    s=missionReducer(s,{type:'CIRCUIT_NEXT',level:0,attempt:1});
    expect(s).toMatchObject({id:'memory',status:'active',level:1,attempt:0});
  });
  it('requires all fragments in order',()=>{
    expect(vaultCode([])).toBeNull();
    expect(vaultCode(['memory','identity','mystery'])).toBeNull();
    expect(vaultCode(missionOrder)).toBe('020522');
  });
  it('completes the entire operation and restores it from the journal',()=>{
    let s:GameState=gameReducer(initialState,{type:'CONNECT'});
    const chat=(choiceId:string)=>{
      if(s.phase!=='chat')throw Error('Expected chat');
      const id=s.conversation.nodeId;
      for(let index=0;index<story[id as keyof typeof story].messages.length;index++)s=gameReducer(s,{type:'REVEAL',nodeId:id,index});
      s=gameReducer(s,{type:'SELECT',nodeId:id,choiceId});
    };
    chat('who');chat('continue');chat('start');
    expect(gameReducer(s,{type:'MISSION_CONTINUE',missionId:'identity'})).toBe(s);
    questions.identity.forEach((q,index)=>{s=gameReducer(s,{type:'ANSWER',missionId:'identity',index,option:q.correct});});
    s=gameReducer(s,{type:'MISSION_CONTINUE',missionId:'identity'});chat('next');
    levelSolutions.forEach((moves,level)=>{
      for(const [cell,turns] of moves){
        for(let t=0;t<turns;t++) s=gameReducer(s,{type:'CIRCUIT_ROTATE',level,attempt:0,cell});
      }
      s=gameReducer(s,{type:'CIRCUIT_NEXT',level,attempt:0});
    });
    s=gameReducer(s,{type:'MISSION_CONTINUE',missionId:'memory'});chat('next');
    questions.mystery.forEach((q,index)=>{s=gameReducer(s,{type:'ANSWER',missionId:'mystery',index,option:q.correct});});
    s=gameReducer(s,{type:'MISSION_CONTINUE',missionId:'mystery'});chat('vault');
    expect(s.phase).toBe('vault');
    expect(gameReducer(s,{type:'UNLOCK',code:'000000'})).toBe(s);
    s=gameReducer(s,{type:'UNLOCK',code:'020522'});
    expect(s.phase).toBe('reward');
    expect(restoreGame(JSON.stringify({version:1,events:s.journal}))).toEqual(s);
  });
});
