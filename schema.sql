DROP DATABASE IF EXISTS reuse_campus;
CREATE DATABASE reuse_campus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE reuse_campus;

-- 1. Usuarios
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol ENUM('USUARIO', 'ADMINISTRADOR') NOT NULL DEFAULT 'USUARIO',
  estado ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO'
);

-- 2. Publicaciones (cada una pertenece a un usuario propietario)
CREATE TABLE publicaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,
  descripcion TEXT NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  modalidad ENUM('DONACION', 'INTERCAMBIO') NOT NULL,
  estado ENUM('DISPONIBLE', 'RESERVADA', 'ENTREGADA', 'CANCELADA') NOT NULL DEFAULT 'DISPONIBLE',
  fechaPublicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usuarioId INT NOT NULL,
  FOREIGN KEY (usuarioId) REFERENCES usuarios(id)
);

-- 3. Solicitudes (un usuario solicita una publicacion)
CREATE TABLE solicitudes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  publicacionId INT NOT NULL,
  solicitanteId INT NOT NULL,
  mensaje VARCHAR(255) NOT NULL,
  fechaSolicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA') NOT NULL DEFAULT 'PENDIENTE',
  FOREIGN KEY (publicacionId) REFERENCES publicaciones(id),
  FOREIGN KEY (solicitanteId) REFERENCES usuarios(id)
);

-- 4. Entregas / Intercambios (se crean al aceptar una solicitud)
CREATE TABLE entregas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  publicacionId INT NOT NULL UNIQUE,
  solicitudId INT NOT NULL UNIQUE,
  propietarioId INT NOT NULL,
  receptorId INT NOT NULL,
  fechaAcuerdo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fechaEntrega DATETIME NULL,
  estado ENUM('PENDIENTE', 'COMPLETADA') NOT NULL DEFAULT 'PENDIENTE',
  FOREIGN KEY (publicacionId) REFERENCES publicaciones(id),
  FOREIGN KEY (solicitudId) REFERENCES solicitudes(id),
  FOREIGN KEY (propietarioId) REFERENCES usuarios(id),
  FOREIGN KEY (receptorId) REFERENCES usuarios(id)
);

-- Usuarios de prueba. La contrasena de todos es: 123456 (guardada encriptada)
INSERT INTO usuarios (nombre, correo, password, rol) VALUES
('Administrador', 'admin@reuse.cl', 'd39e52c9687247c7b17142f55874b49b:8ea55f83ba82f1fef03870fb4079bcd6318f32deb5914561b918339bd2bae969785a2beb44e8de67d199cdf6208ec9abd77b0227d051222975c4f795e3f30006', 'ADMINISTRADOR'),
('Ana Torres', 'ana@reuse.cl', '5bc225c14aa6ce91c9ed6f4d749888ab:3b618fa4fba50536e7330d3449dcbf3b6ed557449955de7e9634d200307f27ea58c0efe5b5c2c897c954ebd6a4164d627b82ed16618986e44dd4e740e5c8ea20', 'USUARIO'),
('Luis Rojas', 'luis@reuse.cl', 'a5f08236c603e23af9295993e7ff297e:9263aeb4a387bdc872dbf09a20a6aa74dbc33e4cf20b21590dc30ae968e566d88a643c4249b1a033737786ce5984e964cbb641a9b9b0fdbc41cd18c82c189915', 'USUARIO'),
('Carla Munoz', 'carla@reuse.cl', 'c6aaeb3dcfff27952b2ac79d861359cd:d963827608b7c684eedfefe2f52a29baef2fdea98d27f91a5df7f7e98da01e99e494341e2c9ab628b6de514e09cdca7b5d45eafbbf795fbde5988504a018dbd6', 'USUARIO');

-- Publicaciones de prueba
INSERT INTO publicaciones (titulo, descripcion, categoria, modalidad, usuarioId) VALUES
('Calculadora Casio fx-570', 'Calculadora cientifica en buen estado, ideal para calculo.', 'Calculadoras', 'DONACION', 2),
('Libro Fundamentos de Programacion', 'Libro de Joyanes, tercera edicion, con algunas notas.', 'Libros', 'INTERCAMBIO', 2),
('Kit de resistencias y protoboard', 'Protoboard de 830 puntos con resistencias variadas.', 'Electronica', 'DONACION', 3),
('Mouse inalambrico Logitech', 'Funciona perfecto, incluye receptor USB.', 'Accesorios', 'INTERCAMBIO', 4);