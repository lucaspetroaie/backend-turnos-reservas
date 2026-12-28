const socket = io();
const statusEl = document.getElementById("socket-status");

socket.on("connect", () => {
  if (statusEl) {
    statusEl.textContent = "En vivo";
    statusEl.className = "badge badge--ok";
  }
});

socket.on("disconnect", () => {
  if (statusEl) {
    statusEl.textContent = "Desconectado";
    statusEl.className = "badge badge--off";
  }
});

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderCard(service) {
  const isAvailable = Boolean(service.available);
  return `
    <article class="card" data-service-id="${escapeHtml(service._id)}">
      <div class="card__top">
        <h2>${escapeHtml(service.name)}</h2>
        <span class="badge ${isAvailable ? "badge--ok" : "badge--off"}">
          ${isAvailable ? "Disponible" : "No disponible"}
        </span>
      </div>
      <p>${escapeHtml(service.description)}</p>
      <ul class="meta">
        <li><strong>Duración:</strong> ${escapeHtml(service.duration)} min</li>
        <li><strong>Precio:</strong> $${escapeHtml(service.price)}</li>
        <li><strong>Categoría:</strong> ${escapeHtml(service.category)}</li>
      </ul>
    </article>
  `;
}

async function refreshViews() {
  const servicesList = document.getElementById("services-list");
  const availabilityList = document.getElementById("availability-list");
  if (!servicesList && !availabilityList) return;

  const res = await fetch("/api/services");
  if (!res.ok) return;
  const data = await res.json();
  const services = Array.isArray(data.payload) ? data.payload : (data.services || []);

  if (servicesList) {
    servicesList.innerHTML = services.length
      ? services.map(renderCard).join("")
      : '<p class="empty">No hay servicios registrados.</p>';
  }

  if (availabilityList) {
    const available = services.filter((s) => Boolean(s.available));
    availabilityList.innerHTML = available.length
      ? available.map(renderCard).join("")
      : '<p id="empty-availability" class="empty">No hay servicios disponibles en este momento.</p>';
  }
}

socket.on("servicesUpdated", () => {
  refreshViews();
});
