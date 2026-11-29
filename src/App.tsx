import { useEffect, useReducer } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, LockKeyhole, RotateCcw } from 'lucide-react';
import { Chat } from './conversation/Chat';
import { gameReducer } from './game/game';
import { loadGame, saveGame } from './game/persistence';
import { story } from './data/story';

const buttonClass = 'w-full rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-4 py-3 font-semibold text-emerald-200 hover:bg-emerald-400/20';

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadGame);
  const reduced = useReducedMotion();
  useEffect(()=>saveGame(state),[state]);
  const reset = () => { if(window.confirm('¿Reiniciar la operación y borrar el progreso?')) dispatch({type:'RESET'}); };
  return <main className="grid min-h-[100dvh] place-items-center bg-[radial-gradient(ellipse_at_top,#18372b,#080d0c_65%)] p-3 sm:p-6">
    <motion.section key={state.phase} initial={{opacity:reduced?1:0,y:reduced?0:8}} animate={{opacity:1,y:0}} className="holo-panel w-full max-w-lg p-3 sm:p-6">
      <header className="mb-4 flex items-center justify-between gap-2 border-b border-emerald-300/20 pb-3 font-mono text-[11px] text-emerald-300">
        <span className="flex items-center gap-2"><LockKeyhole size={15} aria-hidden="true"/>CANAL PRIVADO // 01</span>
        {state.phase!=='welcome'&&<button type="button" onClick={reset} className="flex items-center gap-1 rounded p-2 hover:bg-emerald-900/50"><RotateCcw size={14} aria-hidden="true"/>Reiniciar</button>}
      </header>
      {state.phase==='welcome'&&<div className="space-y-5 px-2 py-8 text-center">
        <ShieldCheck className="mx-auto text-emerald-300" size={56} aria-hidden="true"/>
        <h1 className="text-3xl font-black tracking-tight">ACCESO CLASIFICADO</h1>
        <p className="text-slate-300">Tienes una comunicación pendiente.</p>
        <button className={buttonClass} onClick={()=>dispatch({type:'CONNECT'})}>Establecer conexión</button>
      </div>}
      {state.phase==='chat'&&<Chat conversation={state.conversation} graph={story} dispatch={dispatch}/>}
      {state.phase==='mission'&&<div className="space-y-4 p-3">
        <p className="font-mono text-xs text-emerald-300">MISIÓN 01 // DESBLOQUEADA</p>
        <h1 className="text-2xl font-bold">Verificación de identidad</h1>
        <p className="text-slate-300">Conexión completada. El desafío estará disponible en la siguiente versión.</p>
        <button className={buttonClass} onClick={reset}>Reiniciar demostración</button>
      </div>}
    </motion.section>
  </main>;
}
