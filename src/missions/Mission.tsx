import {useEffect,useRef,useState,type Dispatch} from 'react';
import {Fingerprint,RadioTower,Search,CheckCircle2,Timer} from 'lucide-react';
import {
  circuitLevels,
  evaluateCircuit,
  getTilePorts,
  missionDetails,
  questions,
  type CircuitTile,
  type Direction,
  type MissionState,
} from './engine';
import type {GameEvent} from '../game/game';
import {MissionTitle} from '../components/MissionTitle';
import {useGameAudio} from '../audio/GameAudio';
import missionImage from '../assets/mission.jpg';

const icons={identity:Fingerprint,memory:RadioTower,mystery:Search};
const portCoords: Record<Direction,readonly [number,number]> = {
  N:[50,0],
  E:[100,50],
  S:[50,100],
  W:[0,50],
};

function CircuitCell({
  tile,
  rotation,
  energized,
  solved,
  disabled,
  label,
  onClick,
}:{
  tile:CircuitTile;
  rotation:number;
  energized:boolean;
  solved:boolean;
  disabled:boolean;
  label:string;
  onClick:()=>void;
}){
  const ports=getTilePorts(tile,rotation);
  const isTerminal=tile.kind==='source'||tile.kind==='target';
  const strokeColor=tile.kind==='target'&&solved?'var(--gold)':energized?'var(--accent)':'#4b6652';
  return (
    <button
      type="button"
      disabled={disabled||isTerminal}
      aria-label={label}
      onClick={onClick}
      className={
        'circuit-cell '+
        (energized?'circuit-energized ':'')+
        (isTerminal?'circuit-terminal ':'')+
        (tile.kind==='target'&&solved?'circuit-target-lit':'')
      }
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        {ports.map(dir=>{
          const [x,y]=portCoords[dir];
          return (
            <g key={dir}>
              <line x1={50} y1={50} x2={x} y2={y} stroke="#0a130e" strokeWidth={18} strokeLinecap="round"/>
              <line x1={50} y1={50} x2={x} y2={y} stroke={strokeColor} strokeWidth={10} strokeLinecap="round"/>
            </g>
          );
        })}
        {isTerminal?(
          <g>
            <rect
              x={18}
              y={24}
              width={64}
              height={52}
              rx={10}
              fill={tile.kind==='target'&&solved?'#2f2814':'#132219'}
              stroke={strokeColor}
              strokeWidth={4}
            />
            <text
              x={50}
              y={54}
              textAnchor="middle"
              fill={strokeColor}
              fontSize={12}
              fontWeight={800}
              fontFamily="ui-monospace, monospace"
            >
              {tile.kind==='source'?'SEÑAL':'ACCESO'}
            </text>
          </g>
        ):(
          <circle cx={50} cy={50} r={8} fill="#0a130e" stroke={strokeColor} strokeWidth={4}/>
        )}
      </svg>
    </button>
  );
}

