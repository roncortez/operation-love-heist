import { gameReducer, initialState, type GameState, type ProgressEvent } from './game';
const KEY = 'operation-progress-v1';

function isProgressEvent(value: unknown): value is ProgressEvent {
  if (!value || typeof value !== 'object') return false;
  const e = value as Record<string,unknown>;
  if (e.type === 'CONNECT') return true;
  if (e.type === 'REVEAL') return typeof e.nodeId === 'string' && typeof e.index === 'number' && Number.isInteger(e.index) && e.index >= 0;
  if (e.type === 'SELECT') return typeof e.nodeId === 'string' && typeof e.choiceId === 'string';
  return false;
}
export function restoreGame(raw: string | null): GameState {
  try {
    const saved = JSON.parse(raw ?? 'null');
    if (!saved || saved.version !== 1 || !Array.isArray(saved.events) || saved.events.length > 100) return initialState;
    let state = initialState;
    for (const event of saved.events) {
      if (!isProgressEvent(event)) return initialState;
      const next = gameReducer(state,event);
      if (next === state) return initialState;
      state = next;
    }
    return state;
  } catch { return initialState; }
}
export function loadGame(): GameState {
  try { return restoreGame(window.localStorage.getItem(KEY)); } catch { return initialState; }
}
export function saveGame(state: GameState): void {
  try {
    if (state.phase === 'welcome') window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY,JSON.stringify({version:1,events:state.journal}));
  } catch { /* The game remains usable when browser storage is unavailable. */ }
}
