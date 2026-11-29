# Motor narrativo

El grafo de conversación se define en src/data/story.ts. El motor puro de src/conversation/engine.ts controla la entrega de mensajes, opciones y destinos. gameReducer orquesta el flujo. La UI solo emite eventos; los temporizadores se cancelan al cambiar de nodo o desmontarse. El historial se reconstruye desde un diario de eventos versionado en localStorage. No es un mecanismo de seguridad.

Los contactos se definen como metadatos narrativos opcionales en el grafo; la interfaz no fija una identidad concreta. Los datos son ficticios. El sonido es opcional, está desactivado inicialmente y se activa por interacción del usuario. Se sintetiza con Web Audio API, sin música, voces ni assets de terceros, y sus efectos se disparan desde la UI para mantener los reducers puros. Las pruebas unitarias cubren bifurcaciones, transiciones ilegales, eventos duplicados, recuperación de estado y el mapeo estable de señales de memoria.
