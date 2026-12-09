// 1. NAVEGACIÓN ENTRE LAS 6 TARJETAS
const cards = document.querySelectorAll('.card-tool');
const panels = {
  ohm: document.getElementById('panel-ohm'),
  resistor: document.getElementById('panel-resistor'),
  trafo: document.getElementById('panel-trafo'),
  awg: document.getElementById('panel-awg'),
  consumo: document.getElementById('panel-consumo'),
  sim: document.getElementById('panel-sim')
};

cards.forEach((card) => {
  card.addEventListener('click', () => {
    const key = card.dataset.tool;
    cards.forEach((c) => c.classList.remove('active'));
    card.classList.add('active');

    Object.values(panels).forEach((p) => p.classList.remove('active'));
    if (panels[key]) {
      panels[key].classList.add('active');
      panels[key].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
});

// 2. LEY DE OHM
document.getElementById('btn-calc-ohm').addEventListener('click', () => {
  const V = parseFloat(document.getElementById('ohm-v').value);
  const I = parseFloat(document.getElementById('ohm-i').value);
  const R = parseFloat(document.getElementById('ohm-r').value);
  const P = parseFloat(document.getElementById('ohm-p').value);
  const out = document.getElementById('res-ohm');

  let v = V, i = I, r = R, p = P;

  if (!Number.isNaN(V) && !Number.isNaN(I)) {
    r = V / I;
    p = V * I;
  } else if (!Number.isNaN(V) && !Number.isNaN(R)) {
    i = V / R;
    p = (V * V) / R;
  } else if (!Number.isNaN(I) && !Number.isNaN(R)) {
    v = I * R;
    p = I * I * R;
  } else if (!Number.isNaN(P) && !Number.isNaN(V)) {
    i = P / V;
    r = (V * V) / P;
  } else if (!Number.isNaN(P) && !Number.isNaN(I)) {
    v = P / I;
    r = P / (I * I);
  } else if (!Number.isNaN(P) && !Number.isNaN(R)) {
    v = Math.sqrt(P * R);
    i = Math.sqrt(P / R);
  } else {
    out.textContent = 'Ingresa al menos dos valores numéricos.';
    return;
  }

  out.textContent = `V = ${v.toFixed(3)} V | I = ${i.toFixed(4)} A | R = ${r.toFixed(3)} Ω | P = ${p.toFixed(3)} W`;
});

// 3. COLOR Y TAMAÑO DE RESISTENCIA
const coloresDigito = [
  ['Negro', 0], ['Marrón', 1], ['Rojo', 2], ['Naranja', 3], ['Amarillo', 4],
  ['Verde', 5], ['Azul', 6], ['Violeta', 7], ['Gris', 8], ['Blanco', 9]
];

const multiplicadores = [
  ['Negro (x1)', 1], ['Marrón (x10)', 10], ['Rojo (x100)', 100],
  ['Naranja (x1k)', 1e3], ['Amarillo (x10k)', 1e4], ['Verde (x100k)', 1e5],
  ['Azul (x1M)', 1e6], ['Dorado (x0.1)', 0.1], ['Plateado (x0.01)', 0.01]
];

const b1 = document.getElementById('band1');
const b2 = document.getElementById('band2');
const bMult = document.getElementById('bandMult');
const resSize = document.getElementById('resSize');
const resColor = document.getElementById('res-color');

coloresDigito.forEach(([nombre, val], idx) => {
  b1.add(new Option(`${nombre} (${val})`, val, idx === 1, idx === 1));
  b2.add(new Option(`${nombre} (${val})`, val, idx === 0, idx === 0));
});

multiplicadores.forEach(([nombre, mult], idx) => {
  bMult.add(new Option(nombre, mult, idx === 2, idx === 2));
});

function formatOhms(ohms) {
  if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(2)} kΩ`;
  return `${Number(ohms.toFixed(2))} Ω`;
}

function actualizarResistencia() {
  const d1 = parseFloat(b1.value);
  const d2 = parseFloat(b2.value);
  const mult = parseFloat(bMult.value);
  const ohms = (d1 * 10 + d2) * mult;
  resColor.textContent = `Valor: ${formatOhms(ohms)} (${ohms} Ω) — Tamaño/Potencia: ${resSize.value}`;
}

[b1, b2, bMult, resSize].forEach((el) => el.addEventListener('change', actualizarResistencia));
actualizarResistencia();

// 4. VUELTAS EN TRANSFORMADOR
document.getElementById('btn-calc-trafo').addEventListener('click', () => {
  const v1 = parseFloat(document.getElementById('trafo-v1').value);
  const v2 = parseFloat(document.getElementById('trafo-v2').value);
  const f = parseFloat(document.getElementById('trafo-freq').value);
  const ac = parseFloat(document.getElementById('trafo-area').value);
  const bmax = parseFloat(document.getElementById('trafo-flux').value);
  const out = document.getElementById('res-trafo');

  if ([v1, v2, f, ac, bmax].some((n) => Number.isNaN(n) || n <= 0)) {
    out.textContent = 'Verifica que todos los valores sean mayores que cero.';
    return;
  }

  const espirasPorVoltio = 1e8 / (4.44 * f * bmax * ac);
  const n1 = Math.round(v1 * espirasPorVoltio);
  const n2 = Math.round(v2 * espirasPorVoltio);

  out.textContent = `Espiras/V: ${espirasPorVoltio.toFixed(2)} | Primario (N1): ~${n1} vueltas | Secundario (N2): ~${n2} vueltas`;
});

// 5. TABLA AWG A MM²
const datosAWG = [
  ['4/0 (0000)', 11.684, 107.2],
  ['2/0 (00)', 9.266, 67.4],
  ['1/0 (0)', 8.252, 53.5],
  ['2', 6.543, 33.6],
  ['4', 5.189, 21.2],
  ['6', 4.115, 13.3],
  ['8', 3.264, 8.37],
  ['10', 2.588, 5.26],
  ['12', 2.053, 3.31],
  ['14', 1.628, 2.08],
  ['16', 1.291, 1.31],
  ['18', 1.024, 0.823],
  ['20', 0.812, 0.519],
  ['22', 0.644, 0.326],
  ['24', 0.511, 0.205],
  ['26', 0.405, 0.129],
  ['28', 0.321, 0.081],
  ['30', 0.255, 0.051]
];

const tbody = document.getElementById('awg-tbody');
const filterInput = document.getElementById('awg-filter');

function renderAWG(filtro = '') {
  const q = filtro.trim().toLowerCase();
  const filas = datosAWG.filter(([awg]) => awg.toLowerCase().includes(q));
  tbody.innerHTML = filas
    .map(([awg, mm, mm2]) => `<tr><td>AWG ${awg}</td><td>${mm} mm</td><td>${mm2} mm²</td></tr>`)
    .join('');
}

filterInput.addEventListener('input', (e) => renderAWG(e.target.value));
renderAWG();

// 6. CONSUMO ENERGÉTICO
document.getElementById('btn-calc-consumo').addEventListener('click', () => {
  const w = parseFloat(document.getElementById('cons-w').value);
  const h = parseFloat(document.getElementById('cons-h').value);
  const tarifa = parseFloat(document.getElementById('cons-tarifa').value);
  const out = document.getElementById('res-consumo');

  if ([w, h, tarifa].some((n) => Number.isNaN(n) || n < 0)) {
    out.textContent = 'Ingresa valores válidos.';
    return;
  }

  const kwhDia = (w * h) / 1000;
  const kwhMes = kwhDia * 30;
  const costoDia = kwhDia * tarifa;
  const costoMes = kwhMes * tarifa;

  out.textContent = `Diario: ${kwhDia.toFixed(3)} kWh ($${costoDia.toFixed(2)}) | Mensual (30d): ${kwhMes.toFixed(2)} kWh ($${costoMes.toFixed(2)})`;
});

// SIMULADOR EMBED
document.getElementById('btn-load-sim').addEventListener('click', () => {
  const url = document.getElementById('sim-url').value.trim();
  if (url) {
    document.getElementById('sim-iframe').src = url;
  }
});