import {useEffect,useState} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {LockKeyhole,Radio} from 'lucide-react';
import welcomeImage from '../assets/welcome.jpg';
const bootSteps=['Buscando señal…','Estableciendo canal privado…','Contacto localizado.'];
export function CinematicWelcome({onConnect}:{onConnect:()=>void}){
  const [connecting,setConnecting]=useState(false);
  const [step,setStep]=useState(0);
  const reduced=useReducedMotion();
  useEffect(()=>{
    if(!connecting)return;
    const timers=bootSteps.slice(1).map((_,index)=>window.setTimeout(()=>setStep(index+1),(index+1)*550));
    return ()=>timers.forEach(timer=>window.clearTimeout(timer));
  },[connecting]);
  return <motion.section initial={{opacity:reduced?1:0}} animate={{opacity:1}} className="welcome-heist cinematic-welcome">
    <div className="city-sunset" aria-hidden="true">
      <img src={welcomeImage} alt="" className="h-full w-full object-cover object-center"/>
    </div>
    <div className="welcome-vignette" aria-hidden="true"/>
    <div className="relative z-10 max-w-xl space-y-6 p-6 sm:p-12">
      <p className="eyebrow flex items-center gap-2"><LockKeyhole size={14}/> TRANSMISIÓN ENTRANTE</p>
      <Radio size={38} className="text-[var(--accent)]" aria-hidden="true"/>
      <h1 className="display-title cinematic-heading">ACCESO<br/>CLASIFICADO</h1>
      <p className="max-w-md text-base text-slate-100 sm:text-lg">Un contacto anónimo ha solicitado tus servicios. Hay un trabajo pendiente y una recompensa reservada para ti.</p>
      {connecting?<div className="connection-status max-w-sm space-y-3" role="status"><p className="font-mono text-sm text-[var(--accent)]">{bootSteps[step]}</p><div className="connection-track"><span style={{width:(step+1)*100/bootSteps.length+'%'}}/></div><button className="heist-button" onClick={onConnect}>{step===2?'Abrir mensajes':'Omitir carga y abrir mensajes'}</button></div>:<button className="heist-button max-w-sm" onClick={()=>{if(reduced)onConnect();else setConnecting(true);}}>Establecer conexión</button>}
      <p className="eyebrow text-slate-300">1 JUGADOR / 3 TRABAJOS / ACCESO RESTRINGIDO</p>
    </div>
  </motion.section>;
}
