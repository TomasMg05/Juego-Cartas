const STORAGE_KEY = 'cartas_v1';
const DATA_FILE = 'data.json';

const usernameDisplay = document.getElementById('usernameDisplay');
const logoutBtn = document.getElementById('logout');
const cardsContainer = document.getElementById('cardsContainer');
const tbody = document.querySelector('#inventoryTable tbody');
const addForm = document.getElementById('addForm');
const resetBtn = document.getElementById('resetBtn');

let cartas = [];

const jugador = JSON.parse(localStorage.getItem('jugador') || 'null');
if (jugador && jugador.nombre) {
  usernameDisplay.textContent = `Usuario: ${jugador.nombre}`;
} else {
  usernameDisplay.textContent = 'Invitado';
}

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('jugador');
  window.location.href = 'index.html';
});

async function cargarDatosIniciales() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      cartas = JSON.parse(raw);
      renderAll();
      return;
    } catch (e) {
      console.warn('localStorage corrupto, recargando desde json');
      localStorage.removeItem(STORAGE_KEY);
    }
  }
  try {
    const resp = await fetch(DATA_FILE, {cache: "no-store"});
    if (!resp.ok) throw new Error('no se pudo leer data.json');
    const data = await resp.json();
    cartas = data.map(item => ({
      numero: Number(item.numero),
      carta: String(item.carta),
      cantidad: Number(item.cantidad || 0)
    }));
    persist();
    renderAll();
  } catch (e) {
    console.error(e);
    cartas = [];
    persist();
    renderAll();
  }
}

function persist(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cartas));
}

function renderCards() {
  cardsContainer.innerHTML = '';
  for (const item of cartas) {
    const btn = document.createElement('button');
    btn.className = 'card-btn';
    btn.setAttribute('data-num', item.numero);
    btn.innerHTML = `
      <img src="img/${item.numero}.png" alt="${escapeHtml(item.carta)}" class="card-img">
      <div class="card-title">${escapeHtml(item.carta)}</div>
      <div class="card-num">#${item.numero}</div>
      <div class="card-count">${item.cantidad}</div>
    `;
    btn.addEventListener('click', () => {
      item.cantidad = Number(item.cantidad) + 1;
      persist();
      renderAll();
    });
    cardsContainer.appendChild(btn);
  }
}

function renderTable() {
  const sorted = [...cartas].sort((a,b) => b.cantidad - a.cantidad || a.numero - b.numero);
  tbody.innerHTML = '';
  for (const r of sorted) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.numero}</td><td>${escapeHtml(r.carta)}</td><td>${r.cantidad}</td>`;
    tbody.appendChild(tr);
  }
}

function renderAll(){
  renderCards();
  renderTable();
}

addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const numero = Number(form.numero.value);
  const carta = form.carta.value.trim();
  const cantidad = Number(form.cantidad.value);
  if (!numero || !carta) return alert('Completa los campos.');
  const exists = cartas.find(c => c.numero === numero);
  if (exists) {
    exists.carta = carta;
    exists.cantidad = exists.cantidad + cantidad;
  } else {
    cartas.push({ numero, carta, cantidad });
  }
  persist();
  form.reset();
  renderAll();
});

resetBtn.addEventListener('click', async () => {
  if (!confirm('Restablecer datos iniciales?')) return;
  localStorage.removeItem(STORAGE_KEY);
  await cargarDatosIniciales();
});

function escapeHtml(s){ return String(s).replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }

cargarDatosIniciales();
