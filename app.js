const NUMERO_WHATSAPP = "5491150007428";
let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

const catalogoEl = document.getElementById("catalogo");
const listaCarritoEl = document.getElementById("lista-carrito");
const contadorEl = document.getElementById("contador-carrito");
const totalEl = document.getElementById("total-carrito");

fetch("productos.json")
  .then(res => res.json())
  .then(data => {
    productos = data;
    renderCatalogo();
    renderCarrito();
  });

function renderCatalogo() {
  catalogoEl.innerHTML = productos.map(p => `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="card h-100 shadow-sm">
        <img src="${p.imagen}" class="card-img-top" alt="${p.nombre}">
        <div class="card-body d-flex flex-column">
          <h2 class="h6 card-title">${p.nombre}</h2>
          <p class="fw-bold text-dark mb-2">$${p.precio.toLocaleString("es-AR")}</p>
          <select id="talle-${p.id}" class="form-select form-select-sm mb-2">
            ${p.talles.map(t => `<option value="${t}">Talle ${t}</option>`).join("")}
          </select>
          <button onclick="agregarAlCarrito(${p.id})" class="btn btn-dark btn-sm mt-auto">
            Agregar
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

function agregarAlCarrito(id) {
  const producto = productos.find(p => p.id === id);
  const talle = document.getElementById(`talle-${id}`).value;
  const existente = carrito.find(item => item.id === id && item.talle === talle);

  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ ...producto, talle, cantidad: 1 });
  }
  actualizarCarrito();
}

function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  actualizarCarrito();
}

function actualizarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
  renderCarrito();
}

function renderCarrito() {
  contadorEl.textContent = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  if (carrito.length === 0) {
    listaCarritoEl.innerHTML = `<p class="text-muted">El carrito está vacío.</p>`;
    totalEl.textContent = "$0";
    return;
  }

  let total = 0;
  listaCarritoEl.innerHTML = carrito.map((item, index) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    return `
      <div class="d-flex justify-content-between align-items-center border-bottom py-2">
        <div>
          <div class="fw-semibold">${item.nombre} (${item.talle})</div>
          <small class="text-muted">${item.cantidad} x $${item.precio.toLocaleString("es-AR")}</small>
        </div>
        <button onclick="eliminarDelCarrito(${index})" class="btn btn-sm btn-outline-danger">X</button>
      </div>
    `;
  }).join("");

  totalEl.textContent = `$${total.toLocaleString("es-AR")}`;
}

document.getElementById("btn-whatsapp").addEventListener("click", () => {
  if (carrito.length === 0) return alert("Agregá al menos una prenda.");

  let mensaje = "Hola! Quiero hacer el siguiente pedido:\n\n";
  let total = 0;

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    mensaje += `- ${item.cantidad}x ${item.nombre} (Talle ${item.talle}): $${subtotal.toLocaleString("es-AR")}\n`;
  });

  mensaje += `\n*Total: $${total.toLocaleString("es-AR")}*`;
  const url = `https://wa.me{NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});
