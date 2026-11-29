import {Check,LockKeyhole,MapPin,Target} from 'lucide-react';
import {missionDetails,missionOrder,type MissionId} from '../missions/engine';
export function HeistBoard({completed,active}:{completed:readonly MissionId[];active?:MissionId}){
  return <aside className="heist-board space-y-4 p-4 sm:p-5" aria-label="Tablero de operación">
    <div className="flex items-center justify-between"><p className="eyebrow flex items-center gap-2"><Target size={15}/> PLAN DE OPERACIÓN</p><span className="font-mono text-xs text-[var(--gold)]">{completed.length}/3</span></div>
    <div className="city-map" aria-hidden="true"><svg viewBox="0 0 300 132" fill="none">
      <defs><pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M15 0H0V15" stroke="#426257" strokeWidth=".5"/></pattern></defs>
      <rect width="300" height="132" fill="url(#grid)"/>
      <path d="M-10 95L65 40 112 59 181 18 310 72M18 0L86 132M130 0L203 132M265 0L236 132M0 110L94 89 171 111 300 95M0 24L300 24" stroke="#547063" strokeWidth="3"/>
      <path d="M65 40L112 59 181 18 236 95" stroke="#c3d56f" strokeWidth="2" strokeDasharray="5 5"/>
      {[{x:65,y:40},{x:181,y:18},{x:236,y:95}].map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="11" fill="#0f2018" stroke={completed.includes(missionOrder[i])?'#c4db71':'#b99a5b'}/><text x={p.x} y={p.y+3.5} fill="#e5e8c5" textAnchor="middle" fontSize="10">{i+1}</text></g>)}
    </svg><span className="map-caption">SECTOR 04 / MAPA TÁCTICO</span></div>
    <div className="grid grid-cols-1 gap-2">{missionOrder.map((id,i)=>{
      const done=completed.includes(id),current=active===id||(!active&&i===completed.length);
      return <div key={id} className={'board-job '+(done?'job-done':current?'job-active':'')}>
        <span className="job-number">{done?<Check size={15}/>:current?<MapPin size={15}/>:<LockKeyhole size={13}/>}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold uppercase">{missionDetails[id].title}</span><span className="text-[10px] text-slate-400">{done?'COMPLETADA':current?'OBJETIVO ACTUAL':'BLOQUEADA'}</span></span><span className="font-mono text-sm text-[var(--gold)]">{done?missionDetails[id].fragment:'--'}</span>
      </div>;
    })}</div>
  </aside>;
}
