import { appContext } from "./app.js";

const { env, serviceManager } = appContext;

console.log(`Iniciando entorno: ${env.nodeEnv} en puerto ${env.port}`);

const s1 = serviceManager.addService({
  name: "Consulta General",
  description: "Evaluación inicial de 30 minutos",
  duration: 30,
  price: 15000,
  category: "Salud",
  available: true,
});

const s2 = serviceManager.addService({
  name: "Limpieza Dental",
  description: "Profilaxis completa",
  duration: 45,
  price: 28000,
  category: "Odontología",
  available: false,
});

console.log("Servicios creados:", serviceManager.getServices());
console.log("Buscar ID 1:", serviceManager.getServiceById(1));
console.log("Buscar ID 999:", serviceManager.getServiceById(999));

const updated = serviceManager.updateService(s1.id, {
  id: 999,
  price: 18000,
  available: false,
});
console.log("Servicio 1 actualizado (id intacto):", updated);
console.log("Actualizar inexistente:", serviceManager.updateService(999, { price: 100 }));

try {
  serviceManager.addService({ name: "Incompleto" });
} catch (error) {
  console.log("Error esperado por datos incompletos:", error.message);
}

console.log("Eliminar ID 2:", serviceManager.deleteService(2));
console.log("Eliminar ID 2 de nuevo:", serviceManager.deleteService(2));
console.log("Estado final:", serviceManager.getServices());
