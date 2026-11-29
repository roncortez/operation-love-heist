import {motion,useReducedMotion} from 'framer-motion';
import {Gift} from 'lucide-react';
export function Reward(){
  const reduced=useReducedMotion();
  return <motion.section initial={{opacity:reduced?1:0,scale:reduced?1:.95}} animate={{opacity:1,scale:1}} className="reward-screen space-y-5 p-6 text-center sm:p-10">
    <p className="eyebrow text-[var(--gold)]">OPERACIÓN COMPLETADA</p>
    <h1 className="display-title text-5xl text-[var(--gold)] sm:text-6xl">MISSION PASSED!</h1>
    <p className="font-mono text-xl text-[var(--gold)]">respect +</p>
    <Gift className="mx-auto text-[var(--gold)]" size={64}/>
    <h2 className="text-2xl font-bold">Recompensa desbloqueada</h2>
    <p className="text-slate-200">Esta aventura fue preparada especialmente para ti.</p>
    <p className="text-xs text-slate-400">Recompensa provisional de demostración.</p>
  </motion.section>;
}
