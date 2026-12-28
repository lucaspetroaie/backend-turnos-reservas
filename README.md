# Backend - Turnos y Reservas (API REST de Servicios)

API REST desarrollada con **Node.js**, **Express 5** y **ECMAScript Modules (ESM)** que expone endpoints para administrar el recurso `services` con persistencia en archivo JSON mediante `ServiceManager` y `node:fs/promises`.

## Estructura del proyecto

```text
backend-turnos-reservas/
├── src/
│   ├── config/
│   │   └── env.config.js
│   ├── data/
│   │   └── services.json
│   ├── managers/
│   │   └── ServiceManager.js
│   ├── app.js
│   └── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md