type ActiveCircuit=Extract<MissionState,{id:'memory';status:'active'}>;
function CircuitBypass({mission,dispatch}:{mission:ActiveCircuit;dispatch:Dispatch<GameEvent>}){
  const {level,attempt,timedOut,rotations}=mission;
  const levelData=circuitLevels[level];
  const {energized,solved}=evaluateCircuit(levelData,rotations);
  const [timeLeft,setTimeLeft]=useState(levelData.timeLimit);
  const {play}=useGameAudio();
  const prevSolved=useRef(false);

  useEffect(()=>{
    setTimeLeft(levelData.timeLimit);
  },[level,attempt,levelData.timeLimit]);

  useEffect(()=>{
    if(solved&&!prevSolved.current) play('correct');
    prevSolved.current=solved;
  },[solved,play]);
  useEffect(()=>{prevSolved.current=false;},[level,attempt]);

  useEffect(()=>{
    if(solved||timedOut) return;
    if(timeLeft<=0){
      play('error');
      dispatch({type:'CIRCUIT_TIMEOUT',level,attempt});
      return;
    }
    const id=window.setTimeout(()=>setTimeLeft(t=>Math.max(0,t-1)),1000);
    return ()=>window.clearTimeout(id);
  },[timeLeft,solved,timedOut,level,attempt,dispatch,play]);

  const urgent=!solved&&!timedOut&&timeLeft<=7;
  const timerPct=Math.round((timeLeft/levelData.timeLimit)*100);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono text-[var(--accent)]">
          <span>CIRCUITO {level+1}/{circuitLevels.length}</span>
          <span className={'inline-flex items-center gap-1.5 '+(urgent?'text-amber-300 font-bold':'')}>
            <Timer size={14} aria-hidden="true"/>
            <span>00:{String(timeLeft).padStart(2,'0')}</span>
          </span>
        </div>
        <div className="connection-track" aria-hidden="true">
          <span
            style={{
              width:`${solved?100:timedOut?0:timerPct}%`,
              background:urgent?'#f59e0b':solved?'var(--gold)':'var(--accent)',
            }}
          />
        </div>
      </div>
      <p className="text-center text-sm font-semibold" role="status">
        {timedOut
          ?'Se cerró la ventana de acceso. Reinicia el circuito.'
          :solved
            ?'¡Bypass completado! Señal enlazada con el acceso.'
            :'Toca las piezas para girarlas y llevar la señal hasta el acceso'}
      </p>
      <div
        className="mx-auto grid gap-2"
        style={{
          maxWidth:levelData.size===3?'270px':'320px',
          gridTemplateColumns:`repeat(${levelData.size}, minmax(0, 1fr))`,
        }}
      >
        {levelData.tiles.map((tile,cell)=>{
          const label=tile.kind==='source'
            ?'Nodo de origen SEÑAL'
            :tile.kind==='target'
              ?'Nodo destino ACCESO'
              :`Pieza ${cell+1}, rotación ${(rotations[cell]??0)*90}°`;
          return (
            <CircuitCell
              key={cell}
              tile={tile}
              rotation={rotations[cell]??0}
              energized={energized.has(cell)}
              solved={solved}
              disabled={solved||timedOut}
              label={label}
              onClick={()=>{
                play('signal',cell%9);
                dispatch({type:'CIRCUIT_ROTATE',level,attempt,cell});
              }}
            />
          );
        })}
      </div>
      {timedOut&&(
        <button
          type="button"
          className="heist-button secondary retry-feedback"
          onClick={()=>dispatch({type:'CIRCUIT_RETRY',level,attempt})}
        >
          Reintentar circuito
        </button>
      )}
      {solved&&(
        <button
          type="button"
          className="heist-button retry-feedback"
          onClick={()=>dispatch({type:'CIRCUIT_NEXT',level,attempt})}
        >
          {level+1===circuitLevels.length?'Completar infiltración':'Siguiente circuito'}
        </button>
      )}
    </div>
  );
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
    <div className="relative overflow-hidden rounded-md border border-[#e7a0ce]/25 bg-black/40">
      <img src={missionImage} alt="Escena de la misión" className="h-36 w-full object-cover object-center sm:h-44"/>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111c16]/90 via-transparent to-transparent" aria-hidden="true"/>
    </div>
    <div className="mission-intro flex items-center gap-4"><div className="mission-icon"><Icon size={28} aria-hidden="true"/></div><div><p className="eyebrow">TRABAJO {detail.number} / {detail.location}</p><h1 className="text-2xl font-black uppercase tracking-tight">{detail.title}</h1></div></div>
    {mission.status==='done'?<div className="mission-success cinematic-success space-y-4 text-center">
      <CheckCircle2 className="mx-auto text-[var(--accent)]" size={42}/>
      <MissionTitle/><p className="eyebrow">FRAGMENTO RECUPERADO</p>
      <p className="font-mono text-5xl font-bold text-[var(--gold)]">{detail.fragment}</p>
      <button className="heist-button" onClick={()=>dispatch({type:'MISSION_CONTINUE',missionId:mission.id})}>Volver al contacto</button>
    </div>:mission.id==='memory'?<CircuitBypass mission={mission} dispatch={dispatch}/>:<div className="space-y-3">
      <p className="eyebrow">{mission.id==='mystery'?'PISTA':'PREGUNTA'} {mission.index+1}/{questions[mission.id].length}</p>
      <h2 className="text-lg font-semibold">{questions[mission.id][mission.index].prompt}</h2>
      {questions[mission.id][mission.index].options.map((label,option)=><button className="heist-button secondary text-left" key={option} onClick={()=>{play(option===questions[mission.id][mission.index].correct?'correct':'error');dispatch({type:'ANSWER',missionId:mission.id,index:mission.index,option});}}>{label}</button>)}
      {mission.error&&<p role="status" className="retry-feedback rounded border border-amber-500/40 bg-amber-950/40 p-3 text-sm text-amber-200">{questions[mission.id][mission.index].hint}</p>}
    </div>}
  </section>;
}
