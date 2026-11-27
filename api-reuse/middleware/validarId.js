function validarId(req, res, next, valor) {
  const id = Number(valor);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'Identificador inválido' });
  }

  next();
}

module.exports = validarId;