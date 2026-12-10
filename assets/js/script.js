/* ========== UTILIDADES ========== */
function mostrarToast(msg) {
  const t = document.getElementById('toast');
  const m = document.getElementById('toastMessage');
  if (!t || !m) return;
  m.textContent = msg;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

function badge(texto) {
  const cls = {
    'Pendiente': 'badge-pendiente',
    'En proceso': 'badge-proceso',
    'Atendido': 'badge-atendido',
    'Baja': 'badge-baja',
    'Media': 'badge-media',
    'Alta': 'badge-alta',
    'Crítica': 'badge-critica'
  }[texto] || 'badge-baja';
  return `<span class="badge ${cls}">${texto}</span>`;
}

function escapar(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ========== TABS ========== */
function initTabs() {
  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.tab-panel');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.toggle('active', t === tab));
      panels.forEach(p => p.classList.toggle('active', p.id === `tab-${target}`));

      // Re-render gráficas al mostrar pestaña
      if (target === 'estadisticas' && window._reportesCache) {
        renderGraficas(window._reportesCache);
        renderMensual(window._reportesCache);
      }
    });
  });
}

/* ========== DASHBOARD ========== */
async function cargarReportes() {
  try {
    const r = await fetch('api/obtener_reportes.php');
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);

    const data = j.data;
    window._reportesCache = data;

    actualizarKPIs(data);
    renderTablas(data);
    renderGraficas(data);
    renderMensual(data);
  } catch (e) {
    console.error(e);
    mostrarToast('Error al cargar reportes');
  }
}

function actualizarKPIs(data) {
  const el = (id) => document.getElementById(id);
  if (!el('kpiTotal')) return;

  el('kpiTotal').textContent      = data.length;
  el('kpiAtendidos').textContent  = data.filter(x => x.estado === 'Atendido').length;
  el('kpiPendientes').textContent = data.filter(x => x.estado !== 'Atendido').length;
  el('kpiCriticos').textContent   = data.filter(x => x.prioridad === 'Crítica' && x.estado !== 'Atendido').length;
}

function celdaDescripcion(desc) {
  const txt = escapar(desc || 'Sin descripción');
  return `<td class="desc-cell clamped" onclick="this.classList.toggle('clamped');this.classList.toggle('expanded')" title="Click para expandir">${txt}</td>`;
}

