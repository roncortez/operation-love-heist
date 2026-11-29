# Reutilización selectiva

Origen: https://github.com/Mariyamalikho/Glitch.exe (main). Licencia MIT, copyright 2026 Mariyamalikho; véase LICENSE.

Importados: configuración Tailwind, PostCSS y TypeScript. Adaptados: Typewriter y ErrorBoundary (se eliminó la dependencia del estado narrativo original de Typewriter y se localizaron mensajes). Configuración Vite y aplicación nueva simplificadas para el alcance actual.

No se importa el motor original completo: App y GameProvider dependen de múltiples rutas, episodios, relaciones, inventario y logros. README menciona Zustand, pero package.json no lo incluye; la implementación observada usa Context/useReducer. No se importan recursos multimedia originales. La primera versión usa un reducer independiente y una historia de demostración. Pendiente: pruebas y compilación en un entorno con acceso a npm.
