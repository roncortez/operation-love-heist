import {useState,type Dispatch} from 'react';
import {LockKeyhole,Delete} from 'lucide-react';
import {missionDetails,vaultCode,type MissionId} from '../missions/engine';
import type {GameEvent} from '../game/game';
import {useGameAudio} from '../audio/GameAudio';
export function Vault({completed,dispatch}:{completed:readonly MissionId[];dispatch:Dispatch<GameEvent>}){
  const [pin,setPin]=useState('');
  const [error,setError]=useState(false);
  const {play}=useGameAudio();
  function submit(){if(vaultCode(completed)===pin){play('unlock');dispatch({type:'UNLOCK',code:pin});}else{play('error');setError(true);}}
  return <section className="space-y-4 p-4 text-center sm:p-6">
    <LockKeyhole className="mx-auto text-[var(--gold)]" size={44}/><p className="eyebrow">OBJETIVO FINAL</p>
    <h1 className="display-title text-3xl">CAJA FUERTE</h1>
    <p className="text-sm text-slate-300">Introduce los fragmentos en el orden en que los recuperaste.</p>
    <div className="flex justify-center gap-2">{completed.map(id=><span key={id} className="fragment">{missionDetails[id].fragment}</span>)}</div>
    <form onSubmit={e=>{e.preventDefault();submit();}} className="space-y-3">
      <input aria-label="Código de seis dígitos" inputMode="numeric" maxLength={6} value={pin} onChange={e=>{setPin(e.target.value.replace(/\D/g,'').slice(0,6));setError(false);}} className="w-full rounded border border-emerald-700 bg-black/40 p-3 text-center font-mono text-3xl tracking-[.35em]" placeholder="------"/>
      <div className="mx-auto grid max-w-[300px] grid-cols-3 gap-2">
        {['1','2','3','4','5','6','7','8','9','clear','0','delete'].map(key=><button type="button" key={key} className="signal-cell" aria-label={key==='clear'?'Borrar todo':key==='delete'?'Borrar último dígito':key} onClick={()=>{play('reply');setError(false);setPin(prev=>key==='clear'?'':key==='delete'?prev.slice(0,-1):(prev+key).slice(0,6));}}>{key==='clear'?'C':key==='delete'?<Delete size={20}/>:key}</button>)}
      </div>
      {error&&<p role="alert" className="text-amber-300">Código incorrecto. Inténtalo nuevamente.</p>}
      <button className="heist-button" type="submit" disabled={pin.length!==6}>Desbloquear recompensa</button>
    </form>
  </section>;
}
