import {useEffect,useState} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {LockKeyhole,Radio} from 'lucide-react';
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
      <svg viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#22233d"/><stop offset=".58" stopColor="#ad695b"/><stop offset="1" stopColor="#e4aa72"/></linearGradient><linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#222b31"/><stop offset="1" stopColor="#101717"/></linearGradient></defs>
        <rect width="1000" height="540" fill="url(#sky)"/><circle cx="770" cy="205" r="105" fill="#f4bf82" opacity=".85"/>
        <path d="M0 350L150 245 260 320 365 248 470 335 610 253 720 315 820 255 1000 335V540H0Z" fill="#4e454e"/>
        <path d="M0 390H75V304H105V390H145V280H188V390H245V329H293V390H335V206H380V390H400V260H442V390H489V320H541V390H575V238H612V390H635V294H680V390H713V197H745V390H775V286H830V390H860V335H905V390H1000V540H0Z" fill="#242d35"/>
        {Array.from({length:9},(_,i)=><g key={i} fill="#dbac75" opacity=".35"><rect x={342} y={220+i*16} width="5" height="7"/><rect x={360} y={220+i*16} width="5" height="7"/><rect x={721} y={213+i*16} width="5" height="7"/></g>)}
        <path d="M0 405Q250 376 520 410T1000 396V540H0Z" fill="url(#ground)"/>
        {[{x:130,y:365,s:1.2},{x:872,y:286,s:1.15},{x:951,y:360,s:.75}].map((p,i)=><g key={i} transform={'translate('+p.x+' '+p.y+') scale('+p.s+')'} fill="#161d22"><path d="M-7 175Q5 95 0 0L9 0Q15 90 10 175Z"/><path d="M4 0Q-35 -32 -86 -11Q-48 -9 -18 10Q-59 -2 -96 31Q-54 14 3 17Q-21 22 -37 54Q-4 33 10 19Q35 24 54 56Q48 17 18 8Q62 6 93 29Q62 -8 19 -4Q46 -31 75 -38Q30 -43 4 0Z"/></g>)}
      </svg>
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
