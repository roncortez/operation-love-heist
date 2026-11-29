import {useEffect,useRef,useState,type Dispatch} from 'react';
import {Fingerprint,RadioTower,Search,CheckCircle2} from 'lucide-react';
import {missionDetails,questions,sequences,type MissionState} from './engine';
import type {GameEvent} from '../game/game';
<<<<<<< HEAD
import {MissionTitle} from '../components/MissionTitle';
=======
import {useGameAudio} from '../audio/GameAudio';
>>>>>>> 06683cf (feat: add audio functionality for game interactions)

const icons={identity:Fingerprint,memory:RadioTower,mystery:Search};
type ActiveMemory=Extract<MissionState,{id:'memory';status:'active'}>;
function Memory({mission,dispatch}:{mission:ActiveMemory;dispatch:Dispatch<GameEvent>}){
  const {level,attempt,mode,entered}=mission;
  const sequence=sequences[level];
  const [step,setStep]=useState(-1);
  const {play}=useGameAudio();
  useEffect(()=>{
    if(mode!=='preview')return;
    setStep(-1);
    const timers=sequence.flatMap((_,i)=>[
      window.setTimeout(()=>setStep(i),350+i*850),
      window.setTimeout(()=>setStep(-1),900+i*850),
    ]);
    timers.push(window.setTimeout(()=>dispatch({type:'MEMORY_READY',level,attempt}),350+sequence.length*850));
    return ()=>timers.forEach(timer=>window.clearTimeout(timer));
  },[mode,level,attempt,sequence,dispatch]);
  useEffect(()=>{if(mode==='preview'&&step>=0)play('signal',sequence[step]);},[mode,play,sequence,step]);
  return <div className="space-y-4">
    <div className="flex justify-between text-xs font-mono text-[var(--accent)]"><span>NIVEL {level+1}/3</span><span>{entered.length}/{sequence.length} SEÑALES</span></div>
    <p className="text-center font-semibold" role="status">{mode==='preview'?'Memoriza las señales':mode==='failed'?'Secuencia incorrecta. Vuelve a intentarlo.':'Repite la secuencia'}</p>
    <div className="mx-auto grid max-w-[300px] grid-cols-3 gap-2">
      {Array.from({length:9},(_,cell)=>{
        const lit=mode==='preview'&&sequence[step]===cell;
        const pressed=entered.includes(cell);
        return <button key={cell} type="button" disabled={mode!=='input'} aria-label={'Posición '+(cell+1)} className={'signal-cell '+(lit?'signal-lit':pressed?'signal-pressed':'')} onClick={()=>{play(cell===sequence[entered.length]?'signal':'error',cell);dispatch({type:'MEMORY_PRESS',level,attempt,index:entered.length,cell});}}>{cell+1}</button>;
      })}
    </div>
    {mode==='preview'&&<p className="text-center text-xs text-slate-300" aria-live="polite">{step>=0?'Señal '+(step+1)+': posición '+(sequence[step]+1):'Preparando señal…'}</p>}
    {mode!=='preview'&&<button className="heist-button secondary" onClick={()=>dispatch({type:'MEMORY_RETRY',level,attempt})}>Repetir demostración</button>}
  </div>;
}
export function Mission({mission,dispatch}:{mission:MissionState;dispatch:Dispatch<GameEvent>}){
  const detail=missionDetails[mission.id];
  const Icon=icons[mission.id];
  const {play}=useGameAudio();
  const completed=useRef(false);
  useEffect(()=>{
    if(mission.status==='done'&&!completed.current)play('success');
    completed.current=mission.status==='done';
  },[mission.status,play]);
  return <section className="space-y-5 p-4 sm:p-6">
    <div className="mission-intro flex items-center gap-4"><div className="mission-icon"><Icon size={28} aria-hidden="true"/></div><div><p className="eyebrow">TRABAJO {detail.number} / {detail.location}</p><h1 className="text-2xl font-black uppercase tracking-tight">{detail.title}</h1></div></div>
    {mission.status==='done'?<div className="mission-success cinematic-success space-y-4 text-center">
      <CheckCircle2 className="mx-auto text-[var(--accent)]" size={42}/>
      <MissionTitle/><p className="eyebrow">FRAGMENTO RECUPERADO</p>
      <p className="font-mono text-5xl font-bold text-[var(--gold)]">{detail.fragment}</p>
      <button className="heist-button" onClick={()=>dispatch({type:'MISSION_CONTINUE',missionId:mission.id})}>Volver al contacto</button>
    </div>:mission.id==='memory'?<Memory mission={mission} dispatch={dispatch}/>:<div className="space-y-3">
      <p className="eyebrow">{mission.id==='mystery'?'PISTA':'PREGUNTA'} {mission.index+1}/{questions[mission.id].length}</p>
      <h2 className="text-lg font-semibold">{questions[mission.id][mission.index].prompt}</h2>
<<<<<<< HEAD
      {questions[mission.id][mission.index].options.map((label,option)=><button className="heist-button secondary text-left" key={option} onClick={()=>dispatch({type:'ANSWER',missionId:mission.id,index:mission.index,option})}>{label}</button>)}
      {mission.error&&<p role="status" className="retry-feedback rounded border border-amber-500/40 bg-amber-950/40 p-3 text-sm text-amber-200">{questions[mission.id][mission.index].hint}</p>}
=======
      {questions[mission.id][mission.index].options.map((label,option)=><button className="heist-button secondary text-left" key={option} onClick={()=>{play(option===questions[mission.id][mission.index].correct?'correct':'error');dispatch({type:'ANSWER',missionId:mission.id,index:mission.index,option});}}>{label}</button>)}
      {mission.error&&<p role="status" className="rounded border border-amber-500/40 bg-amber-950/40 p-3 text-sm text-amber-200">{questions[mission.id][mission.index].hint}</p>}
>>>>>>> 06683cf (feat: add audio functionality for game interactions)
    </div>}
  </section>;
}
