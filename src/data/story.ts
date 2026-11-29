import type { ConversationGraph } from '../conversation/engine';
export const story = {
  intro: {messages:['Agente, ¿puedes leerme?','Tenemos una operación especial para ti.'],choices:[
    {id:'who',label:'¿Quién eres?',destination:{kind:'node',id:'identity'}},
    {id:'listen',label:'Te escucho.',destination:{kind:'node',id:'ready'}},
  ]},
  identity:{messages:['Mi identidad permanecerá clasificada.','Una persona muy especial ha solicitado nuestros servicios.'],choices:[{id:'continue',label:'¿Qué quiere de mí?',destination:{kind:'node',id:'briefing'}}]},
  ready:{messages:['Excelente. Nos gusta tu actitud.','Una informante nos ha hablado muy bien de ti.'],choices:[{id:'continue',label:'¿Cuál es el trabajo?',destination:{kind:'node',id:'briefing'}}]},
  briefing:{messages:['Tenemos algo reservado para ti, pero tendrás que ganártelo.','Supera tres misiones para recuperar el código de acceso.','Primera prueba: verifica tu identidad.'],choices:[{id:'start',label:'Iniciar primera misión',destination:{kind:'mission',id:'identity'}}]},
  afterIdentity:{messages:['Identidad confirmada. Primer fragmento asegurado: 25.','El siguiente objetivo es el centro de comunicaciones. Memoriza las señales del terminal.'],choices:[{id:'next',label:'Iniciar infiltración',destination:{kind:'mission',id:'memory'}}]},
  afterMemory:{messages:['Sistema infiltrado. Segundo fragmento asegurado: 10.','Queda una última incógnita: ¿quién está detrás de esta operación?'],choices:[{id:'next',label:'Investigar al informante',destination:{kind:'mission',id:'mystery'}}]},
  afterMystery:{messages:['Caso resuelto. Último fragmento asegurado: 06.','La persona que preparó esta sorpresa tiene un último mensaje para ti.','Introduce los tres fragmentos en el orden de las misiones.'],choices:[{id:'vault',label:'Acceder a la caja fuerte',destination:{kind:'vault'}}]},
} as const satisfies ConversationGraph;
