import {motion,useReducedMotion} from 'framer-motion';
import {Gift} from 'lucide-react';
import {MissionTitle} from '../components/MissionTitle';
const colors=['#e1b965','#c0d975','#f0f1e7','#db835c'];
export function Reward(){
  const reduced=useReducedMotion();
  return <motion.section initial={{opacity:reduced?1:0,scale:reduced?1:.97}} animate={{opacity:1,scale:1}} className="reward-screen cinematic-reward space-y-5 p-6 text-center sm:p-10">
    {!reduced&&<div className="confetti-layer" aria-hidden="true">{Array.from({length:30},(_,i)=><span key={i} style={{left:((i*37)%100)+'%',background:colors[i%colors.length],animationDelay:(i%7)*.1+'s',animationDuration:(2.1+(i%5)*.25)+'s',transform:'rotate('+(i*41%180)+'deg)'}}/>)}</div>}
    <div className="relative z-10 space-y-5">
      <p className="eyebrow text-[var(--gold)]">OPERACIÓN COMPLETADA</p>
      <MissionTitle final/>
      <motion.div initial={{opacity:reduced?1:0,y:reduced?0:12}} animate={{opacity:1,y:0}} transition={{delay:reduced?0:.45}} className="space-y-3">
        <Gift className="mx-auto text-[var(--gold)]" size={64} aria-hidden="true"/>
        <h1 className="text-2xl font-bold">Recompensa desbloqueada</h1>
        <p className="text-slate-200">Esta aventura fue preparada especialmente para ti.</p>
        <p className="text-xs text-slate-400">Recompensa provisional de demostración.</p>
      </motion.div>
    </div>
  </motion.section>;
}
