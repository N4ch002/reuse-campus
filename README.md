Nombre del estudiante:
Ignacio Fuentes

Nombre del proyecto:
ReUse Campus - Plataforma de reutilización e intercambio.

Descripción del proyecto:
Aplicación web para que la comunidad educativa publique artículos que ya no utiliza (libros, calculadoras, componentes, accesorios) para donarlos o intercambiarlos. Otros usuarios pueden solicitarlos, el propietario acepta una solicitud, se genera una entrega y, al confirmarla, el artículo queda entregado. El sistema conserva el historial mediante estados.

Tecnologias utilizadas:

Frontend:
Angular 22, Angular Router, formularios reactivos, HttpClient, guards e interceptor, TypeScript, HTML, CSS

Backend:
Node.js, Express, cors, mysql2, dotenv, jsonwebtoken (token de sesión), crypto de Node (encriptación de contraseñas)

Base de datos: MySQL

Conexión y comunicación entre capas:
API REST (HTTP/JSON)

Guardado de progreso:
Git, GitHub.

Requisitos de instalación:

Node.js (versión 20 o superior)
npm
Angular CLI 22 (npm install -g @angular/cli)
MySQL 8

Creación de la base de datos:
1.-Entrar al MySQL 8.0 Command Line Client usando la contraseña.
2.-Ejecutar el archivo schema.sql de la raíz del proyecto: source C:/ruta/del/proyecto/schema.sql
3.-Comprobar las tablas: USE reuse_campus; SHOW TABLES;
(schema.sql crea la base reuse_campus, las tablas usuarios, publicaciones, solicitudes y entregas con sus claves foráneas, 4 usuarios y 4 publicaciones de prueba)

Usuarios de prueba (contraseña de todos: 123456):
admin@reuse.cl (ADMINISTRADOR)
ana@reuse.cl, luis@reuse.cl, carla@reuse.cl (USUARIO)

Variables de entorno (api-reuse/.env, copiar desde .env.example):
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=(contraseña de MySQL)
DB_NAME=reuse_campus
JWT_SECRET=(una frase secreta cualquiera)
PORT=3000

Pasos de ejecución del backend:
1.-Entrar a la carpeta del backend: cd api-reuse
2.-Instalar las dependencias: npm install
3.-Crear el archivo .env a partir de .env.example y completar la contraseña de MySQL.
4.-Iniciar el servidor: node server.js
5.-Comprobar en el navegador: http://localhost:3000

Pasos de ejecución del frontend:
1.-Entrar a la carpeta del frontend: cd reuse-angular
2.-Instalar las dependencias: npm install
3.-Iniciar el servidor de desarrollo: ng serve --open
4.-Abrir: http://localhost:4200

Listado de endpoints ubicados en la api:

POST /api/auth/registro: Crea un usuario con rol USUARIO. 400 si faltan datos, 409 si el correo ya existe, 201 si se crea.
POST /api/auth/login: Valida correo y contraseña y entrega un token. 401 si son incorrectos, 403 si el usuario está inactivo.

GET /api/publicaciones: Lista las publicaciones, con filtro opcional ?estado=DISPONIBLE.
GET /api/publicaciones/mias: Lista las publicaciones del usuario conectado y cuántas solicitudes pendientes tiene cada una.
GET /api/publicaciones/:id: Obtiene una publicación. 404 si no existe.
POST /api/publicaciones: Crea una publicación DISPONIBLE del usuario conectado (RN01, RN02). 400 si los datos son inválidos.
PUT /api/publicaciones/:id: Edita título, descripción, categoría y modalidad. Solo el propietario (403) y solo si está DISPONIBLE (409).
PATCH /api/publicaciones/:id/cancelar: Cambia la publicación a CANCELADA y rechaza sus solicitudes pendientes. No borra el registro (RN17).

POST /api/solicitudes: Crea una solicitud PENDIENTE. 403 si es su propia publicación (RN03), 409 si no está DISPONIBLE (RN04, RN12, RN15) o si ya tiene una pendiente (RN05).
GET /api/solicitudes/enviadas: Solicitudes hechas por el usuario conectado.
GET /api/solicitudes/recibidas: Solicitudes sobre las publicaciones del usuario conectado.
PATCH /api/solicitudes/:id/aceptar: El propietario acepta (RN07). En una transacción: solicitud ACEPTADA, demás pendientes RECHAZADAS (RN10), publicación RESERVADA (RN09) y entrega PENDIENTE creada (RN11).
PATCH /api/solicitudes/:id/rechazar: El propietario rechaza una solicitud PENDIENTE.
PATCH /api/solicitudes/:id/cancelar: El solicitante cancela su solicitud, solo si está PENDIENTE (RN16).

GET /api/entregas: Entregas donde participa el usuario (el administrador ve todas).
PATCH /api/entregas/:id/completar: El propietario confirma la entrega: queda COMPLETADA y la publicación pasa a ENTREGADA (RN14).

