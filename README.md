@'
# Sistema Backend de Turnos y Reservas

API REST modular desarrollada con **Node.js**, **Express** y **ES Modules**, con persistencia en archivos JSON mediante `node:fs/promises` y separación de responsabilidades entre **routers**, **controllers** y **managers**.

## Estructura del proyecto

```text
src/
  config/
    env.config.js
  controllers/
    services.controller.js
    bookings.controller.js
  managers/
    ServiceManager.js
    BookingManager.js
  routes/
    services.router.js
    bookings.router.js
  data/
    services.json
    bookings.json
  app.js
  server.js
package.json
.env.example
.gitignore
README.md