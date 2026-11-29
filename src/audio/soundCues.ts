export type SoundCue = 'message' | 'reply' | 'correct' | 'error' | 'signal' | 'success' | 'unlock';

export function signalFrequency(cell:number):number {
  const scale=[392,440,494,523,587,659,698,784,880];
  return scale[cell] ?? scale[0];
}