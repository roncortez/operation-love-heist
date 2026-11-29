import { story } from '../data/story';
import { chooseReply, revealMessage, startConversation, type Conversation } from '../conversation/engine';

export type ProgressEvent =
  | {type:'CONNECT'}
  | {type:'REVEAL'; nodeId:string; index:number}
  | {type:'SELECT'; nodeId:string; choiceId:string};
export type GameEvent = ProgressEvent | {type:'RESET'};
type Progress = { journal: readonly ProgressEvent[] };
export type GameState = Progress & (
  | {phase:'welcome'}
  | {phase:'chat'; conversation: Conversation}
  | {phase:'mission'; missionId:'identity'; conversation:Conversation}
);
export const initialState: GameState = {phase:'welcome',journal:[]};

export function gameReducer(state: GameState, event: GameEvent): GameState {
  if (event.type === 'RESET') return initialState;
  const journal = [...state.journal,event];
  if (state.phase === 'welcome' && event.type === 'CONNECT') {
    return {phase:'chat',conversation:startConversation('intro'),journal};
  }
  if (state.phase !== 'chat') return state;
  if (event.type === 'REVEAL') {
    const conversation = revealMessage(story,state.conversation,event.nodeId,event.index);
    return conversation === state.conversation ? state : {...state,conversation,journal};
  }
  if (event.type === 'SELECT') {
    const result = chooseReply(story,state.conversation,event.nodeId,event.choiceId);
    if (!result) return state;
    return result.destination.kind === 'mission'
      ? {phase:'mission',missionId:result.destination.id,conversation:result.conversation,journal}
      : {phase:'chat',conversation:result.conversation,journal};
  }
  return state;
}
