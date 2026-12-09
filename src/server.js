require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    // Verificamos que la conexión a MySQL esté activa antes de levantar Express
    await db.raw('SELECT 1');
    console.log('Conexión a MySQL verificada correctamente');

    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
      console.log(`Prueba rápida: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('No se pudo conectar a la base de datos:', error.message);
    process.exit(1);
  }
}

iniciarServidor();