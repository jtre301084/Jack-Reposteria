const TELEFONO_PEDIDOS = "62308391";
const WHATSAPP_NUMBER = "506" + TELEFONO_PEDIDOS;
const EMAIL_PEDIDOS = "hola@jackreposteria.com";

const cart = [];
const orderForm = document.getElementById("orderForm");
const cartSummary = document.getElementById("cartSummary");
const cartData = document.getElementById("cartData");
const cartCount = document.getElementById("cartCount");
const toast = document.getElementById("toast");

function money(value) {
  return "₡" + new Intl.NumberFormat("es-CR").format(value);
}

function crearCodigo() {
  const d = new Date();
  const fecha = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  return "JACK-" + fecha + "-" + Math.floor(1000 + Math.random() * 9000);
}

function formatearTelefono(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 8) return digits.slice(0, 4) + " " + digits.slice(4);
  return value;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 4200);
}

function renderCart() {
  cartCount.textContent = String(cart.length);
  cartData.value = JSON.stringify(cart);

  if (cart.length === 0) {
    cartSummary.innerHTML = "Todavía no agregaste productos. También podés escribir tu pedido en el mensaje.";
    return;
  }

  let total = 0;
  let html = "<strong>Tu pedido:</strong><ul>";
  cart.forEach(function (item) {
    total += item.price;
    html += "<li>" + item.name + " — " + money(item.price) + "</li>";
  });
  html += "</ul><strong>Total estimado: " + money(total) + "</strong>";
  cartSummary.innerHTML = html;
}

