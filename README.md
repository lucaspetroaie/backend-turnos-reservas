# Sistema Backend de Turnos y Reservas

API REST modular desarrollada con **Node.js**, **Express** y **ES Modules**, con persistencia en **MongoDB Atlas** mediante **Mongoose** y arquitectura en capas (**routes**, **controllers**, **services**, **repositories** y **DAO**).

## Estructura del proyecto

```text
src/
  config/
    database.config.js
    env.config.js
  controllers/
    bookings.controller.js
    services.controller.js
  dao/
    models/
      booking.model.js
      service.model.js
    bookings.dao.js
    services.dao.js
  data/
    bookings.json
    services.json
  repositories/
    bookings.repository.js
    services.repository.js
  routes/
    bookings.router.js
    services.router.js
  services/
    bookings.service.js
    services.service.js
  app.js
  server.js
package.json
.env.example
.gitignore
README.md