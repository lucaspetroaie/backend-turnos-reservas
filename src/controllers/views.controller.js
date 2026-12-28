import ServicesDAO from "../dao/services.dao.js";
import ServicesRepository from "../repositories/services.repository.js";
import ServicesService from "../services/services.service.js";

const servicesDAO = new ServicesDAO();
const servicesRepository = new ServicesRepository(servicesDAO);
const servicesService = new ServicesService(servicesRepository);

export default class ViewsController {
  async renderServices(req, res, next) {
    try {
      const services = await servicesService.getServices({});
      return res.render("services", {
        title: "Servicios",
        services,
        activeServices: true
      });
    } catch (error) {
      return next(error);
    }
  }

  async renderAvailability(req, res, next) {
    try {
      const availableServices = await servicesService.getServices({ available: true });
      return res.render("availability", {
        title: "Disponibilidad",
        services: availableServices,
        hasAvailableServices: availableServices.length > 0,
        activeAvailability: true
      });
    } catch (error) {
      return next(error);
    }
  }
}