document.querySelectorAll(".add-button").forEach(function (button) {
  button.addEventListener("click", function () {
    const card = button.closest(".product-card");
    cart.push({ name: card.dataset.name, price: Number(card.dataset.price) });
    renderCart();
    showToast("Agregado: " + card.dataset.name);
    document.getElementById("pedido").scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("cartButton").addEventListener("click", function () {
  document.getElementById("pedido").scrollIntoView({ behavior: "smooth" });
});

function applyFilter(category) {
  document.querySelectorAll(".filter-chip").forEach(function (chip) {
    chip.classList.toggle("is-active", chip.dataset.filter === category);
  });
  document.querySelectorAll(".product-card").forEach(function (card) {
    const visible = category === "todo" || card.dataset.category === category;
    card.classList.toggle("is-hidden", !visible);
  });
}

document.querySelectorAll("#filterRow .filter-chip").forEach(function (chip) {
  chip.addEventListener("click", function () {
    applyFilter(chip.dataset.filter);
  });
});

document.querySelectorAll(".category-card").forEach(function (card) {
  card.addEventListener("click", function () {
    applyFilter(card.dataset.filter);
    document.getElementById("destacados").scrollIntoView({ behavior: "smooth" });
  });
});

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", function () {
  const open = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

function setError(id, message) {
  document.getElementById(id).textContent = message;
}

function saveLead(lead) {
  let leads = [];
  try {
    leads = JSON.parse(localStorage.getItem("jack_leads") || "[]");
  } catch (error) {
    leads = [];
  }
  leads.push(lead);
  localStorage.setItem("jack_leads", JSON.stringify(leads));
}

orderForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const whatsapp = document.getElementById("whatsapp").value.trim();
  const interes = document.getElementById("interes").value;
  const fecha = document.getElementById("fecha").value;
  const mensaje = document.getElementById("mensaje").value.trim();
  const acepto = document.getElementById("acepto").checked;

  setError("errorNombre", "");
  setError("errorCorreo", "");
  setError("errorWhatsapp", "");
  setError("errorAcepto", "");

  let valid = true;

  if (nombre.length < 2) {
    setError("errorNombre", "Escribí tu nombre completo.");
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    setError("errorCorreo", "Escribí un correo válido.");
    valid = false;
  }
  const digits = whatsapp.replace(/\D/g, "");
  if (digits.length < 8) {
    setError("errorWhatsapp", "Escribí un WhatsApp válido.");
    valid = false;
  }
  if (!acepto) {
    setError("errorAcepto", "Necesitamos tu autorización para contactarte.");
    valid = false;
  }
  if (cart.length === 0 && mensaje.length < 5) {
    setError("errorAcepto", "Agregá un producto o escribinos qué necesitás.");
    valid = false;
  }

  if (!valid) {
    showToast("Revisá los datos marcados antes de enviar.");
    return;
  }

  const lineas = [];
  lineas.push("Hola JACK, quiero hacer un pedido:");
  lineas.push("Nombre: " + nombre);
  lineas.push("Correo: " + correo);
  lineas.push("WhatsApp: " + whatsapp);
  lineas.push("Interés: " + interes);
  if (fecha) lineas.push("Fecha deseada: " + fecha);

  if (cart.length > 0) {
    let total = 0;
    lineas.push("Productos:");
    cart.forEach(function (item) {
      total += item.price;
      lineas.push("- " + item.name + " (" + money(item.price) + ")");
    });
    lineas.push("Total estimado: " + money(total));
  }
  if (mensaje) lineas.push("Mensaje: " + mensaje);

  const codigo = crearCodigo();
  lineas.unshift("Pedido " + codigo);
  const texto = lineas.join("\n");
  saveLead({ codigo, nombre, correo, whatsapp, interes, fecha, mensaje, pedido: cart, fechaRegistro: new Date().toISOString() });

  const asunto = "Pedido JACK " + codigo;
  const urlWhatsapp = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(texto);
  const urlCorreo = "mailto:" + EMAIL_PEDIDOS + "?subject=" + encodeURIComponent(asunto) + "&body=" + encodeURIComponent(texto);

  document.getElementById("modalCodigo").textContent = codigo;
  document.getElementById("modalResumen").textContent = texto;
  document.getElementById("modalTelefono").textContent = formatearTelefono(whatsapp);
  document.getElementById("modalWhatsapp").href = urlWhatsapp;
  document.getElementById("modalMail").href = urlCorreo;
  document.getElementById("modalCorreo").textContent = "Correo de JACK: " + EMAIL_PEDIDOS;
  document.getElementById("confirmModal").hidden = false;

  const datos = new FormData();
  datos.append("subject", asunto);
  datos.append("mensaje", texto);
  datos.append("_replyto", correo);
  datos.append("_captcha", "false");

  fetch("https://formsubmit.co/ajax/" + EMAIL_PEDIDOS, { method: "POST", body: datos })
    .then(function (response) {
      if (!response.ok) throw new Error("No se pudo enviar");
      document.getElementById("modalCorreo").textContent = "Correo enviado a " + EMAIL_PEDIDOS + ". Si no llega, usá el botón Enviar correo.";
    })
    .catch(function () {
      document.getElementById("modalCorreo").textContent = "El correo automático no salió. Tocá Enviar correo o confirma por WhatsApp.";
    });

  window.open(urlWhatsapp, "_blank", "noopener");
  orderForm.reset();
  cart.length = 0;
  renderCart();
});

function cerrarModal() {
  document.getElementById("confirmModal").hidden = true;
}

document.querySelectorAll("[data-close]").forEach(function (element) {
  element.addEventListener("click", cerrarModal);
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") cerrarModal();
});

document.getElementById("newsletterForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const email = document.getElementById("newsletterEmail").value.trim();
  const error = document.getElementById("errorNewsletter");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error.textContent = "Escribí un correo válido.";
    return;
  }
  error.textContent = "";
  saveLead({ correo: email, interes: "Newsletter", fechaRegistro: new Date().toISOString() });
  showToast("¡Gracias! Ya estás en la lista de novedades JACK.");
  document.getElementById("newsletterForm").reset();
});

document.getElementById("year").textContent = String(new Date().getFullYear());
renderCart();
