import {motion,useReducedMotion} from 'framer-motion';
import {MissionTitle} from '../components/MissionTitle';
import rewardImage from '../assets/reward.jpg';
const colors=['#e1b965','#c0d975','#f0f1e7','#db835c'];
export function Reward(){
  const reduced=useReducedMotion();
  return <motion.section initial={{opacity:reduced?1:0,scale:reduced?1:.97}} animate={{opacity:1,scale:1}} className="reward-screen cinematic-reward space-y-5 p-6 text-center sm:p-10">
    {!reduced&&<div className="confetti-layer" aria-hidden="true">{Array.from({length:30},(_,i)=><span key={i} style={{left:((i*37)%100)+'%',background:colors[i%colors.length],animationDelay:(i%7)*.1+'s',animationDuration:(2.1+(i%5)*.25)+'s',transform:'rotate('+(i*41%180)+'deg)'}}/>)}</div>}
    <div className="relative z-10 space-y-5">
      <p className="eyebrow text-[var(--gold)]">OPERACIÓN COMPLETADA</p>
      <MissionTitle final/>
      <motion.div initial={{opacity:reduced?1:0,y:reduced?0:12}} animate={{opacity:1,y:0}} transition={{delay:reduced?0:.45}} className="overflow-hidden rounded-2xl border border-[#e7a0ce]/30 shadow-xl">
        <img src={rewardImage} alt="Vice Beach al anochecer" className="h-48 w-full object-cover object-center sm:h-64"/>
      </motion.div>
      <motion.div initial={{opacity:reduced?1:0,y:reduced?0:12}} animate={{opacity:1,y:0}} transition={{delay:reduced?0:.45}} className="space-y-6 rounded-2xl border border-[#e7a0ce]/30 bg-[#191523] px-4 py-6 text-center shadow-xl sm:px-7 sm:py-8">
        <div className="space-y-4">
          <p className="text-xl font-bold text-[#efa6d2] sm:text-2xl">ERES EL MEJOR DE TODOS. ❤️</p>
          <p className="text-base leading-relaxed text-[#f0eaf2] sm:text-lg">No solo en los videojuegos, sino en todo lo que haces. Admiro muchísimo la persona que eres, tu manera de esforzarte, tus sueños, tus ganas de salir adelante y todo lo que haces con ese corazón tan bonito que tienes.</p>
        </div>
        <hr className="border-[#e7a0ce]/40"/>
        <div className="space-y-4">
          <p className="text-sm font-semibold tracking-wide text-[#efa6d2] sm:text-base">RECOMPENSA RECIBIDA 🎁</p>
          <h2 className="text-xl font-bold text-white sm:text-2xl">UN NUEVO VIDEOJUEGO PARA TI</h2>
          <p className="text-3xl font-bold text-[#efa6d2] sm:text-4xl">¡GTA VI ES TUYO! 🎮</p>
          <p className="text-base leading-relaxed text-[#f0eaf2] sm:text-lg">Feliz Navidad, mi amor. ❤️ Aunque hoy la distancia no me permita abrazarte y ver tu carita de emoción de cerca, quería hacerte feliz y regalarte algo que sé cuánto esperabas.</p>
          <p className="text-base font-medium leading-relaxed text-white sm:text-lg">Ojalá pudiera estar a tu lado para vivir este momento contigo, pero espero que al abrir este regalo sientas todo el amor con el que lo preparé.</p>
          <p className="text-xl font-bold text-[#efa6d2] sm:text-2xl">TE AMO, MI VIDA.</p>
        </div>
      </motion.div>
    </div>
  </motion.section>;
}
