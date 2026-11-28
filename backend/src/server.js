import { crearApp } from './app.js';

const PORT = process.env.PORT || 3000;

crearApp().listen(PORT, () => {
  console.log(`API Más Canela Store en http://localhost:${PORT}`);
  console.log(`Documentación Swagger en http://localhost:${PORT}/api/docs`);
});
