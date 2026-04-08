/* =============================================
   SIMULADOR DE CRÉDITO MEJORAVIT
   ============================================= */

// --- Utilerías ---

function fmt(valor) {
  if (isNaN(valor) || valor === null) return "0.00";
  return valor.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getNum(id) {
  const val = parseFloat(document.getElementById(id).value);
  return isNaN(val) ? 0 : val;
}

// --- Cálculo de pago mensual (amortización francesa) ---
// PMT = PV * r / (1 - (1 + r)^-n)
// Si la tasa es 0, se divide el capital entre los meses

function calcularPMT(principal, tasaMensualPct, plazoMeses) {
  if (plazoMeses <= 0) return 0;
  const r = tasaMensualPct / 100;
  if (r === 0) return principal / plazoMeses;
  const factor = Math.pow(1 + r, plazoMeses);
  return (principal * r * factor) / (factor - 1);
}

// --- Recalcular todo ---

function calcular() {
  const material        = getNum("monto-material");
  const pctFacturacion  = getNum("pct-facturacion");
  const pctAsesoramiento= getNum("pct-asesoramiento");
  const pctHonorarios   = getNum("pct-honorarios");
  const originacion     = getNum("originacion");
  const plazo           = getNum("plazo");
  const tasaMensual     = getNum("tasa-mensual");

  // Deducciones
  const impFacturacion   = material * (pctFacturacion   / 100);
  const impAsesoramiento = material * (pctAsesoramiento / 100);
  const impHonorarios    = material * (pctHonorarios    / 100);

  // Monto neto entregado al derechohabiente
  const montoOtorgado =
    material - impFacturacion - impAsesoramiento - impHonorarios - originacion;

  // Pago mensual (sobre el monto otorgado con interés)
  const descuentoMensual = montoOtorgado > 0
    ? calcularPMT(montoOtorgado, tasaMensual, plazo)
    : 0;

  // Pago semanal aprox.
  const descuentoSemanal = descuentoMensual / 4;

  // Total a pagar = cuota × plazo
  const montoReal = descuentoMensual * plazo;

  // Mostrar resultados
  document.getElementById("imp-facturacion").textContent    = fmt(impFacturacion);
  document.getElementById("imp-asesoramiento").textContent  = fmt(impAsesoramiento);
  document.getElementById("imp-honorarios").textContent     = fmt(impHonorarios);
  document.getElementById("monto-otorgado").textContent     = fmt(montoOtorgado > 0 ? montoOtorgado : 0);
  document.getElementById("descuento-mensual").textContent  = fmt(descuentoMensual > 0 ? descuentoMensual : 0);
  document.getElementById("descuento-semanal").textContent  = fmt(descuentoSemanal > 0 ? descuentoSemanal : 0);
  document.getElementById("monto-real").textContent         = fmt(montoReal > 0 ? montoReal : 0);

  // Actualizar etiqueta del plazo
  document.getElementById("label-plazo").textContent = plazo;

  // Color negativo en monto otorgado
  const celdaOtorgado = document.getElementById("monto-otorgado");
  celdaOtorgado.style.color = montoOtorgado < 0 ? "#d00" : "";
}

// --- Limpiar formulario ---

function limpiarFormulario() {
  document.getElementById("nombre").value          = "";
  document.getElementById("nss").value             = "";
  document.getElementById("rfc").value             = "";
  document.getElementById("monto-material").value  = "";
  document.getElementById("pct-facturacion").value = "8";
  document.getElementById("pct-asesoramiento").value = "8";
  document.getElementById("pct-honorarios").value  = "5";
  document.getElementById("originacion").value     = "3300";
  document.getElementById("plazo").value           = "30";
  document.getElementById("tasa-mensual").value    = "2.70";
  calcular();
}

// --- Formato NSS: solo números ---
document.getElementById("nss").addEventListener("input", function () {
  this.value = this.value.replace(/\D/g, "").substring(0, 11);
});

// --- Formato RFC: mayúsculas ---
document.getElementById("rfc").addEventListener("input", function () {
  this.value = this.value.toUpperCase().substring(0, 13);
});

// --- Escuchar cambios en todos los campos numéricos ---
const camposNumericos = [
  "monto-material",
  "pct-facturacion",
  "pct-asesoramiento",
  "pct-honorarios",
  "originacion",
  "plazo",
  "tasa-mensual",
];

camposNumericos.forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("input", calcular);
  el.addEventListener("change", calcular);
});

// --- Cálculo inicial ---
calcular();
