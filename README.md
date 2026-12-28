# Sistema Backend de Turnos y Reservas

API REST modular desarrollada con **Node.js**, **Express** y **ES Modules**, con persistencia en **MongoDB Atlas** mediante **Mongoose**, arquitectura en capas (**routes**, **middlewares**, **controllers**, **services**, **repositories** y **DAO**), validación de entrada con **Zod**, vistas dinámicas con **Handlebars** y actualización en tiempo real con **Socket.io**.

## Estructura del proyecto

```text
src/
  config/
    database.config.js
    env.config.js
  controllers/
    bookings.controller.js
    services.controller.js
    views.controller.js
  dao/
    models/
      booking.model.js
      service.model.js
    bookings.dao.js
    services.dao.js
  data/
    bookings.json
    services.json
  middlewares/
    validate.middleware.js
  public/
    css/
      styles.css
    js/
      socket.js
  repositories/
    bookings.repository.js
    services.repository.js
  routes/
    bookings.router.js
    services.router.js
    views.router.js
  services/
    bookings.service.js
    services.service.js
  validators/
    bookings.validator.js
    services.validator.js
  views/
    layouts/
      main.handlebars
    availability.handlebars
    services.handlebars
  app.js
  server.js
package.json
.env.example
.gitignore
README.md