export type MissionId = 'identity' | 'memory' | 'mystery';
export const missionOrder: readonly MissionId[] = ['identity','memory','mystery'];
export const missionDetails = {
  identity: {number:'01', title:'Verificación de identidad', fragment:'02', location:'Punto de encuentro'},
  memory: {number:'02', title:'Infiltración del sistema', fragment:'05', location:'Centro de comunicaciones'},
  mystery: {number:'03', title:'Descubrir al informante', fragment:'22', location:'Ubicación reservada'},
} as const;
type Question = { prompt:string; options:readonly string[]; correct:number; hint:string };
export const questions: Record<'identity'|'mystery',readonly Question[]> = {
  identity:[
    {prompt:'¿A qué te recuerda la fecha 02/05/2022?', options:['Un cumpleaños','Un aniversario','El Día del Escudo Nacional'],correct:1,hint:'Es una fecha muy especial que celebramos juntos.'},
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

export type Direction = 'N' | 'E' | 'S' | 'W';
export type CircuitTile =
  | {kind:'source'|'target'; ports:readonly Direction[]}
  | {kind:'straight'|'corner'|'tee'; rotation:number};
export type CircuitLevel = {size:number; timeLimit:number; tiles:readonly CircuitTile[]};

const directions: readonly Direction[] = ['N','E','S','W'];
const opposite: Record<Direction,Direction> = {N:'S',E:'W',S:'N',W:'E'};
const basePorts: Record<'straight'|'corner'|'tee',readonly Direction[]> = {
  straight:['N','S'],
  corner:['N','E'],
  tee:['N','E','W'],
};

const src = (...ports:Direction[]):CircuitTile => ({kind:'source',ports});
const dst = (...ports:Direction[]):CircuitTile => ({kind:'target',ports});
const line = (rotation:number):CircuitTile => ({kind:'straight',rotation});
const turn = (rotation:number):CircuitTile => ({kind:'corner',rotation});
const tee = (rotation:number):CircuitTile => ({kind:'tee',rotation});

export const circuitLevels: readonly CircuitLevel[] = [
  {
    size:3,
    timeLimit:25,
    tiles:[
      src('E'), turn(0), turn(1),
      line(0), turn(2), turn(3),
      tee(0), line(1), dst('N'),
    ],
  },
  {
    size:4,
    timeLimit:35,
    tiles:[
      src('S'), turn(1), line(1), turn(2),
      turn(1), line(0), tee(0), line(0),
      line(0), tee(1), turn(3), turn(0),
      turn(0), line(1), tee(0), dst('N'),
    ],
  },
  {
    size:4,
    timeLimit:40,
    tiles:[
      turn(1), tee(2), turn(3), turn(0),
      line(0), turn(2), turn(0), dst('N'),
      src('E'), tee(1), line(1), turn(3),
      turn(0), line(0), tee(0), turn(2),
    ],
  },
];

export function getTilePorts(tile:CircuitTile,rotation:number):readonly Direction[] {
  if(tile.kind==='source'||tile.kind==='target') return tile.ports;
  const shift=((rotation%4)+4)%4;
  return basePorts[tile.kind].map(dir=>directions[(directions.indexOf(dir)+shift)%4]);
}

export function evaluateCircuit(level:CircuitLevel,rotations:readonly number[]):{energized:Set<number>;solved:boolean} {
  const {size,tiles}=level;
  const energized=new Set<number>();
  const start=tiles.findIndex(t=>t.kind==='source');
  const target=tiles.findIndex(t=>t.kind==='target');
  if(start<0||target<0) return {energized,solved:false};
  const queue=[start];
  energized.add(start);
  while(queue.length>0){
    const index=queue.shift()!;
    const row=Math.floor(index/size);
    const col=index%size;
    const ports=getTilePorts(tiles[index],rotations[index]??0);
    for(const dir of ports){
      const nextRow=dir==='N'?row-1:dir==='S'?row+1:row;
      const nextCol=dir==='W'?col-1:dir==='E'?col+1:col;
      if(nextRow<0||nextRow>=size||nextCol<0||nextCol>=size) continue;
      const nextIndex=nextRow*size+nextCol;
      if(energized.has(nextIndex)) continue;
      const nextPorts=getTilePorts(tiles[nextIndex],rotations[nextIndex]??0);
      if(nextPorts.includes(opposite[dir])){
        energized.add(nextIndex);
        queue.push(nextIndex);
      }
    }
  }
  return {energized,solved:energized.has(target)};
}

function initialRotations(level:number):readonly number[] {
  return circuitLevels[level].tiles.map(tile=>'rotation' in tile?tile.rotation:0);
}

export type MissionState =
  | {id:MissionId; status:'done'}
  | {id:'identity'|'mystery'; status:'active'; index:number; error:boolean}
  | {id:'memory'; status:'active'; level:number; attempt:number; timedOut:boolean; rotations:readonly number[]};
export type MissionEvent =
  | {type:'ANSWER'; missionId:'identity'|'mystery'; index:number; option:number}
  | {type:'CIRCUIT_ROTATE'; level:number; attempt:number; cell:number}
  | {type:'CIRCUIT_TIMEOUT'; level:number; attempt:number}
  | {type:'CIRCUIT_RETRY'; level:number; attempt:number}
  | {type:'CIRCUIT_NEXT'; level:number; attempt:number};
export function startMission(id:MissionId): MissionState {
  return id==='memory' ? {id,status:'active',level:0,attempt:0,timedOut:false,rotations:initialRotations(0)} : {id,status:'active',index:0,error:false};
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
  const levelData=circuitLevels[state.level];
  if(event.type==='CIRCUIT_RETRY'){
    if(!state.timedOut) return state;
    return {...state,attempt:state.attempt+1,timedOut:false,rotations:initialRotations(state.level)};
  }
  if(event.type==='CIRCUIT_TIMEOUT'){
    if(state.timedOut||evaluateCircuit(levelData,state.rotations).solved) return state;
    return {...state,timedOut:true};
  }
  if(event.type==='CIRCUIT_ROTATE'){
    if(state.timedOut) return state;
    if(!Number.isInteger(event.cell)||event.cell<0||event.cell>=levelData.tiles.length) return state;
    const tile=levelData.tiles[event.cell];
    if(tile.kind==='source'||tile.kind==='target') return state;
    if(evaluateCircuit(levelData,state.rotations).solved) return state;
    const rotations=state.rotations.map((r,i)=>i===event.cell?(r+1)%4:r);
    return {...state,rotations};
  }
  if(event.type==='CIRCUIT_NEXT'){
    if(state.timedOut||!evaluateCircuit(levelData,state.rotations).solved) return state;
    if(state.level+1===circuitLevels.length) return {id:'memory',status:'done'};
    return {id:'memory',status:'active',level:state.level+1,attempt:0,timedOut:false,rotations:initialRotations(state.level+1)};
  }
  return state;
}
export function vaultCode(completed:readonly MissionId[]):string | null {
  return completed.length===missionOrder.length && missionOrder.every((id,i)=>completed[i]===id)
    ? missionOrder.map(id=>missionDetails[id].fragment).join('') : null;
}
