/*******************************
 * CONFIGURACIÓN DE PRECIOS
 *******************************/
const PRICES = {
  kilo: 25,
  chamarras: 80,
  tenis: 120,
  planchado: 30,
  sabanas: {
    individual: 40,
    matrimonial: 60,
    queen: 80,
    king: 100
  },
  cobijas: {
    individual: 50,
    matrimonial: 70,
    queen: 90,
    king: 120
  },
  edredones: {
    individual: 80,
    matrimonial: 120,
    queen: 150,
    king: 180
  }
};

/*******************************
 * ELEMENTOS DEL DOM
 *******************************/
const servicesContainer = document.getElementById("servicesContainer");
const totalAmount = document.getElementById("totalAmount");
const pageTitle = document.getElementById("pageTitle");
const addServiceBtn = document.getElementById("addServiceBtn");
const serviceSelector = document.getElementById("serviceSelector");

/*******************************
 * ESTADO
 *******************************/
let activeServices = new Set();

/*******************************
 * UTILIDADES
 *******************************/
function getCurrentDate() {
  const now = new Date();
  return now.toLocaleDateString("es-MX", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
}

document.getElementById("currentDate").value = getCurrentDate();

/*******************************
 * LEER QUERY PARAM
 *******************************/
const params = new URLSearchParams(window.location.search);
const initialService = params.get("service");

/*******************************
 * TÍTULO DINÁMICO
 *******************************/
const SERVICE_LABELS = {
  kilo: "Lavado por kilo",
  chamarras: "Chamarras",
  edredones: "Colchas / Edredones",
  sabanas: "Sábanas",
  cobijas: "Cobijas",
  tenis: "Tenis",
  planchado: "Planchado"
};

if (initialService && SERVICE_LABELS[initialService]) {
  pageTitle.textContent = `Registrando pedido: ${SERVICE_LABELS[initialService]}`;
}

/*******************************
 * RENDERIZADORES
 *******************************/
function renderKiloService() {
  servicesContainer.innerHTML += `
    <div class="border rounded p-3 mb-3 service-block" data-type="kilo">
      <button class="btn btn-sm btn-outline-danger remove-service">
        <i class="bi bi-trash"></i>
      </button>

      <h6>Lavado por kilo</h6>

      <div class="row g-3">
        <div class="col-md-4">
          <label>Kg</label>
          <input type="number" class="form-control kg-input" value="1" min="0.1" step="0.1">
        </div>

        <div class="col-md-4">
          <label>Precio por kg</label>
          <input type="text" class="form-control" value="$${PRICES.kilo}" disabled>
        </div>

        <div class="col-md-4">
          <label>Subtotal</label>
          <input type="text" class="form-control subtotal" disabled>
        </div>
      </div>
    </div>
  `;
}

function renderPieceService(type, label) {
  servicesContainer.innerHTML += `
    <div class="border rounded p-3 mb-3 service-block" data-type="${type}">
      <button class="btn btn-sm btn-outline-danger remove-service">
        <i class="bi bi-trash"></i>
      </button>

      <h6>${label}</h6>

      <div class="row g-3">
        <div class="col-md-4">
          <label>Cantidad</label>
          <input type="number" class="form-control qty-input" value="1" min="1">
        </div>

        <div class="col-md-4">
          <label>Precio unitario</label>
          <input type="text" class="form-control" value="$${PRICES[type]}" disabled>
        </div>

        <div class="col-md-4">
          <label>Subtotal</label>
          <input type="text" class="form-control subtotal" disabled>
        </div>
      </div>
    </div>
  `;
}

function renderSizeService(type, label) {
  servicesContainer.innerHTML += `
    <div class="border rounded p-3 mb-3 service-block" data-type="${type}">
      <button class="btn btn-sm btn-outline-danger remove-service">
        <i class="bi bi-trash"></i>
      </button>

      <h6>${label}</h6>

      <div class="row g-3">
        <div class="col-md-3">
          <label>Tamaño</label>
          <select class="form-select size-select">
            <option value="individual">Individual</option>
            <option value="matrimonial">Matrimonial</option>
            <option value="queen">Queen</option>
            <option value="king">King</option>
          </select>
        </div>

        <div class="col-md-3">
          <label>Cantidad</label>
          <input type="number" class="form-control qty-input" value="1" min="1">
        </div>

        <div class="col-md-3">
          <label>Precio</label>
          <input type="text" class="form-control price" disabled>
        </div>

        <div class="col-md-3">
          <label>Subtotal</label>
          <input type="text" class="form-control subtotal" disabled>
        </div>
      </div>
    </div>
  `;
}

/*******************************
 * AGREGAR SERVICIO (CENTRAL)
 *******************************/
function addService(type) {
  if (activeServices.has(type)) {
    alert("Este servicio ya fue agregado.");
    return;
  }

  activeServices.add(type);

  switch (type) {
    case "kilo":
      renderKiloService();
      break;
    case "chamarras":
      renderPieceService("chamarras", "Chamarras");
      break;
    case "tenis":
      renderPieceService("tenis", "Tenis");
      break;
    case "planchado":
      renderPieceService("planchado", "Planchado");
      break;
    case "sabanas":
      renderSizeService("sabanas", "Sábanas");
      break;
    case "cobijas":
      renderSizeService("cobijas", "Cobijas");
      break;
    case "edredones":
      renderSizeService("edredones", "Colchas / Edredones");
      break;
  }

  recalc();
}

/*******************************
 * RECÁLCULO
 *******************************/
function recalc() {
  let total = 0;

  document.querySelectorAll(".service-block").forEach(block => {
    let subtotal = 0;

    if (block.querySelector(".kg-input")) {
      subtotal =
        (parseFloat(block.querySelector(".kg-input").value) || 0) * PRICES.kilo;
    }

    if (block.querySelector(".qty-input") && !block.querySelector(".size-select")) {
      const qty = parseInt(block.querySelector(".qty-input").value) || 0;
      const price = parseFloat(block.querySelector("input[disabled]").value.replace("$", ""));
      subtotal = qty * price;
    }

    if (block.querySelector(".size-select")) {
      const type = block.dataset.type;
      const size = block.querySelector(".size-select").value;
      const qty = parseInt(block.querySelector(".qty-input").value) || 0;
      const price = PRICES[type][size];

      block.querySelector(".price").value = `$${price}`;
      subtotal = qty * price;
    }

    block.querySelector(".subtotal").value = `$${subtotal.toFixed(2)}`;
    total += subtotal;
  });

  totalAmount.textContent = total.toFixed(2);
}

/*******************************
 * EVENTOS
 *******************************/
document.addEventListener("input", recalc);
document.addEventListener("change", recalc);

addServiceBtn.addEventListener("click", () => {
  const type = serviceSelector.value;
  if (!type) return alert("Selecciona un servicio");
  addService(type);
});

servicesContainer.addEventListener("click", e => {
  const btn = e.target.closest(".remove-service");
  if (!btn) return;

  const block = btn.closest(".service-block");
  activeServices.delete(block.dataset.type);
  block.remove();
  recalc();
});

/*******************************
 * INICIALIZACIÓN
 *******************************/
if (initialService) {
  addService(initialService);
}
