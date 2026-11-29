import {describe,it,expect} from 'vitest';
import {missionReducer,startMission,questions,sequences,vaultCode,missionOrder} from './engine';
import {gameReducer,initialState,type GameState} from '../game/game';
import {story} from '../data/story';
import {restoreGame} from '../game/persistence';
describe('missions',()=>{
  it('validates answers and disallows stale questions',()=>{
    let s=startMission('identity');
    expect(missionReducer(s,{type:'ANSWER',missionId:'identity',index:1,option:0})).toBe(s);
    s=missionReducer(s,{type:'ANSWER',missionId:'identity',index:0,option:1});
    expect(s).toMatchObject({error:true,index:0});
    questions.identity.forEach((q,index)=>{s=missionReducer(s,{type:'ANSWER',missionId:'identity',index,option:q.correct});});
    expect(s.status).toBe('done');
  });
  it('requires memory readiness and the correct ordered sequence',()=>{
    let s=startMission('memory');
    expect(missionReducer(s,{type:'MEMORY_PRESS',level:0,attempt:0,index:0,cell:1})).toBe(s);
    s=missionReducer(s,{type:'MEMORY_READY',level:0,attempt:0});
    s=missionReducer(s,{type:'MEMORY_PRESS',level:0,attempt:0,index:0,cell:0});
    expect(s).toMatchObject({mode:'failed'});
    s=missionReducer(s,{type:'MEMORY_RETRY',level:0,attempt:0});
    expect(s).toMatchObject({mode:'preview',attempt:1});
  });
  it('requires all fragments in order',()=>{
    expect(vaultCode([])).toBeNull();
    expect(vaultCode(['memory','identity','mystery'])).toBeNull();
    expect(vaultCode(missionOrder)).toBe('251006');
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
    sequences.forEach((sequence,level)=>{
      s=gameReducer(s,{type:'MEMORY_READY',level,attempt:0});
      sequence.forEach((cell,index)=>{s=gameReducer(s,{type:'MEMORY_PRESS',level,attempt:0,index,cell});});
    });
    s=gameReducer(s,{type:'MISSION_CONTINUE',missionId:'memory'});chat('next');
    questions.mystery.forEach((q,index)=>{s=gameReducer(s,{type:'ANSWER',missionId:'mystery',index,option:q.correct});});
    s=gameReducer(s,{type:'MISSION_CONTINUE',missionId:'mystery'});chat('vault');
    expect(s.phase).toBe('vault');
    expect(gameReducer(s,{type:'UNLOCK',code:'000000'})).toBe(s);
    s=gameReducer(s,{type:'UNLOCK',code:'251006'});
    expect(s.phase).toBe('reward');
    expect(restoreGame(JSON.stringify({version:1,events:s.journal}))).toEqual(s);
  });
});