function renderTablas(data) {
  const pendientes = data.filter(x => x.estado !== 'Atendido');
  const atendidos  = data.filter(x => x.estado === 'Atendido');

  const tbody = document.getElementById('reportsTable');
  document.getElementById('tableCount').textContent = `${pendientes.length} reportes`;

  if (pendientes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#888;padding:24px;">No hay reportes pendientes 🎉</td></tr>';
  } else {
    tbody.innerHTML = pendientes.map(r => `
      <tr>
        <td><strong>#${r.id}</strong></td>
        <td>${escapar(r.categoria)}</td>
        <td>${escapar(r.ubicacion)}</td>
        <td>${r.fecha}</td>
        ${celdaDescripcion(r.descripcion)}
        <td>${badge(r.prioridad)}</td>
        <td>${badge(r.estado)}</td>
        <td>
          <div class="actions-cell">
            ${r.estado === 'Pendiente'
              ? `<button class="btn-sm btn-proceso" onclick="cambiarEstado(${r.id},'En proceso')">
                   <i class="fa-solid fa-play"></i> Procesar
                 </button>`
              : ''}
            <button class="btn-sm btn-atender" onclick="cambiarEstado(${r.id},'Atendido')">
              <i class="fa-solid fa-check"></i> Atender
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  const tbodyA = document.getElementById('attendedTable');
  document.getElementById('attendedCount').textContent = `${atendidos.length} reportes`;

  if (atendidos.length === 0) {
    tbodyA.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#888;padding:24px;">Aún no hay reportes atendidos</td></tr>';
  } else {
    tbodyA.innerHTML = atendidos.map(r => `
      <tr>
        <td><strong>#${r.id}</strong></td>
        <td>${escapar(r.categoria)}</td>
        <td>${escapar(r.ubicacion)}</td>
        <td>${r.fecha}</td>
        ${celdaDescripcion(r.descripcion)}
        <td>${badge(r.prioridad)}</td>
        <td>${badge(r.estado)}</td>
      </tr>
    `).join('');
  }
}

async function cambiarEstado(id, estado) {
  try {
    const r = await fetch('api/actualizar_estado.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, estado })
    });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);

    mostrarToast(`Reporte #${id} → ${estado}`);
    cargarReportes();
  } catch (e) {
    console.error(e);
    mostrarToast('No se pudo actualizar: ' + e.message);
  }
}

/* ========== GRÁFICAS ========== */
let chartCategoria, chartEstado, chartMensual;

function renderGraficas(data) {
  const cats = {};
  const ests = {};
  data.forEach(r => {
    cats[r.categoria] = (cats[r.categoria] || 0) + 1;
    ests[r.estado]    = (ests[r.estado]    || 0) + 1;
  });

  const catCtx = document.getElementById('categoryChart');
  const estCtx = document.getElementById('statusChart');
  if (!catCtx || !estCtx) return;

  if (chartCategoria) chartCategoria.destroy();
  if (chartEstado) chartEstado.destroy();

  chartCategoria = new Chart(catCtx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(cats),
      datasets: [{
        data: Object.values(cats),
        backgroundColor: ['#2E7D32','#1565C0','#F9A825','#C62828','#6A1B9A','#00838F'],
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } }
    }
  });

  chartEstado = new Chart(estCtx, {
    type: 'bar',
    data: {
      labels: Object.keys(ests),
      datasets: [{
        label: 'Reportes',
        data: Object.values(ests),
        backgroundColor: ['#F9A825','#1565C0','#2E7D32'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });
}

function renderMensual(data) {
  const ctx = document.getElementById('monthlyChart');
  if (!ctx) return;

  const hoy = new Date();
  const meses = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    meses.push({
      key: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,
      label: d.toLocaleDateString('es-MX', { month: 'short', year: 'numeric' }),
      count: 0
    });
  }

  data.forEach(r => {
    if (!r.fecha) return;
    const key = r.fecha.substring(0, 7);
    const mes = meses.find(m => m.key === key);
    if (mes) mes.count++;
  });

  const total = meses.reduce((a, m) => a + m.count, 0);
  const totalEl = document.getElementById('monthlyTotal');
  if (totalEl) totalEl.textContent = `Total: ${total} reportes`;

  if (chartMensual) chartMensual.destroy();

  chartMensual = new Chart(ctx, {
    type: 'line',
    data: {
      labels: meses.map(m => m.label),
      datasets: [{
        label: 'Reportes',
        data: meses.map(m => m.count),
        borderColor: '#2E7D32',
        backgroundColor: 'rgba(76,175,80,.15)',
        fill: true,
        tension: .35,
        pointRadius: 6,
        pointBackgroundColor: '#2E7D32',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#E8EEEB' } },
        x: { grid: { display: false } }
      }
    }
  });
}

/* ========== ÁREAS / PROGRAMA 0 PLÁSTICOS ========== */
async function cargarAreas() {
  try {
    const r = await fetch('api/obtener_areas.php');
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);
    renderAreas(j.data);
  } catch (e) {
    console.error(e);
    mostrarToast('Error al cargar áreas');
  }
}

function renderAreas(areas) {
  const grupos = { Cumplimiento: [], Preventivo: [], Incumplimiento: [] };
  areas.forEach(a => grupos[a.estado]?.push(a));

  // Resumen
  document.getElementById('sumCumplimiento').textContent   = grupos.Cumplimiento.length;
  document.getElementById('sumPreventivo').textContent     = grupos.Preventivo.length;
  document.getElementById('sumIncumplimiento').textContent = grupos.Incumplimiento.length;

  // Contadores de columna
  document.getElementById('countCumplimiento').textContent   = grupos.Cumplimiento.length;
  document.getElementById('countPreventivo').textContent     = grupos.Preventivo.length;
  document.getElementById('countIncumplimiento').textContent = grupos.Incumplimiento.length;

  // Llenar listas
  Object.entries(grupos).forEach(([estado, lista]) => {
    const cont = document.getElementById(`list${estado}`);
    if (!cont) return;

    if (lista.length === 0) {
      cont.innerHTML = `<div class="area-empty">Sin áreas en este estado</div>`;
      return;
    }

    cont.innerHTML = lista.map(a => `
      <div class="area-item">
        <span class="area-item-name">${escapar(a.nombre)}</span>
        <div class="area-actions">
          <button class="area-btn" data-estado="Cumplimiento"
                  title="Marcar como Cumplimiento"
                  onclick="cambiarEstadoArea(${a.id}, 'Cumplimiento')">
            <i class="fa-solid fa-check"></i>
          </button>
          <button class="area-btn" data-estado="Preventivo"
                  title="Marcar como Preventivo"
                  onclick="cambiarEstadoArea(${a.id}, 'Preventivo')">
            <i class="fa-solid fa-triangle-exclamation"></i>
          </button>
          <button class="area-btn" data-estado="Incumplimiento"
                  title="Marcar como Incumplimiento"
                  onclick="cambiarEstadoArea(${a.id}, 'Incumplimiento')">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>
    `).join('');
  });
}

async function cambiarEstadoArea(id, estado) {
  try {
    const r = await fetch('api/actualizar_area.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, estado })
    });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);

    mostrarToast(`Área → ${estado}`);
    cargarAreas();
  } catch (e) {
    console.error(e);
    mostrarToast('No se pudo actualizar: ' + e.message);
  }
}

/* ========== FORMULARIO (USUARIO) ========== */
function initFormulario() {
  const form = document.getElementById('reportForm');
  if (!form) return;

  const formCard    = document.getElementById('formCard');
  const successCard = document.getElementById('successCard');
  const folioEl     = document.getElementById('successFolio');
  const btnNuevo    = document.getElementById('btnNuevoReporte');

  const f = form.querySelector('input[name="fecha"]');
  if (f && !f.value) f.valueAsDate = new Date();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const r = await fetch('api/guardar_reporte.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Error al guardar');

      if (folioEl) folioEl.textContent = `#${j.id}`;
      formCard.hidden = true;
      successCard.hidden = false;
      successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

      mostrarToast(`Reporte #${j.id} enviado correctamente`);
      form.reset();
      if (f) f.valueAsDate = new Date();
    } catch (err) {
      console.error(err);
      mostrarToast('No se pudo guardar: ' + err.message);
    }
  });

  if (btnNuevo) {
    btnNuevo.addEventListener('click', () => {
      successCard.hidden = true;
      formCard.hidden = false;
      formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

/* ========== INIT ========== */
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  if (document.getElementById('reportsTable')) {
    cargarReportes();
    cargarAreas();
  }
  initFormulario();
});