const express = require('express');
const db = require('../db');
const { verificarToken } = require('../middleware/auth');
const validarId = require('../middleware/validarId');

const router = express.Router();

router.use(verificarToken);
router.param('id', validarId);

// POST /api/solicitudes: un usuario solicita una publicacion
router.post('/', async (req, res) => {
  try {
    const { publicacionId, mensaje } = req.body || {};
    const idPublicacion = Number(publicacionId);

    if (!Number.isInteger(idPublicacion) || idPublicacion <= 0 || !mensaje) {
      return res.status(400).json({ mensaje: 'La publicación y el mensaje son obligatorios' });
    }
    if (String(mensaje).trim().length < 5 || String(mensaje).length > 255) {
      return res.status(400).json({ mensaje: 'El mensaje debe tener entre 5 y 255 caracteres' });
    }

    const [publicaciones] = await db.query('SELECT * FROM publicaciones WHERE id = ?', [idPublicacion]);
    if (publicaciones.length === 0) {
      return res.status(404).json({ mensaje: 'Publicación no encontrada' });
    }

    const publicacion = publicaciones[0];

    // RN03: el propietario no puede solicitar su propia publicacion
    if (publicacion.usuarioId === req.usuario.id) {
      return res.status(403).json({ mensaje: 'No puede solicitar su propia publicación' });
    }

    // RN04, RN12 y RN15: solo se solicita una publicacion DISPONIBLE
    if (publicacion.estado !== 'DISPONIBLE') {
      return res.status(409).json({ mensaje: `No se puede solicitar: la publicación está ${publicacion.estado}` });
    }

    // RN05: no puede tener dos solicitudes PENDIENTES sobre la misma publicacion
    const [pendientes] = await db.query(
      "SELECT id FROM solicitudes WHERE publicacionId = ? AND solicitanteId = ? AND estado = 'PENDIENTE'",
      [idPublicacion, req.usuario.id]
    );
    if (pendientes.length > 0) {
      return res.status(409).json({ mensaje: 'Ya tiene una solicitud PENDIENTE para esta publicación' });
    }

    // RN06: la publicacion puede recibir varias solicitudes de distintos usuarios
    const [resultado] = await db.query(
      "INSERT INTO solicitudes (publicacionId, solicitanteId, mensaje, estado) VALUES (?, ?, ?, 'PENDIENTE')",
      [idPublicacion, req.usuario.id, String(mensaje).trim()]
    );

    res.status(201).json({
      id: resultado.insertId,
      publicacionId: idPublicacion,
      solicitanteId: req.usuario.id,
      mensaje: String(mensaje).trim(),
      estado: 'PENDIENTE'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar la solicitud' });
  }
});

// GET /api/solicitudes/enviadas: solicitudes que hizo el usuario conectado
router.get('/enviadas', async (req, res) => {
  try {
    const [solicitudes] = await db.query(
      `SELECT s.*, p.titulo, p.estado AS estadoPublicacion, u.nombre AS propietario
       FROM solicitudes s
       JOIN publicaciones p ON p.id = s.publicacionId
       JOIN usuarios u ON u.id = p.usuarioId
       WHERE s.solicitanteId = ?
       ORDER BY s.fechaSolicitud DESC`,
      [req.usuario.id]
    );
    res.status(200).json(solicitudes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener sus solicitudes' });
  }
});

// GET /api/solicitudes/recibidas: solicitudes sobre las publicaciones del usuario conectado
router.get('/recibidas', async (req, res) => {
  try {
    const [solicitudes] = await db.query(
      `SELECT s.*, p.titulo, p.estado AS estadoPublicacion, u.nombre AS solicitante
       FROM solicitudes s
       JOIN publicaciones p ON p.id = s.publicacionId
       JOIN usuarios u ON u.id = s.solicitanteId
       WHERE p.usuarioId = ?
       ORDER BY s.fechaSolicitud`,
      [req.usuario.id]
    );
    res.status(200).json(solicitudes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener las solicitudes recibidas' });
  }
});

// PATCH /api/solicitudes/:id/aceptar: el propietario acepta una solicitud
// Se usa una TRANSACCION: o se hacen los 4 cambios juntos, o no se hace ninguno
router.patch('/:id/aceptar', async (req, res) => {
  const conexion = await db.getConnection();

  try {
    const id = Number(req.params.id);
    await conexion.beginTransaction();

    // FOR UPDATE bloquea las filas mientras dura la transaccion
    const [filas] = await conexion.query(
      `SELECT s.id, s.estado, s.solicitanteId, s.publicacionId,
              p.usuarioId AS propietarioId, p.estado AS estadoPublicacion
       FROM solicitudes s
       JOIN publicaciones p ON p.id = s.publicacionId
       WHERE s.id = ?
       FOR UPDATE`,
      [id]
    );

    if (filas.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }

    const solicitud = filas[0];

    // RN07: solo el propietario de la publicacion puede aceptar
    if (solicitud.propietarioId !== req.usuario.id) {
      await conexion.rollback();
      return res.status(403).json({ mensaje: 'Solo el propietario de la publicación puede aceptar solicitudes' });
    }
    if (solicitud.estado !== 'PENDIENTE') {
      await conexion.rollback();
      return res.status(409).json({ mensaje: `Solo se pueden aceptar solicitudes PENDIENTES (esta está ${solicitud.estado})` });
    }
    // RN08: si la publicacion ya no esta DISPONIBLE, ya hay una solicitud aceptada
    if (solicitud.estadoPublicacion !== 'DISPONIBLE') {
      await conexion.rollback();
      return res.status(409).json({ mensaje: `La publicación ya no está DISPONIBLE (está ${solicitud.estadoPublicacion})` });
    }

    // 1. La solicitud queda ACEPTADA
    await conexion.query("UPDATE solicitudes SET estado = 'ACEPTADA' WHERE id = ?", [id]);

    // 2. RN10: las demas solicitudes PENDIENTES de la publicacion quedan RECHAZADAS
    await conexion.query(
      "UPDATE solicitudes SET estado = 'RECHAZADA' WHERE publicacionId = ? AND estado = 'PENDIENTE'",
      [solicitud.publicacionId]
    );

    // 3. RN09: la publicacion pasa de DISPONIBLE a RESERVADA
    await conexion.query(
      "UPDATE publicaciones SET estado = 'RESERVADA' WHERE id = ?",
      [solicitud.publicacionId]
    );

    // 4. RN11: se crea la Entrega/Intercambio en estado PENDIENTE
    const [resultado] = await conexion.query(
      `INSERT INTO entregas (publicacionId, solicitudId, propietarioId, receptorId, estado)
       VALUES (?, ?, ?, ?, 'PENDIENTE')`,
      [solicitud.publicacionId, id, solicitud.propietarioId, solicitud.solicitanteId]
    );

    await conexion.commit();

    res.status(200).json({
      mensaje: 'Solicitud aceptada. La publicación quedó RESERVADA y se generó la entrega',
      entregaId: resultado.insertId
    });
  } catch (error) {
    await conexion.rollback();
    console.error(error);
    res.status(500).json({ mensaje: 'Error al aceptar la solicitud' });
  } finally {
    conexion.release();
  }
});

// PATCH /api/solicitudes/:id/rechazar: el propietario rechaza una solicitud PENDIENTE
router.patch('/:id/rechazar', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [filas] = await db.query(
      `SELECT s.estado, p.usuarioId AS propietarioId
       FROM solicitudes s
       JOIN publicaciones p ON p.id = s.publicacionId
       WHERE s.id = ?`,
      [id]
    );

    if (filas.length === 0) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }
    // RN07: solo el propietario puede rechazar
    if (filas[0].propietarioId !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'Solo el propietario de la publicación puede rechazar solicitudes' });
    }
    if (filas[0].estado !== 'PENDIENTE') {
      return res.status(409).json({ mensaje: `Solo se pueden rechazar solicitudes PENDIENTES (esta está ${filas[0].estado})` });
    }

    await db.query("UPDATE solicitudes SET estado = 'RECHAZADA' WHERE id = ?", [id]);
    res.status(200).json({ mensaje: 'Solicitud rechazada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al rechazar la solicitud' });
  }
});

// PATCH /api/solicitudes/:id/cancelar: el solicitante cancela su solicitud
router.patch('/:id/cancelar', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [filas] = await db.query('SELECT * FROM solicitudes WHERE id = ?', [id]);
    if (filas.length === 0) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }
    if (filas[0].solicitanteId !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'Solo quien hizo la solicitud puede cancelarla' });
    }
    // RN16: solo se cancela mientras esta PENDIENTE
    if (filas[0].estado !== 'PENDIENTE') {
      return res.status(409).json({ mensaje: `Solo se pueden cancelar solicitudes PENDIENTES (esta está ${filas[0].estado})` });
    }

    await db.query("UPDATE solicitudes SET estado = 'CANCELADA' WHERE id = ?", [id]);
    res.status(200).json({ mensaje: 'Solicitud cancelada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al cancelar la solicitud' });
  }
});

module.exports = router;