GET /api/usuarios: Lista los usuarios (solo administrador).
PATCH /api/usuarios/:id: Cambia rol o estado de un usuario (solo administrador). Los usuarios no se borran, se desactivan.

Funcionalidades implementadas:
Login con token y roles USUARIO y ADMINISTRADOR.
Registro de nuevos usuarios.
Publicar, editar y cancelar artículos.
Solicitar artículos de otros usuarios con un mensaje.
Aceptar o rechazar solicitudes recibidas.
Cancelar solicitudes propias pendientes.
Confirmar entregas.
Administración de usuarios (rol y estado) para el administrador.
Filtro de publicaciones por estado.
Mensajes de error comprensibles para cada respuesta del backend y cuando la API no responde.

Estructura del proyecto:
schema.sql: Crea la base de datos, las 4 tablas relacionadas y los datos de prueba.

Backend (api-reuse):
server.js: Punto de entrada. Configura Express, CORS, JSON y conecta los grupos de rutas.
db.js: Pool de conexiones a MySQL con los datos del .env.
middleware/auth.js: verificarToken (exige sesión) y soloAdmin (exige rol ADMINISTRADOR).
middleware/validarId.js: Revisa que el :id de la URL sea un número válido.
routes/auth.js: Registro y login, encriptación de contraseñas y creación del token.
routes/publicaciones.js: CRUD de publicaciones y cancelación.
routes/solicitudes.js: Crear, listar, aceptar, rechazar y cancelar solicitudes (reglas RN03 a RN12 y RN16).
routes/entregas.js: Listar y completar entregas (RN14).
routes/usuarios.js: Administración de usuarios.

Frontend (reuse-angular):
app.config.ts: Activa el router y HttpClient con el interceptor.
app.routes.ts: Rutas de la aplicación, protegidas con guards.
guards/auth-guard.ts: authGuard (exige sesión) y adminGuard (exige rol administrador).
interceptors/auth-interceptor.ts: Agrega el token a cada petición.
utils/errores.ts: Convierte los errores HTTP en mensajes comprensibles.
models/: Interfaces Usuario, Publicacion, Solicitud y Entrega.
services/: Comunicación HTTP con cada grupo de endpoints (auth, publicaciones, solicitudes, entregas, usuarios).
components/cabecera y menu: Partes fijas; el menú cambia según la sesión y el rol.
components/login y registro: Inicio de sesión y creación de cuenta.
components/publicaciones: Lista con filtro y formulario para solicitar.
components/formulario-publicacion: Crear y editar publicaciones.
components/mis-publicaciones: Publicaciones propias con sus solicitudes (aceptar y rechazar) y cancelación.
components/mis-solicitudes: Solicitudes enviadas y cancelación.
components/entregas: Entregas y confirmación.
components/admin-usuarios: Administración de usuarios.

Declaración de uso de IA:

IA utilizada: [COMPLETAR]

[COMPLETAR: en qué tareas se usó, qué partes fueron generadas o propuestas, qué revisaste o modificaste tú y qué problemas resolviste, explicando el error y la solución. Por ejemplo: el repositorio duplicado al hacer git init en dos carpetas, la ruta incorrecta al ejecutar schema.sql en MySQL, el comando npm install pegado dos veces y la coma faltante en app.config.ts]

Pruebas realizadas:
[COMPLETAR solo con las que realmente hiciste y su resultado:]
1.-Flujo completo: Ana publica, Luis y Carla solicitan, Ana acepta la de Luis, la publicación queda RESERVADA, la de Carla queda RECHAZADA, se crea la entrega PENDIENTE, Ana confirma la entrega y la publicación queda ENTREGADA.
2.-Petición sin token: responde 401.
3.-Solicitar una publicación propia (Postman): responde 403.
4.-Solicitud duplicada pendiente: responde 409.
5.-Aceptar una solicitud sin ser el propietario (Postman): responde 403.
6.-Solicitar una publicación ENTREGADA (Postman): responde 409.
7.-Usuario sin rol administrador en /api/usuarios: responde 403, y en Angular el guard lo redirige.
8.-Usuario desactivado intenta iniciar sesión: responde 403 "El usuario se encuentra inactivo".
9.-Formulario incompleto: muestra los mensajes en rojo y no envía datos.
10.-Id inexistente: responde 404. Id con letras: responde 400.
11.-API detenida: Angular muestra el mensaje de error con el botón Reintentar.
12.-Persistencia: al reiniciar la API y recargar Angular, los datos se mantienen.
13.-Compilación: ng build termina sin errores.

Prueba de guardado:
[COMPLETAR pegando la salida real de estas consultas después del flujo completo]
SELECT id, titulo, estado FROM reuse_campus.publicaciones;
SELECT id, publicacionId, solicitanteId, estado FROM reuse_campus.solicitudes;
SELECT * FROM reuse_campus.entregas;