# Motor narrativo

El grafo de conversación se define en src/data/story.ts. El motor puro de src/conversation/engine.ts controla la entrega de mensajes, opciones y destinos. gameReducer orquesta el flujo. La UI solo emite eventos; los temporizadores se cancelan al cambiar de nodo o desmontarse. El historial se reconstruye desde un diario de eventos versionado en localStorage. No es un mecanismo de seguridad.

La primera misión queda como punto de integración para el siguiente incremento. Los datos son ficticios. El sonido es opcional y se activa por interacción del usuario. Las pruebas unitarias cubren bifurcaciones, transiciones ilegales, eventos duplicados y recuperación de estado.
