import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type PropsWithChildren} from 'react';
import {signalFrequency,type SoundCue} from './soundCues';

type GameAudio={enabled:boolean;toggle:()=>Promise<void>;play:(cue:SoundCue,signalCell?:number)=>void};
const AudioContextValue=createContext<GameAudio | null>(null);

function scheduleTone(audio:AudioContext,frequency:number,start:number,duration:number,volume:number,type:OscillatorType='sine'){
  const oscillator=audio.createOscillator();
  const gain=audio.createGain();
  oscillator.type=type;
  oscillator.frequency.setValueAtTime(frequency,start);
  gain.gain.setValueAtTime(0.001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+0.01);
  gain.gain.exponentialRampToValueAtTime(0.001,start+duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start+duration+0.02);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
}

function playCue(audio:AudioContext,cue:SoundCue,signalCell?:number){
  const now=audio.currentTime;
  if(cue==='message')return scheduleTone(audio,740,now,0.16,0.06);
  if(cue==='reply')return scheduleTone(audio,380,now,0.08,0.045,'square');
  if(cue==='correct'){
    scheduleTone(audio,523,now,0.09,0.05);
    return scheduleTone(audio,659,now+0.08,0.13,0.055);
  }
  if(cue==='error')return scheduleTone(audio,150,now,0.2,0.07,'sawtooth');
  if(cue==='signal')return scheduleTone(audio,signalFrequency(signalCell ?? 0),now,0.22,0.06);
  if(cue==='success'){
    [523,659,784].forEach((frequency,index)=>scheduleTone(audio,frequency,now+index*0.09,0.16,0.06));
    return;
  }
  scheduleTone(audio,196,now,0.13,0.06,'square');
  scheduleTone(audio,392,now+0.12,0.25,0.07);
}

export function GameAudioProvider({children}:PropsWithChildren){
  const context=useRef<AudioContext | null>(null);
  const [enabled,setEnabled]=useState(false);
  useEffect(()=>()=>{const audio=context.current;context.current=null;if(audio)void audio.close().catch(()=>{});},[]);
  const toggle=useCallback(async()=>{
    if(enabled){setEnabled(false);return;}
    try{
      const audio=context.current ?? new AudioContext();
      context.current=audio;
      await audio.resume();
      if(context.current===audio)setEnabled(true);
    }catch{setEnabled(false);}
  },[enabled]);
  const play=useCallback((cue:SoundCue,signalCell?:number)=>{
    const audio=context.current;
    if(!enabled||!audio||audio.state!=='running')return;
    playCue(audio,cue,signalCell);
  },[enabled]);
  const value=useMemo(()=>({enabled,toggle,play}),[enabled,toggle,play]);
  return <AudioContextValue.Provider value={value}>{children}</AudioContextValue.Provider>;
}

export function useGameAudio():GameAudio{
  const value=useContext(AudioContextValue);
  if(!value)throw Error('useGameAudio must be used inside GameAudioProvider');
  return value;
}