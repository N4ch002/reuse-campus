const express = require('express');
const db = require('../db');
const { verificarToken } = require('../middleware/auth');
const validarId = require('../middleware/validarId');

const router = express.Router();

router.use(verificarToken);
router.param('id', validarId);

// GET /api/entregas: entregas donde participa el usuario (el administrador ve todas)
router.get('/', async (req, res) => {
  try {
    const consulta = `
      SELECT e.*, p.titulo, p.estado AS estadoPublicacion,
             up.nombre AS propietario, ur.nombre AS receptor
      FROM entregas e
      JOIN publicaciones p ON p.id = e.publicacionId
      JOIN usuarios up ON up.id = e.propietarioId
      JOIN usuarios ur ON ur.id = e.receptorId
    `;

    const [entregas] = req.usuario.rol === 'ADMINISTRADOR'
      ? await db.query(`${consulta} ORDER BY e.fechaAcuerdo DESC`)
      : await db.query(
          `${consulta} WHERE e.propietarioId = ? OR e.receptorId = ? ORDER BY e.fechaAcuerdo DESC`,
          [req.usuario.id, req.usuario.id]
        );

    res.status(200).json(entregas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener las entregas' });
  }
});

// PATCH /api/entregas/:id/completar: el propietario confirma la entrega
router.patch('/:id/completar', async (req, res) => {
  const conexion = await db.getConnection();

  try {
    const id = Number(req.params.id);
    await conexion.beginTransaction();

    const [entregas] = await conexion.query('SELECT * FROM entregas WHERE id = ? FOR UPDATE', [id]);
    if (entregas.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ mensaje: 'Entrega no encontrada' });
    }

    const entrega = entregas[0];

    if (entrega.propietarioId !== req.usuario.id) {
      await conexion.rollback();
      return res.status(403).json({ mensaje: 'Solo el propietario puede confirmar la entrega' });
    }
    if (entrega.estado !== 'PENDIENTE') {
      await conexion.rollback();
      return res.status(409).json({ mensaje: 'La entrega ya fue completada' });
    }

    // 1. La entrega queda COMPLETADA con su fecha
    await conexion.query(
      "UPDATE entregas SET estado = 'COMPLETADA', fechaEntrega = NOW() WHERE id = ?",
      [id]
    );

    // 2. RN14: la publicacion pasa de RESERVADA a ENTREGADA
    await conexion.query(
      "UPDATE publicaciones SET estado = 'ENTREGADA' WHERE id = ?",
      [entrega.publicacionId]
    );

    await conexion.commit();
    res.status(200).json({ mensaje: 'Entrega completada. La publicación quedó ENTREGADA' });
  } catch (error) {
    await conexion.rollback();
    console.error(error);
    res.status(500).json({ mensaje: 'Error al completar la entrega' });
  } finally {
    conexion.release();
  }
});

module.exports = router;