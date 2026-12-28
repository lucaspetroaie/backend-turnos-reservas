import ServicesDAO from "../dao/services.dao.js";
import ServicesRepository from "../repositories/services.repository.js";
import ServicesService from "../services/services.service.js";

const servicesDAO = new ServicesDAO();
const servicesRepository = new ServicesRepository(servicesDAO);
const servicesService = new ServicesService(servicesRepository);

export default class ViewsController {
  async renderServices(req, res, next) {
    try {
      const result = await servicesService.getServices({
        page: 1,
        limit: 100,
        sortBy: "price",
        order: "asc"
      });
      return res.render("services", {
        title: "Servicios",
        services: result.items,
        activeServices: true
      });
    } catch (error) {
      return next(error);
    }
  }

  async renderAvailability(req, res, next) {
    try {
      const result = await servicesService.getServices({
        available: "true",
        page: 1,
        limit: 100,
        sortBy: "price",
        order: "asc"
      });
      return res.render("availability", {
        title: "Disponibilidad",
        services: result.items,
        hasAvailableServices: result.items.length > 0,
        activeAvailability: true
      });
    } catch (error) {
      return next(error);
    }
  }
}
