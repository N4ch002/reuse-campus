require('dotenv').config();
const express = require('express');
const cors = require('cors');

const rutasAuth = require('./routes/auth');
const rutasUsuarios = require('./routes/usuarios');
const rutasPublicaciones = require('./routes/publicaciones');
const rutasSolicitudes = require('./routes/solicitudes');
const rutasEntregas = require('./routes/entregas');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensaje: 'API ReUse Campus funcionando' });
});

// Cada grupo de rutas esta en su propio archivo dentro de routes
app.use('/api/auth', rutasAuth);
app.use('/api/usuarios', rutasUsuarios);
app.use('/api/publicaciones', rutasPublicaciones);
app.use('/api/solicitudes', rutasSolicitudes);
app.use('/api/entregas', rutasEntregas);

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Errores no controlados
app.use((error, req, res, next) => {
  console.error(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la solicitud no es un JSON válido' });
  }
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`API ejecutándose en http://localhost:${PORT}`);
});