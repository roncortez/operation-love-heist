import {gameReducer,initialState,type GameState,type ProgressEvent} from './game';
const KEY='operation-progress-v1';
function isProgressEvent(value:unknown):value is ProgressEvent {
  if(!value||typeof value!=='object')return false;
  const e=value as Record<string,unknown>;
  const integer=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0;
  switch(e.type){
    case 'CONNECT':return true;
    case 'REVEAL':return typeof e.nodeId==='string'&&integer(e.index);
    case 'SELECT':return typeof e.nodeId==='string'&&typeof e.choiceId==='string';
    case 'ANSWER':return (e.missionId==='identity'||e.missionId==='mystery')&&integer(e.index)&&integer(e.option);
    case 'CIRCUIT_ROTATE':return integer(e.level)&&integer(e.attempt)&&integer(e.cell);
    case 'CIRCUIT_TIMEOUT':case 'CIRCUIT_RETRY':case 'CIRCUIT_NEXT':return integer(e.level)&&integer(e.attempt);
    case 'MISSION_CONTINUE':return e.missionId==='identity'||e.missionId==='memory'||e.missionId==='mystery';
    case 'UNLOCK':return typeof e.code==='string'&&/^\d{6}$/.test(e.code);
    default:return false;
  }
}
export function restoreGame(raw:string|null):GameState{
  try{
    if(raw&&raw.length>1_000_000)return initialState;
    const saved=JSON.parse(raw??'null');
    if(!saved||saved.version!==1||!Array.isArray(saved.events))return initialState;
    let state=initialState;
    for(const event of saved.events){
      if(!isProgressEvent(event))return initialState;
      const next=gameReducer(state,event);
      if(next===state)return initialState;
      state=next;
    }
    return state;
  }catch{return initialState;}
}
export function loadGame():GameState{try{return restoreGame(window.localStorage.getItem(KEY));}catch{return initialState;}}
export function saveGame(state:GameState):void{try{
  if(state.phase==='welcome')window.localStorage.removeItem(KEY);
  else window.localStorage.setItem(KEY,JSON.stringify({version:1,events:state.journal}));
}catch{/* Storage unavailable; game remains usable. */}}
