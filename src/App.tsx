import {useEffect,useReducer} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
<<<<<<< HEAD
import {RotateCcw,Crosshair} from 'lucide-react';
=======
import {ShieldCheck,LockKeyhole,RotateCcw,Crosshair,Volume2,VolumeX} from 'lucide-react';
>>>>>>> 06683cf (feat: add audio functionality for game interactions)
import {Chat} from './conversation/Chat';
import {gameReducer} from './game/game';
import {loadGame,saveGame} from './game/persistence';
import {story} from './data/story';
import {HeistBoard} from './components/HeistBoard';
import {Mission} from './missions/Mission';
import {Vault} from './vault/Vault';
import {Reward} from './reward/Reward';
<<<<<<< HEAD
import {CinematicWelcome} from './components/CinematicWelcome';
import {useNotification} from './conversation/useNotification';
=======
import {GameAudioProvider,useGameAudio} from './audio/GameAudio';
>>>>>>> 06683cf (feat: add audio functionality for game interactions)
export function App(){
  return <GameAudioProvider><OperationApp/></GameAudioProvider>;
}
function OperationApp(){
  const [state,dispatch]=useReducer(gameReducer,undefined,loadGame);
  const reduced=useReducedMotion();
<<<<<<< HEAD
  const notification=useNotification();
=======
  const {enabled,toggle}=useGameAudio();
>>>>>>> 06683cf (feat: add audio functionality for game interactions)
  useEffect(()=>saveGame(state),[state]);
  const reset=()=>{if(window.confirm('¿Reiniciar la operación y borrar el progreso?'))dispatch({type:'RESET'});};
  return <main className="heist-world min-h-[100dvh] px-3 py-5 sm:p-8">
    <div className="mx-auto max-w-5xl">
      <header className="heist-header mb-4 flex items-center justify-between gap-3 px-3 py-3 sm:px-5">
        <div className="flex items-center gap-3"><Crosshair className="text-[var(--accent)]" size={24}/><div><p className="eyebrow">ARCHIVO // 001</p><p className="text-sm font-black uppercase tracking-wider">Operación clasificada</p></div></div>
        {state.phase!=='welcome'&&<div className="flex items-center gap-1"><button type="button" className="rounded p-2 text-slate-300 hover:text-white" aria-pressed={enabled} aria-label={enabled?'Silenciar sonidos':'Activar sonidos'} onClick={()=>void toggle()}>{enabled?<Volume2 size={17}/>:<VolumeX size={17}/>}</button><button className="flex items-center gap-1 rounded p-2 text-xs text-slate-300 hover:text-white" onClick={reset}><RotateCcw size={14}/> Reiniciar</button></div>}
      </header>
      {state.phase==='welcome'?<CinematicWelcome onConnect={()=>dispatch({type:'CONNECT'})}/>:<div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="order-2 lg:order-1"><HeistBoard completed={state.completed} active={state.phase==='mission'?state.missionId:undefined}/></div>
        <motion.section key={state.phase} initial={{opacity:reduced?1:0,y:reduced?0:8}} animate={{opacity:1,y:0}} className={(state.phase==='chat'?'phone-stage':'heist-panel')+' order-1 min-w-0 lg:order-2'}>
          {state.phase==='chat'&&<Chat conversation={state.conversation} graph={story} dispatch={dispatch} notification={notification}/>}
          {state.phase==='mission'&&<Mission mission={state.mission} dispatch={dispatch}/>}
          {state.phase==='vault'&&<Vault completed={state.completed} dispatch={dispatch}/>}
          {state.phase==='reward'&&<Reward/>}
        </motion.section>
      </div>}
      <footer className="mt-4 text-center font-mono text-[10px] tracking-widest text-slate-500">OPERACIÓN PRIVADA · PROTOTIPO NARRATIVO</footer>
    </div>
  </main>;
}
