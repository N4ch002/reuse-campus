const express = require('express');
const db = require('../db');
const { verificarToken, soloAdmin } = require('../middleware/auth');
const validarId = require('../middleware/validarId');

const router = express.Router();

const ROLES = ['USUARIO', 'ADMINISTRADOR'];
const ESTADOS = ['ACTIVO', 'INACTIVO'];

// Todas las rutas de usuarios son solo para administradores
router.use(verificarToken, soloAdmin);
router.param('id', validarId);

// GET /api/usuarios: lista de usuarios (sin contrasenas)
router.get('/', async (req, res) => {
  try {
    const [usuarios] = await db.query(
      'SELECT id, nombre, correo, rol, estado FROM usuarios ORDER BY id'
    );
    res.status(200).json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener los usuarios' });
  }
});

// PATCH /api/usuarios/:id: cambia rol y/o estado (no se elimina, se desactiva)
router.patch('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { rol, estado } = req.body || {};

    if (!rol && !estado) {
      return res.status(400).json({ mensaje: 'Debe enviar el rol o el estado' });
    }
    if (rol && !ROLES.includes(rol)) {
      return res.status(400).json({ mensaje: 'Rol inválido' });
    }
    if (estado && !ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado inválido' });
    }
    if (id === req.usuario.id) {
      return res.status(400).json({ mensaje: 'No puede modificar su propio rol o estado' });
    }

    const [usuarios] = await db.query('SELECT * FROM usuarios WHERE id = ?', [id]);
    if (usuarios.length === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    await db.query(
      'UPDATE usuarios SET rol = ?, estado = ? WHERE id = ?',
      [rol || usuarios[0].rol, estado || usuarios[0].estado, id]
    );

    res.status(200).json({ mensaje: 'Usuario actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar el usuario' });
  }
});

module.exports = router;