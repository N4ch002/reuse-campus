const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// Encripta la contraseña: guarda "sal:hash" (nunca la contraseña en texto plano)
function encriptarPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

// Compara la contraseña ingresada con la guardada
function verificarPassword(password, guardada) {
  const [sal, hash] = guardada.split(':');
  const hashIngresado = crypto.scryptSync(password, sal, 64).toString('hex');
  return hashIngresado === hash;
}

// POST /api/auth/registro: crea un usuario con rol USUARIO
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body || {};

    if (!nombre || !correo || !password) {
      return res.status(400).json({ mensaje: 'Nombre, correo y contraseña son obligatorios' });
    }
    if (String(nombre).trim().length < 3) {
      return res.status(400).json({ mensaje: 'El nombre debe tener al menos 3 caracteres' });
    }
    if (!String(correo).includes('@')) {
      return res.status(400).json({ mensaje: 'El correo no es válido' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const correoNormalizado = String(correo).trim().toLowerCase();

    const [existentes] = await db.query(
      'SELECT id FROM usuarios WHERE correo = ?',
      [correoNormalizado]
    );
    if (existentes.length > 0) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario registrado con ese correo' });
    }

    const [resultado] = await db.query(
      'INSERT INTO usuarios (nombre, correo, password, rol, estado) VALUES (?, ?, ?, ?, ?)',
      [String(nombre).trim(), correoNormalizado, encriptarPassword(String(password)), 'USUARIO', 'ACTIVO']
    );

    res.status(201).json({
      id: resultado.insertId,
      nombre: String(nombre).trim(),
      correo: correoNormalizado,
      rol: 'USUARIO'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar el usuario' });
  }
});

// POST /api/auth/login: valida credenciales y entrega un token
router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body || {};

    if (!correo || !password) {
      return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios' });
    }

    const [usuarios] = await db.query(
      'SELECT * FROM usuarios WHERE correo = ?',
      [String(correo).trim().toLowerCase()]
    );

    if (usuarios.length === 0 || !verificarPassword(String(password), usuarios[0].password)) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const usuario = usuarios[0];

    if (usuario.estado !== 'ACTIVO') {
      return res.status(403).json({ mensaje: 'El usuario se encuentra inactivo' });
    }

    // El token guarda id, nombre y rol. Se firma con JWT_SECRET y dura 8 horas
    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
});

module.exports = router;