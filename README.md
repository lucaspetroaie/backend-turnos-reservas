# Backend - Turnos y Reservas (API REST de Servicios)

API REST desarrollada con **Node.js**, **Express 5** y **ECMAScript Modules (ESM)** que expone endpoints para administrar el recurso `services` en memoria reutilizando `ServiceManager`.

## Estructura del proyecto

```text
backend-turnos-reservas/
├── src/
│   ├── config/
│   │   └── env.config.js
│   ├── managers/
│   │   └── ServiceManager.js
│   ├── app.js
│   └── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Instalación

1. Clonar el repositorio:

```bash
git clone [https://github.com/lucaspetroaie/backend-turnos-reservas.git](https://github.com/lucaspetroaie/backend-turnos-reservas.git)
cd backend-turnos-reservas
```

2. Instalar dependencias:

```bash
npm install
```

3. Configurar variables de entorno:

Copiá `.env.example` a `.env` (no se sube a GitHub):

```bash
cp .env.example .env
```

## Variables de entorno

| Variable | Descripción | Ejemplo |
| :--- | :--- | :--- |
| `PORT` | Puerto HTTP en el que escucha el servidor | `8080` |
| `NODE_ENV` | Entorno de ejecución | `development` |

## Ejecución

```bash
npm start
```

El servidor quedará disponible en `http://localhost:8080` (o el puerto definido en `.env`).

> Nota: los datos se almacenan en memoria, por lo que se reinician al detener el servidor.

## Endpoints

| Método | Ruta | Descripción | Respuestas habituales |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/services` | Lista servicios; admite filtros opcionales `category` y `available` (`true`/`false`) | `200`, `400` |
| `GET` | `/api/services/:sid` | Obtiene un servicio por ID numérico | `200`, `400`, `404` |
| `POST` | `/api/services` | Crea un servicio con ID autogenerado | `201`, `400` |
| `PUT` | `/api/services/:sid` | Actualiza un servicio existente sin modificar su `id` | `200`, `400`, `404` |
| `DELETE` | `/api/services/:sid` | Elimina un servicio existente | `200`, `404` |

## Ejemplos de peticiones

### Crear un servicio (`POST /api/services`)

```json
{
  "name": "Consulta médica general",
  "description": "Consulta de atención primaria",
  "duration": 30,
  "price": 12000,
  "category": "salud",
  "available": true
}
```

### Filtrar por categoría y disponibilidad

- `GET /api/services?category=salud`
- `GET /api/services?available=true`
- `GET /api/services?category=salud&available=false`

### Actualizar un servicio (`PUT /api/services/1`)

```json
{
  "price": 15000,
  "available": false
}
```

### Formato de respuesta

```json
{
  "status": "success",
  "payload": []
}
```