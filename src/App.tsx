import { useReducer } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, LockKeyhole, UserRound } from 'lucide-react';
import { Typewriter } from './components/Typewriter';
import { gameReducer, initialState } from './game/game';
import { story } from './data/story';

const buttonClass = 'w-full rounded-lg border border-emerald-400/50 bg-emerald-400/10 px-4 py-3 font-semibold text-emerald-200 hover:bg-emerald-400/20';

export function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const reduced = useReducedMotion();
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(ellipse_at_top,#18372b,#080d0c_65%)] p-4">
      <motion.section key={state.phase} initial={{opacity:reduced?1:0,y:reduced?0:8}} animate={{opacity:1,y:0}} className="holo-panel w-full max-w-lg p-5 sm:p-8">
        <header className="mb-6 flex items-center justify-between border-b border-emerald-300/20 pb-3 font-mono text-xs text-emerald-300">
          <span>CANAL PRIVADO // 01</span><LockKeyhole size={17} aria-hidden="true"/>
        </header>
        {state.phase === 'welcome' && <div className="space-y-5 text-center">
          <ShieldCheck className="mx-auto text-emerald-300" size={56} aria-hidden="true"/>
          <h1 className="text-3xl font-black tracking-tight">ACCESO CLASIFICADO</h1>
          <p className="text-slate-300">Tienes una comunicación pendiente.</p>
          <button className={buttonClass} onClick={()=>dispatch({type:'CONNECT'})}>Establecer conexión</button>
        </div>}
        {state.phase === 'chat' && <div className="space-y-4">
          <h1 className="flex items-center gap-3 font-semibold"><UserRound aria-hidden="true"/>Contacto desconocido</h1>
          <div className="rounded-lg bg-emerald-950 p-4 leading-relaxed">
            <Typewriter key={state.node} text={story[state.node].message}/>
          </div>
          <button className={buttonClass} onClick={()=>dispatch({type:state.node==='intro'?'ACCEPT_BRIEFING':'START_MISSION'})}>{story[state.node].reply}</button>
        </div>}
        {state.phase === 'mission' && <div className="space-y-4">
          <p className="font-mono text-xs text-emerald-300">MISIÓN 01</p>
          <h1 className="text-2xl font-bold">Verificación de identidad</h1>
          <p className="text-slate-300">Prototipo de conexión completado. Los desafíos se incorporarán en la siguiente versión.</p>
          <button className={buttonClass} onClick={()=>dispatch({type:'RESET'})}>Reiniciar demostración</button>
        </div>}
      </motion.section>
    </main>
  );
}
