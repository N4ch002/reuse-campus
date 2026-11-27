const jwt = require('jsonwebtoken');

// Revisa que la peticion traiga un token valido (usuario autenticado)
function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization;

  if (!encabezado || !encabezado.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Debe iniciar sesión para realizar esta acción' });
  }

  const token = encabezado.split(' ')[1];

  try {
    // Si el token es valido, guarda los datos del usuario en req.usuario
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Sesión inválida o expirada. Inicie sesión nuevamente' });
  }
}

// Solo deja pasar a usuarios con rol ADMINISTRADOR
function soloAdmin(req, res, next) {
  if (req.usuario.rol !== 'ADMINISTRADOR') {
    return res.status(403).json({ mensaje: 'Solo un administrador puede realizar esta acción' });
  }
  next();
}

module.exports = { verificarToken, soloAdmin };