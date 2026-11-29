export type GameState = { phase: 'welcome' } | { phase: 'chat'; node: 'intro' | 'briefing' } | { phase: 'mission' };
export type GameEvent = { type: 'CONNECT' } | { type: 'ACCEPT_BRIEFING' } | { type: 'START_MISSION' } | { type: 'RESET' };
export const initialState: GameState = {phase:'welcome'};
export function gameReducer(state: GameState, event: GameEvent): GameState {
  if(event.type === 'RESET') return initialState;
  if(state.phase === 'welcome' && event.type === 'CONNECT') return {phase:'chat',node:'intro'};
  if(state.phase === 'chat' && state.node === 'intro' && event.type === 'ACCEPT_BRIEFING') return {phase:'chat',node:'briefing'};
  if(state.phase === 'chat' && state.node === 'briefing' && event.type === 'START_MISSION') return {phase:'mission'};
  return state;
}
