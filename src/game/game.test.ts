import { describe, expect, it } from 'vitest';
import { gameReducer, initialState, type GameState } from './game';
import { restoreGame } from './persistence';
import { story } from '../data/story';
import { getChoices } from '../conversation/engine';

function finishNode(state: GameState): GameState {
  if (state.phase !== 'chat') throw Error('Expected chat');
  const id=state.conversation.nodeId;
  for(let i=state.conversation.revealed;i<story[id as keyof typeof story].messages.length;i++) state=gameReducer(state,{type:'REVEAL',nodeId:id,index:i});
  return state;
}
function select(state:GameState,choiceId:string):GameState {
  if(state.phase!=='chat') throw Error('Expected chat');
  return gameReducer(state,{type:'SELECT',nodeId:state.conversation.nodeId,choiceId});
}
describe('narrative flow',()=>{
  it('rejects actions before connection',()=>expect(gameReducer(initialState,{type:'SELECT',nodeId:'intro',choiceId:'who'})).toBe(initialState));
  it('blocks replies until all messages arrive',()=>{
    const s=gameReducer(initialState,{type:'CONNECT'});
    expect(select(s,'who')).toBe(s);
    if(s.phase==='chat') expect(getChoices(story,s.conversation)).toEqual([]);
  });
  it('ignores duplicate or stale timers and unknown choices',()=>{
    const s=gameReducer(initialState,{type:'CONNECT'});
    const first=gameReducer(s,{type:'REVEAL',nodeId:'intro',index:0});
    expect(gameReducer(first,{type:'REVEAL',nodeId:'intro',index:0})).toBe(first);
    expect(gameReducer(first,{type:'REVEAL',nodeId:'briefing',index:1})).toBe(first);
    const ready=finishNode(first);
    expect(select(ready,'invalid')).toBe(ready);
  });
  it.each([['who','identity'],['listen','ready']])('follows branch %s to %s and unlocks mission', (choice,node)=>{
    let s=select(finishNode(gameReducer(initialState,{type:'CONNECT'})),choice);
    expect(s.phase==='chat'&&s.conversation.nodeId).toBe(node);
    s=select(finishNode(s),'continue');
    expect(s.phase==='chat'&&s.conversation.nodeId).toBe('briefing');
    s=select(finishNode(s),'start');
    expect(s.phase).toBe('mission');
    if(s.phase==='mission') expect(s.conversation.transcript.filter(m=>m.sender==='player')).toHaveLength(3);
    expect(restoreGame(JSON.stringify({version:1,events:s.journal}))).toEqual(s);
  });
  it('restores partial progress and rejects corrupt saves',()=>{
    const s=gameReducer(gameReducer(initialState,{type:'CONNECT'}),{type:'REVEAL',nodeId:'intro',index:0});
    expect(restoreGame(JSON.stringify({version:1,events:s.journal}))).toEqual(s);
    expect(restoreGame('{')).toBe(initialState);
    expect(restoreGame(JSON.stringify({version:1,events:[{type:'CONNECT'},{type:'SELECT',nodeId:'intro',choiceId:'who'}]}))).toBe(initialState);
    expect(gameReducer(s,{type:'RESET'})).toBe(initialState);
  });
});
