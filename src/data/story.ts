import type { ConversationGraph } from '../conversation/engine';

export const story = {
  intro: {
    messages: ['Agente, ¿puedes leerme?', 'Tenemos una operación especial para ti.'],
    choices: [
      { id: 'who', label: '¿Quién eres?', destination: {kind:'node',id:'identity'} },
      { id: 'listen', label: 'Te escucho.', destination: {kind:'node',id:'ready'} },
    ],
  },
  identity: {
    messages: ['Mi identidad permanecerá clasificada.', 'Una persona muy especial ha solicitado nuestros servicios.'],
    choices: [{id:'continue',label:'¿Qué quiere de mí?',destination:{kind:'node',id:'briefing'}}],
  },
  ready: {
    messages: ['Excelente. Nos gusta tu actitud.', 'Una informante nos ha hablado muy bien de ti.'],
    choices: [{id:'continue',label:'¿Cuál es el trabajo?',destination:{kind:'node',id:'briefing'}}],
  },
  briefing: {
    messages: ['Tenemos algo reservado para ti, pero tendrás que ganártelo.', 'Supera tres misiones para recuperar el código de acceso.', 'Primera prueba: verifica tu identidad.'],
    choices: [{id:'start',label:'Iniciar primera misión',destination:{kind:'mission',id:'identity'}}],
  },
} as const satisfies ConversationGraph;
