const express = require('express');
const db = require('../db');
const { verificarToken } = require('../middleware/auth');
const validarId = require('../middleware/validarId');

const router = express.Router();

const MODALIDADES = ['DONACION', 'INTERCAMBIO'];
const ESTADOS = ['DISPONIBLE', 'RESERVADA', 'ENTREGADA', 'CANCELADA'];

// RN01: todas las rutas exigen un usuario autenticado
router.use(verificarToken);
router.param('id', validarId);

// Revisa los datos de una publicacion. Devuelve un mensaje de error o null
function validarPublicacion(datos) {
  const { titulo, descripcion, categoria, modalidad } = datos;

  if (!titulo || !descripcion || !categoria || !modalidad) {
    return 'Título, descripción, categoría y modalidad son obligatorios';
  }
  if (String(titulo).trim().length < 3 || String(titulo).length > 120) {
    return 'El título debe tener entre 3 y 120 caracteres';
  }
  if (String(descripcion).trim().length < 10) {
    return 'La descripción debe tener al menos 10 caracteres';
  }
  if (!MODALIDADES.includes(modalidad)) {
    return 'La modalidad debe ser DONACION o INTERCAMBIO';
  }
  return null;
}

// Consulta base: publicacion + nombre del propietario (JOIN)
const CONSULTA_BASE = `
  SELECT p.*, u.nombre AS propietario
  FROM publicaciones p
  JOIN usuarios u ON u.id = p.usuarioId
`;

// GET /api/publicaciones?estado=DISPONIBLE: lista (con filtro opcional por estado)
router.get('/', async (req, res) => {
  try {
    const { estado } = req.query;

    if (estado && !ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado de publicación inválido' });
    }

    const [publicaciones] = estado
      ? await db.query(`${CONSULTA_BASE} WHERE p.estado = ? ORDER BY p.fechaPublicacion DESC`, [estado])
      : await db.query(`${CONSULTA_BASE} ORDER BY p.fechaPublicacion DESC`);

    res.status(200).json(publicaciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener las publicaciones' });
  }
});

// GET /api/publicaciones/mias: publicaciones del usuario conectado
router.get('/mias', async (req, res) => {
  try {
    const [publicaciones] = await db.query(
      `SELECT p.*,
        (SELECT COUNT(*) FROM solicitudes s
         WHERE s.publicacionId = p.id AND s.estado = 'PENDIENTE') AS solicitudesPendientes
       FROM publicaciones p
       WHERE p.usuarioId = ?
       ORDER BY p.fechaPublicacion DESC`,
      [req.usuario.id]
    );
    res.status(200).json(publicaciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener sus publicaciones' });
  }
});

// GET /api/publicaciones/:id: una publicacion
router.get('/:id', async (req, res) => {
  try {
    const [publicaciones] = await db.query(`${CONSULTA_BASE} WHERE p.id = ?`, [Number(req.params.id)]);

    if (publicaciones.length === 0) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' });
    }
    res.status(200).json(publicaciones[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener la publicación' });
  }
});

// POST /api/publicaciones: crea una publicacion DISPONIBLE
router.post('/', async (req, res) => {
  try {
    const datos = req.body || {};
    const errorValidacion = validarPublicacion(datos);
    if (errorValidacion) {
      return res.status(400).json({ mensaje: errorValidacion });
    }

    // RN02: el propietario es el usuario del token, no un dato enviado por el cliente
    const [resultado] = await db.query(
      `INSERT INTO publicaciones (titulo, descripcion, categoria, modalidad, estado, usuarioId)
       VALUES (?, ?, ?, ?, 'DISPONIBLE', ?)`,
      [String(datos.titulo).trim(), String(datos.descripcion).trim(), datos.categoria, datos.modalidad, req.usuario.id]
    );

    const [creada] = await db.query(`${CONSULTA_BASE} WHERE p.id = ?`, [resultado.insertId]);
    res.status(201).json(creada[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear la publicación' });
  }
});

// PUT /api/publicaciones/:id: edita datos (nunca el estado). Solo propietario y solo si esta DISPONIBLE
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const datos = req.body || {};

    const [publicaciones] = await db.query('SELECT * FROM publicaciones WHERE id = ?', [id]);
    if (publicaciones.length === 0) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' });
    }

    const publicacion = publicaciones[0];
    if (publicacion.usuarioId !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'Solo el propietario puede editar esta publicación' });
    }
    if (publicacion.estado !== 'DISPONIBLE') {
      return res.status(409).json({ mensaje: `No se puede editar una publicación ${publicacion.estado}` });
    }

    const errorValidacion = validarPublicacion(datos);
    if (errorValidacion) {
      return res.status(400).json({ mensaje: errorValidacion });
    }

    await db.query(
      'UPDATE publicaciones SET titulo = ?, descripcion = ?, categoria = ?, modalidad = ? WHERE id = ?',
      [String(datos.titulo).trim(), String(datos.descripcion).trim(), datos.categoria, datos.modalidad, id]
    );

    res.status(200).json({ mensaje: 'Publicación actualizada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar la publicación' });
  }
});

// PATCH /api/publicaciones/:id/cancelar: no se borra (RN17), pasa a CANCELADA
router.patch('/:id/cancelar', async (req, res) => {
  const conexion = await db.getConnection();

  try {
    const id = Number(req.params.id);
    await conexion.beginTransaction();

    const [publicaciones] = await conexion.query(
      'SELECT * FROM publicaciones WHERE id = ? FOR UPDATE',
      [id]
    );
    if (publicaciones.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ mensaje: 'Publicación no encontrada' });
    }

    const publicacion = publicaciones[0];
    if (publicacion.usuarioId !== req.usuario.id && req.usuario.rol !== 'ADMINISTRADOR') {
      await conexion.rollback();
      return res.status(403).json({ mensaje: 'Solo el propietario o un administrador puede cancelar esta publicación' });
    }
    if (publicacion.estado !== 'DISPONIBLE') {
      await conexion.rollback();
      return res.status(409).json({ mensaje: `No se puede cancelar una publicación ${publicacion.estado}` });
    }

    await conexion.query("UPDATE publicaciones SET estado = 'CANCELADA' WHERE id = ?", [id]);

    // Las solicitudes que estaban esperando respuesta quedan rechazadas
    await conexion.query(
      "UPDATE solicitudes SET estado = 'RECHAZADA' WHERE publicacionId = ? AND estado = 'PENDIENTE'",
      [id]
    );

    await conexion.commit();
    res.status(200).json({ mensaje: 'Publicación cancelada correctamente' });
  } catch (error) {
    await conexion.rollback();
    console.error(error);
    res.status(500).json({ mensaje: 'Error al cancelar la publicación' });
  } finally {
    conexion.release();
  }
});

module.exports = router;