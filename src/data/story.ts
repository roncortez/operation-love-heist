import type {Contact,ConversationGraph} from '../conversation/engine';
export const operatorContact={id:'tripa-seca',name:'',alias:'EL TRIPASECA',status:'Canal seguro',initials:'TS'} as const satisfies Contact;
export const story = {
  intro: {contact:operatorContact,messages:['Agente, ¿puedes leerme?','Soy El TRIPASECA. No me pagan lo suficiente como para poder resolver esta misión en solitario así que necesitamos refuerzos.','Tenemos una operación especial para ti.'],choices:[
    {id:'who',label:'¿Quién eres?',destination:{kind:'node',id:'identity'}},
    {id:'listen',label:'Te escucho.',destination:{kind:'node',id:'ready'}},
  ]},
  identity:{contact:operatorContact,messages:['Mi identidad operativa queda entre nosotros.','Una persona muy especial ha solicitado nuestros servicios.'],choices:[{id:'continue',label:'¿Qué quiere de mí?',destination:{kind:'node',id:'briefing'}}]},
  ready:{contact:operatorContact,messages:['Excelente. Esa es la actitud que mantiene un plan en marcha.','Una informante nos ha hablado muy bien de ti.'],choices:[{id:'continue',label:'¿Cuál es el trabajo?',destination:{kind:'node',id:'briefing'}}]},
  briefing:{contact:operatorContact,messages:['Tenemos algo reservado para ti, pero tendrás que ganártelo.','Supera tres misiones para recuperar el código de acceso.','Primera prueba: verifica tu identidad.'],choices:[{id:'start',label:'Iniciar primera misión',destination:{kind:'mission',id:'identity'}}]},
  afterIdentity:{contact:operatorContact,messages:['Identidad confirmada. Primer fragmento asegurado: 25.','El siguiente objetivo es el centro de comunicaciones. Conecta el circuito de bypass para infiltrar el terminal.'],choices:[{id:'next',label:'Iniciar infiltración',destination:{kind:'mission',id:'memory'}}]},
  afterMemory:{contact:operatorContact,messages:['Sistema infiltrado. Segundo fragmento asegurado: 10.','Queda una última incógnita: ¿quién está detrás de esta operación?'],choices:[{id:'next',label:'Investigar al informante',destination:{kind:'mission',id:'mystery'}}]},
  afterMystery:{contact:operatorContact,messages:['Caso resuelto. Último fragmento asegurado: 06.','La persona que preparó esta sorpresa tiene un último mensaje para ti.','Introduce los tres fragmentos en el orden de las misiones.'],choices:[{id:'vault',label:'Acceder a la caja fuerte',destination:{kind:'vault'}}]},
} as const satisfies ConversationGraph;
