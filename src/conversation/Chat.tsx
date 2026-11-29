import { useEffect, useRef, type Dispatch } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LockKeyhole, UserRound, Volume2, VolumeX, Signal, BatteryFull, MessageSquare, ChevronRight, CheckCheck } from 'lucide-react';
import { getChoices, type Conversation, type ConversationGraph } from './engine';
import type { GameEvent } from '../game/game';
import {useGameAudio} from '../audio/GameAudio';

type Props = { conversation:Conversation; graph:ConversationGraph; dispatch:Dispatch<GameEvent> };
export function Chat({conversation,graph,dispatch}:Props) {
  const {nodeId,revealed,transcript} = conversation;
  const node = graph[nodeId];
  const typing = revealed < node.messages.length;
  const choices = getChoices(graph,conversation);
  const reduced = useReducedMotion();
  const log = useRef<HTMLDivElement>(null);
  const {enabled,toggle,play} = useGameAudio();
  const lastLength = useRef(transcript.length);
  useEffect(()=>{
    if(!typing) return;
    const delay = reduced ? 0 : Math.min(1550,Math.max(550,node.messages[revealed].length * 16));
    const timer = window.setTimeout(()=>dispatch({type:'REVEAL',nodeId,index:revealed}),delay);
    return ()=>window.clearTimeout(timer);
  },[typing,reduced,node,nodeId,revealed,dispatch]);
  useEffect(()=>{
    if (transcript.length > lastLength.current && transcript.at(-1)?.sender === 'contact') play('message');
    lastLength.current = transcript.length;
    const area=log.current;
    if(area) area.scrollTo({top:area.scrollHeight,behavior:reduced?'instant':'smooth'});
  },[transcript,typing,play,reduced]);
  return <div className="virtual-phone">
    <div className="phone-shell">
      <div className="phone-hardware" aria-hidden="true"><span className="phone-camera"/><span className="phone-speaker"/></div>
      <section className="phone-screen flex min-h-0 flex-col">
        <div className="phone-status" aria-hidden="true"><span>CANAL 01</span><span className="flex items-center gap-2"><Signal size={15}/><BatteryFull size={20}/></span></div>
        <div className="phone-appbar"><MessageSquare size={16} aria-hidden="true"/><span>Mensajes</span><span className="ml-auto text-xs font-normal">01 contacto</span></div>
        <header className="phone-contact">
          <div className="phone-avatar">{node.contact?.initials ? <span aria-hidden="true" className="text-sm font-bold">{node.contact.initials}</span> : <UserRound size={24} aria-hidden="true"/>}</div>
          <div className="min-w-0 flex-1"><h1 className="text-sm font-bold">{node.contact?.name ?? 'Contacto desconocido'}</h1><p className="text-xs text-[#45644d]">● {node.contact ? node.contact.alias+' · '+node.contact.status : 'Conexión establecida'}</p></div>
          <button type="button" className="phone-sound" aria-pressed={enabled} aria-label={enabled?'Silenciar notificaciones':'Activar notificaciones'} onClick={()=>void toggle()}>{enabled?<Volume2 size={20}/>:<VolumeX size={20}/>}</button>
        </header>
        <div ref={log} role="log" aria-label="Conversación" aria-live="polite" className="chat-log phone-log min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
          <p className="phone-encryption"><LockKeyhole size={12} aria-hidden="true"/>TRANSMISIÓN PRIVADA</p>
          {transcript.map(message=><motion.div key={message.id} initial={{opacity:reduced?1:0,y:reduced?0:8}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.22}} className={'flex '+(message.sender==='player'?'justify-end':'justify-start')}>
            <div className={'phone-bubble '+(message.sender==='player'?'outgoing':'incoming')}><p>{message.text}</p>{message.sender==='player'&&<CheckCheck className="ml-auto mt-1 text-[#d6e4c8]" size={13} aria-hidden="true"/>}</div>
          </motion.div>)}
          {typing&&<div className="flex"><p className="phone-bubble incoming text-xs"><span className="typing-dots" aria-hidden="true"><i/><i/><i/></span>Escribiendo…</p></div>}
        </div>
        <footer className="phone-replies">
          <p className="phone-reply-label">{typing?'RECIBIENDO MENSAJE':'SELECCIONA UNA RESPUESTA'}</p>
          {typing?<button type="button" className="phone-skip" onClick={()=>dispatch({type:'REVEAL',nodeId,index:revealed})}>Mostrar siguiente mensaje</button>:
            choices.map(choice=><button type="button" key={choice.id} className="phone-choice" onClick={()=>{play('reply');dispatch({type:'SELECT',nodeId,choiceId:choice.id});}}><span>{choice.label}</span><ChevronRight size={16} aria-hidden="true"/></button>)}
        </footer>
      </section>
      <div className="phone-home" aria-hidden="true"><span/></div>
    </div>
    <p className="phone-caption">DISPOSITIVO DE COMUNICACIONES / CANAL PRIVADO</p>
  </div>;
}
