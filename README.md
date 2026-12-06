# productivity-app-ts-api-project

Backend y API REST en TypeScript + Express + Mongoose para la aplicación de productividad (listas, tareas, notas en Markdown, hábitos y registros diarios).

## Requisitos previos

- **Node.js** `>= 20` y `npm`
- Acceso a un cluster de **MongoDB Atlas** o una instancia local de MongoDB

## Instalación y configuración

1. Instala las dependencias:

```bash
npm install
```

2. Crea el archivo `.env` en la raíz del proyecto a partir de la plantilla:

```bash
cp .env.example .env
```

3. Configura las variables de entorno en `.env`:

| Variable | Descripción | Valor por defecto (dev) |
| --- | --- | --- |
| `MONGO_URL` | URI de conexión al cluster de MongoDB | — (obligatoria) |
| `MONGO_DB_NAME` | Nombre de la base de datos objetivo | `productivity-app` |
| `PORT` | Puerto HTTP del servidor Express | `3000` |
| `NODE_ENV` | Entorno (`development` \| `test` \| `production`) | `development` |
| `JWT_ACCESS_SECRET` | Secreto para firmar JWT de acceso (mín. 16 chars) | — (obligatoria) |
| `JWT_REFRESH_SECRET` | Secreto para firmar JWT de refresco (mín. 16 chars) | — (obligatoria) |
| `ALLOWED_ORIGINS` | Orígenes Web permitidos para CORS, separados por coma | `http://localhost:5173,http://localhost:3000` |

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor en modo desarrollo con recarga automática (`tsx watch src/index.ts`) |
| `npm run typecheck` | Verifica los tipos TypeScript sin emitir archivos (`tsc --noEmit`) |
| `npm run build` | Compila el código a `dist/` (`tsc -p tsconfig.build.json`) |
| `npm run start` | Ejecuta el build compilado (`node dist/index.js`) |
| `npm test` | Ejecuta la suite de pruebas unitarias y de integración (`vitest run`) |

## Cómo probar en local

### 1. Pruebas automatizadas (sin tocar MongoDB Atlas)

Las pruebas usan **Vitest**, **Supertest** y **mongodb-memory-server**, por lo que levantan una base de datos aislada en memoria y no leen ni escriben sobre `productivity-app` ni sobre `test` en Atlas:

```bash
npm run typecheck
npm run build
npm test
```

### 2. Pruebas manuales contra el servidor local

1. Levanta la API en modo desarrollo:

```bash
npm run dev
```

2. Verifica la conexión a MongoDB y el estado del servidor:

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{"status":"ok","database":"productivity-app"}
```

#### Probar flujo Mobile (`Authorization: Bearer`)

Incluye el header `X-Client-Type: mobile` en `/auth/register`, `/auth/login`, `/auth/refresh` y `/auth/logout` para recibir y enviar los tokens por JSON:

```bash
# 1. Registrar usuario
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -H "X-Client-Type: mobile" \
  -d '{"email":"demo@example.com","password":"Password123!","fullName":"Usuario Demo"}'

# 2. Consultar usuario autenticado (reemplazar <ACCESS_TOKEN>)
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 3. Refrescar sesión (reemplazar <REFRESH_TOKEN>)
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -H "X-Client-Type: mobile" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'

# 4. Cerrar sesión
curl -X POST http://localhost:3000/auth/logout \
  -H "Content-Type: application/json" \
  -H "X-Client-Type: mobile" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'
```

#### Probar flujo Web (cookies `HttpOnly`)

Sin `X-Client-Type: mobile`, la API setea las cookies `PROD-APP-ACCESS` (`Path=/`) y `PROD-APP-REFRESH` (`Path=/auth`) sin devolver tokens en el cuerpo JSON:

```bash
# 1. Iniciar sesión y guardar cookies en cookies.txt
curl -i -c cookies.txt -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Password123!"}'

# 2. Consultar usuario autenticado enviando las cookies guardadas
curl -b cookies.txt http://localhost:3000/auth/me

# 3. Refrescar y cerrar sesión
curl -b cookies.txt -c cookies.txt -X POST http://localhost:3000/auth/refresh
curl -b cookies.txt -c cookies.txt -X POST http://localhost:3000/auth/logout
```

## Resumen de endpoints

| Grupo | Rutas |
| --- | --- |
| Salud | `GET /health` |
| Autenticación | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Usuarios | `PATCH /users/:id`, `DELETE /users/:id` |
| Listas | `GET /lists`, `POST /lists`, `PATCH /lists/:id`, `DELETE /lists/:id` |
| Tareas | `GET /tasks`, `GET /tasks/list/:listId`, `GET /tasks/:id`, `POST /tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id` |
| Notas | `GET /notes`, `POST /notes`, `PATCH /notes/:id`, `DELETE /notes/:id` |
| Hábitos | `GET /habits`, `GET /habits/:id`, `POST /habits`, `PATCH /habits/:id`, `DELETE /habits/:id` |
| Registros de hábitos | `POST /habit/:id/habit-records`, `GET /habit/:id/habit-records/range/:startDate/:endDate`, `PATCH /habit/:id/habit-records/:habitRecordId` |
