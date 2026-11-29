import {story} from '../data/story';
import {chooseReply,revealMessage,startConversation,type Conversation} from '../conversation/engine';
import {missionOrder,startMission,missionReducer,vaultCode,type MissionId,type MissionState,type MissionEvent} from '../missions/engine';
export type ProgressEvent = {type:'CONNECT'} | {type:'REVEAL';nodeId:string;index:number} | {type:'SELECT';nodeId:string;choiceId:string} | MissionEvent | {type:'MISSION_CONTINUE';missionId:MissionId} | {type:'UNLOCK';code:string};
export type GameEvent = ProgressEvent | {type:'RESET'};
type Progress = {journal:readonly ProgressEvent[];completed:readonly MissionId[]};
export type GameState = Progress & (
  | {phase:'welcome'}
  | {phase:'chat';conversation:Conversation}
  | {phase:'mission';missionId:MissionId;mission:MissionState;conversation:Conversation}
  | {phase:'vault';conversation:Conversation}
  | {phase:'reward';conversation:Conversation}
);
export const initialState:GameState={phase:'welcome',journal:[],completed:[]};
const nextNode:Record<MissionId,string>={identity:'afterIdentity',memory:'afterMemory',mystery:'afterMystery'};
export function gameReducer(state:GameState,event:GameEvent):GameState {
  if(event.type==='RESET') return initialState;
  const journal=[...state.journal,event];
  if(state.phase==='welcome'&&event.type==='CONNECT') return {...state,phase:'chat',conversation:startConversation('intro'),journal};
  if(state.phase==='chat'){
    if(event.type==='REVEAL'){
      const conversation=revealMessage(story,state.conversation,event.nodeId,event.index);
      return conversation===state.conversation?state:{...state,conversation,journal};
    }
    if(event.type==='SELECT'){
      const result=chooseReply(story,state.conversation,event.nodeId,event.choiceId);
      if(!result)return state;
      const {destination,conversation}=result;
      if(destination.kind==='node')return {...state,conversation,journal};
      if(destination.kind==='mission'&&missionOrder[state.completed.length]===destination.id) return {...state,phase:'mission',missionId:destination.id,mission:startMission(destination.id),conversation,journal};
      if(destination.kind==='vault'&&vaultCode(state.completed))return {...state,phase:'vault',conversation,journal};
    }
  }
  if(state.phase==='mission'){
    if(event.type==='MISSION_CONTINUE'&&event.missionId===state.missionId&&state.mission.status==='done'){
      return {phase:'chat',completed:[...state.completed,state.missionId],journal,conversation:{...state.conversation,nodeId:nextNode[state.missionId],revealed:0}};
    }
    if(event.type==='ANSWER'||event.type==='CIRCUIT_ROTATE'||event.type==='CIRCUIT_TIMEOUT'||event.type==='CIRCUIT_RETRY'||event.type==='CIRCUIT_NEXT'){
      const mission=missionReducer(state.mission,event);
      return mission===state.mission?state:{...state,mission,journal};
    }
  }
  if(state.phase==='vault'&&event.type==='UNLOCK'&&vaultCode(state.completed)===event.code)return {...state,phase:'reward',journal};
  return state;
}
