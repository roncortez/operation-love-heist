export type MissionId = 'identity' | 'memory' | 'mystery';
export const missionOrder: readonly MissionId[] = ['identity','memory','mystery'];
export const missionDetails = {
  identity: {number:'01', title:'Verificación de identidad', fragment:'25', location:'Punto de encuentro'},
  memory: {number:'02', title:'Infiltración del sistema', fragment:'10', location:'Centro de comunicaciones'},
  mystery: {number:'03', title:'Descubrir al informante', fragment:'06', location:'Ubicación reservada'},
} as const;
type Question = { prompt:string; options:readonly string[]; correct:number; hint:string };
export const questions: Record<'identity'|'mystery',readonly Question[]> = {
  identity:[
    {prompt:'¿Qué hace un buen compañero de aventuras?', options:['Trabajar en equipo','Abandonar la misión','Ignorar al contacto'],correct:0,hint:'Un buen equipo nunca deja atrás a su compañero.'},
    {prompt:'¿Qué plan es mejor para desconectar?', options:['Una reunión interminable','Una aventura juntos','Revisar correos'],correct:1,hint:'Piensa en compartir tiempo, no en trabajar.'},
    {prompt:'¿Qué es lo más importante al resolver una misión?', options:['Rendirse','Adivinar sin pensar','Prestar atención'],correct:2,hint:'Observa las pistas.'},
    {prompt:'¿Qué debes hacer si un desafío falla?',options:['Reintentar','Cerrar la aplicación','Olvidar el objetivo'],correct:0,hint:'La perseverancia es parte de la operación.'},
    {prompt:'¿Qué vale más en esta operación?',options:['La velocidad','La confianza','El ruido'],correct:1,hint:'Es lo que mantiene unido al equipo.'},
  ],
  mystery:[
    {prompt:'Pista 01: esta persona quería prepararte una sorpresa. ¿Qué la motivó?', options:['Hacerte sonreír','Una orden anónima','Una competición'],correct:0,hint:'No hay una competición; es un detalle personal.'},
    {prompt:'Pista 02: conoce tus gustos y disfruta compartir aventuras contigo. ¿Quién podría ser?',options:['Un desconocido','Alguien cercano','Un robot'],correct:1,hint:'Es alguien que te conoce de verdad.'},
    {prompt:'Pista 03: hay mucho cariño detrás de esta operación. Identifica al informante.',options:['El sistema','Un transeúnte','Tu pareja'],correct:2,hint:'La operación fue preparada especialmente para ti.'},
  ],
};
export const sequences: readonly (readonly number[])[] = [[1,4,8],[0,3,7,2],[4,8,1,6,3]];
export type MissionState =
  | {id:MissionId; status:'done'}
  | {id:'identity'|'mystery'; status:'active'; index:number; error:boolean}
  | {id:'memory'; status:'active'; level:number; attempt:number; mode:'preview'|'input'|'failed'; entered:readonly number[]};
export type MissionEvent =
  | {type:'ANSWER'; missionId:'identity'|'mystery'; index:number; option:number}
  | {type:'MEMORY_READY'; level:number; attempt:number}
  | {type:'MEMORY_PRESS'; level:number; attempt:number; index:number; cell:number}
  | {type:'MEMORY_RETRY'; level:number; attempt:number};
export function startMission(id:MissionId): MissionState {
  return id==='memory' ? {id,status:'active',level:0,attempt:0,mode:'preview',entered:[]} : {id,status:'active',index:0,error:false};
}
export function missionReducer(state:MissionState,event:MissionEvent):MissionState {
  if(state.status==='done') return state;
  if(state.id!=='memory'){
    if(event.type!=='ANSWER'||event.missionId!==state.id||event.index!==state.index) return state;
    const q=questions[state.id][state.index];
    if(!Number.isInteger(event.option)||event.option<0||event.option>=q.options.length) return state;
    if(event.option!==q.correct) return state.error ? state : {...state,error:true};
    return state.index+1===questions[state.id].length ? {id:state.id,status:'done'} : {...state,index:state.index+1,error:false};
  }
  if(event.type==='ANSWER'||event.level!==state.level||event.attempt!==state.attempt) return state;
  if(event.type==='MEMORY_RETRY' && state.mode!=='preview') return {...state,attempt:state.attempt+1,mode:'preview',entered:[]};
  if(event.type==='MEMORY_READY' && state.mode==='preview') return {...state,mode:'input'};
  if(event.type!=='MEMORY_PRESS'||state.mode!=='input'||event.index!==state.entered.length||!Number.isInteger(event.cell)||event.cell<0||event.cell>8) return state;
  const sequence=sequences[state.level];
  if(event.cell!==sequence[state.entered.length]) return {...state,mode:'failed'};
  const entered=[...state.entered,event.cell];
  if(entered.length<sequence.length) return {...state,entered};
  if(state.level+1===sequences.length) return {id:'memory',status:'done'};
  return {...state,level:state.level+1,attempt:0,mode:'preview',entered:[]};
}
export function vaultCode(completed:readonly MissionId[]):string | null {
  return completed.length===missionOrder.length && missionOrder.every((id,i)=>completed[i]===id)
    ? missionOrder.map(id=>missionDetails[id].fragment).join('') : null;
}
