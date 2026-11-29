import {useEffect,useReducer} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {ShieldCheck,LockKeyhole,RotateCcw,Crosshair} from 'lucide-react';
import {Chat} from './conversation/Chat';
import {gameReducer} from './game/game';
import {loadGame,saveGame} from './game/persistence';
import {story} from './data/story';
import {HeistBoard} from './components/HeistBoard';
import {Mission} from './missions/Mission';
import {Vault} from './vault/Vault';
import {Reward} from './reward/Reward';
export function App(){
  const [state,dispatch]=useReducer(gameReducer,undefined,loadGame);
  const reduced=useReducedMotion();
  useEffect(()=>saveGame(state),[state]);
  const reset=()=>{if(window.confirm('¿Reiniciar la operación y borrar el progreso?'))dispatch({type:'RESET'});};
  return <main className="heist-world min-h-[100dvh] px-3 py-5 sm:p-8">
    <div className="mx-auto max-w-5xl">
      <header className="heist-header mb-4 flex items-center justify-between gap-3 px-3 py-3 sm:px-5">
        <div className="flex items-center gap-3"><Crosshair className="text-[var(--accent)]" size={24}/><div><p className="eyebrow">ARCHIVO // 001</p><p className="text-sm font-black uppercase tracking-wider">Operación clasificada</p></div></div>
        {state.phase!=='welcome'&&<button className="flex items-center gap-1 rounded p-2 text-xs text-slate-300 hover:text-white" onClick={reset}><RotateCcw size={14}/> Reiniciar</button>}
      </header>
      {state.phase==='welcome'?<motion.section initial={{opacity:reduced?1:0}} animate={{opacity:1}} className="welcome-heist overflow-hidden p-6 sm:p-12">
        <div className="relative z-10 max-w-xl space-y-6"><p className="eyebrow flex items-center gap-2"><LockKeyhole size={14}/> TRANSMISIÓN ENTRANTE</p><ShieldCheck size={48} className="text-[var(--accent)]"/>
          <h1 className="display-title text-5xl leading-[.9] sm:text-7xl">ACCESO<br/>CLASIFICADO</h1><p className="max-w-md text-lg text-slate-200">Un contacto anónimo ha solicitado tus servicios. Hay un trabajo pendiente y una recompensa reservada para ti.</p>
          <button className="heist-button max-w-sm" onClick={()=>dispatch({type:'CONNECT'})}>Establecer conexión</button>
          <p className="eyebrow text-slate-400">1 JUGADOR / 3 TRABAJOS / ACCESO RESTRINGIDO</p>
        </div>
      </motion.section>:<div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="order-2 lg:order-1"><HeistBoard completed={state.completed} active={state.phase==='mission'?state.missionId:undefined}/></div>
        <motion.section key={state.phase} initial={{opacity:reduced?1:0,y:reduced?0:8}} animate={{opacity:1,y:0}} className="heist-panel order-1 min-w-0 lg:order-2">
          {state.phase==='chat'&&<Chat conversation={state.conversation} graph={story} dispatch={dispatch}/>}
          {state.phase==='mission'&&<Mission mission={state.mission} dispatch={dispatch}/>}
          {state.phase==='vault'&&<Vault completed={state.completed} dispatch={dispatch}/>}
          {state.phase==='reward'&&<Reward/>}
        </motion.section>
      </div>}
      <footer className="mt-4 text-center font-mono text-[10px] tracking-widest text-slate-500">OPERACIÓN PRIVADA · PROTOTIPO NARRATIVO</footer>
    </div>
  </main>;
}
