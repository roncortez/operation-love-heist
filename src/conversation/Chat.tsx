import { useEffect, useRef, type Dispatch } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LockKeyhole, UserRound, Volume2, VolumeX } from 'lucide-react';
import { getChoices, type Conversation, type ConversationGraph } from './engine';
import type { GameEvent } from '../game/game';
import { useNotification } from './useNotification';

type Props = { conversation:Conversation; graph:ConversationGraph; dispatch:Dispatch<GameEvent> };
export function Chat({conversation,graph,dispatch}:Props) {
  const {nodeId,revealed,transcript} = conversation;
  const node = graph[nodeId];
  const typing = revealed < node.messages.length;
  const choices = getChoices(graph,conversation);
  const reduced = useReducedMotion();
  const log = useRef<HTMLDivElement>(null);
  const {enabled,toggle,play} = useNotification();
  const lastLength = useRef(transcript.length);
  useEffect(()=>{
    if(!typing) return;
    const delay = reduced ? 0 : Math.min(1550,Math.max(550,node.messages[revealed].length * 16));
    const timer = window.setTimeout(()=>dispatch({type:'REVEAL',nodeId,index:revealed}),delay);
    return ()=>window.clearTimeout(timer);
  },[typing,reduced,node,nodeId,revealed,dispatch]);
  useEffect(()=>{
    if (transcript.length > lastLength.current && transcript.at(-1)?.sender === 'contact') play();
    lastLength.current = transcript.length;
    const area=log.current;
    if(area) area.scrollTo({top:area.scrollHeight,behavior:reduced?'instant':'smooth'});
  },[transcript,typing,play,reduced]);
  return <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-emerald-800/60 bg-[#101915]">
    <header className="flex items-center gap-3 border-b border-emerald-800/60 bg-[#1a2b22] p-4">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-900/70 text-emerald-200"><UserRound aria-hidden="true"/></div>
      <div className="min-w-0 flex-1"><h1 className="font-semibold">Contacto desconocido</h1><p className="text-xs text-emerald-300">● Conexión establecida</p></div>
      <button type="button" className="rounded-lg p-2 text-emerald-200 hover:bg-emerald-900" aria-pressed={enabled} aria-label={enabled?'Silenciar notificaciones':'Activar notificaciones'} onClick={()=>void toggle()}>{enabled?<Volume2 size={20}/>:<VolumeX size={20}/>}</button>
    </header>
    <div ref={log} role="log" aria-label="Conversación" aria-live="polite" className="chat-log min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
      <p className="flex items-center justify-center gap-2 text-center font-mono text-[10px] tracking-widest text-emerald-300/80"><LockKeyhole size={12} aria-hidden="true"/>TRANSMISIÓN 001 · CONFIDENCIAL</p>
      {transcript.map(message=><motion.div key={message.id} initial={{opacity:reduced?1:0,y:reduced?0:5}} animate={{opacity:1,y:0}} className={'flex '+(message.sender==='player'?'justify-end':'justify-start')}>
        <p className={'max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed '+(message.sender==='player'?'rounded-br-sm bg-emerald-800 text-white':'rounded-bl-sm bg-[#26382e] text-emerald-50')}>{message.text}</p>
      </motion.div>)}
      {typing && <div className="flex"><p className="rounded-xl bg-[#26382e] px-4 py-3 text-xs text-emerald-200"><span aria-hidden="true" className="mr-2 motion-safe:animate-pulse">● ● ●</span>Escribiendo…</p></div>}
    </div>
    <footer className="space-y-2 border-t border-emerald-800/60 p-4">
      {typing ? <button type="button" className="w-full rounded-lg py-2 text-xs text-emerald-300 hover:bg-emerald-900/40" onClick={()=>dispatch({type:'REVEAL',nodeId,index:revealed})}>Mostrar siguiente mensaje</button> :
        choices.map(choice=><button type="button" key={choice.id} className="w-full rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-400/20" onClick={()=>dispatch({type:'SELECT',nodeId,choiceId:choice.id})}>{choice.label}</button>)}
    </footer>
  </section>;
}
