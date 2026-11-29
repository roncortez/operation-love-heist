import { useCallback, useEffect, useRef, useState } from 'react';

export function useNotification() {
  const context = useRef<AudioContext | null>(null);
  const [enabled,setEnabled] = useState(false);
  useEffect(() => () => { const audio = context.current; context.current = null; if (audio) void audio.close().catch(()=>{}); },[]);
  const toggle = useCallback(async () => {
    if (enabled) { setEnabled(false); return; }
    try {
      const audio = context.current ?? new AudioContext();
      context.current = audio;
      await audio.resume();
      if (context.current === audio) setEnabled(true);
    } catch { setEnabled(false); }
  },[enabled]);
  const play = useCallback(() => {
    const audio = context.current;
    if (!enabled || !audio || audio.state !== 'running') return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(740,audio.currentTime);
    gain.gain.setValueAtTime(0.065,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+0.16);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime+0.18);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  },[enabled]);
  return {enabled,toggle,play};
}
