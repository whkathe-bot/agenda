// ============= UTILIDADES =============
function saveData(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function loadData(key, def) {
  return JSON.parse(localStorage.getItem(key) || JSON.stringify(def));
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(dateStr) {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-ES', options);
}

// ============= VARIABLES GLOBALES =============
let currentStep = 1;
const totalSteps = 5;
const formCita = document.getElementById('formCita');
const servicios = {
  'Corte': 18000,
  'Barba': 5000,
  'Mikey': 4000,
  'Cejas': 4000
};

// ============= INICIALIZACIÓN =============
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  setMinDate();
  initEventListeners();
  initKenjorClick();
  loadConfig();
  loadBarberConfig();
  initCalendar();
}

function setMinDate() {
  const hoy = getTodayDate();
  const fechaInput = formCita.querySelector('input[name="fecha"]');
  if (fechaInput) fechaInput.min = hoy;
}

// ============= EVENT LISTENERS =============
function initEventListeners() {
  // Formulario submit
  formCita.addEventListener('submit', agregarCita);

  // Inputs para actualizar resumen
  formCita.querySelectorAll('input, select').forEach(input => {
    input.addEventListener('change', updateSummary);
  });

  // Admin
  document.getElementById('adminOpen').addEventListener('click', abrirLoginAdmin);
  document.getElementById('adminCancel').addEventListener('click', cerrarLoginAdmin);
  document.getElementById('adminLogin').addEventListener('click', loginAdmin);
  document.getElementById('closeAdmin').addEventListener('click', cerrarPanelAdmin);
  document.getElementById('logoutAdmin').addEventListener('click', logoutAdmin);

  // Mis citas
  document.getElementById('verMisCitasBtn').addEventListener('click', mostrarMisCitas);
  document.getElementById('searchBtn').addEventListener('click', buscarMisCitas);

  // Pestañas admin
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', cambiarAdminTab);
  });

  // Cambio de fecha/barbero para actualizar horas
  const fechaInput = formCita.querySelector('input[name="fecha"]');
  const barberoInputs = formCita.querySelectorAll('input[name="barbero"]');
  
  if (fechaInput) fechaInput.addEventListener('change', cargarHorasDisponibles);
  barberoInputs.forEach(input => {
    input.addEventListener('change', renderCalendar);
  });
  barberoInputs.forEach(input => input.addEventListener('change', cargarHorasDisponibles));
}

// ============= NAVEGACIÓN DE PASOS =============
function goStep(direction) {
  const newStep = currentStep + direction;

  if (newStep < 1 || newStep > totalSteps) return;

  if (direction === 1 && !validarPasoActual()) {
    return;
  }

  currentStep = newStep;
  mostrarPaso();
  actualizarBarra();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function mostrarPaso() {
  document.querySelectorAll('.step-section').forEach(section => {
    section.classList.remove('active');
    section.classList.add('hidden');
  });

  document.querySelector(`[data-step="${currentStep}"]`).classList.remove('hidden');
  document.querySelector(`[data-step="${currentStep}"]`).classList.add('active');

  const btnBack = document.getElementById('btnBack');
  const btnNext = document.getElementById('btnNext');
  const btnSubmit = document.getElementById('btnSubmit');

  if (currentStep === 1) {
    btnBack.classList.add('hidden');
  } else {
    btnBack.classList.remove('hidden');
  }

  if (currentStep === totalSteps) {
    btnNext.classList.add('hidden');
    btnSubmit.classList.remove('hidden');
  } else {
    btnNext.classList.remove('hidden');
    btnSubmit.classList.add('hidden');
  }
}

function actualizarBarra() {
  const percentage = (currentStep / totalSteps) * 100;
  document.getElementById('progressFill').style.width = percentage + '%';

  document.querySelectorAll('.progress-step').forEach((step, idx) => {
    if (idx + 1 <= currentStep) {
      step.classList.add('active');
    } else {
      step.classList.remove('active');
    }
  });
}

// ============= VALIDACIÓN =============
function validarPasoActual() {
  const paso = currentStep;

  switch (paso) {
    case 1:
      const servicio = formCita.querySelector('input[name="servicio"]:checked');
      if (!servicio) {
        alert('⚠️ Por favor, selecciona un servicio');
        return false;
      }
      return true;

    case 2:
      const barbero = formCita.querySelector('input[name="barbero"]:checked');
      if (!barbero) {
        alert('⚠️ Por favor, selecciona un barbero');
        return false;
      }
      return true;

    case 3:
      const fecha = formCita.querySelector('input[name="fecha"]').value;
      const hora = formCita.querySelector('select[name="hora"]').value;
      if (!fecha || !hora) {
        alert('⚠️ Por favor, selecciona fecha y hora');
        return false;
      }
      return true;

    case 4:
      const pago = formCita.querySelector('input[name="pago"]:checked');
      if (!pago) {
        alert('⚠️ Por favor, selecciona un método de pago');
        return false;
      }
      return true;

    case 5:
      const nombre = formCita.querySelector('input[name="nombre"]').value.trim();
      const telefono = formCita.querySelector('input[name="telefono"]').value.trim();
      if (!nombre || !telefono) {
        alert('⚠️ Por favor, completa nombre y teléfono');
        return false;
      }
      return true;

    default:
      return true;
  }
}

// ============= ACTUALIZAR RESUMEN =============
function updateSummary() {
  const servicio = formCita.querySelector('input[name="servicio"]:checked')?.value || '-';
  const barbero = formCita.querySelector('input[name="barbero"]:checked')?.value || '-';
  const fecha = formCita.querySelector('input[name="fecha"]').value || '-';
  const hora = formCita.querySelector('select[name="hora"]').value || '-';
  const pago = formCita.querySelector('input[name="pago"]:checked')?.value || '-';
  const costo = servicios[servicio] || 0;

  document.getElementById('summaryServicio').textContent = servicio;
  document.getElementById('summaryBarbero').textContent = barbero;
  document.getElementById('summaryFecha').textContent = fecha !== '-' ? formatDate(fecha) : '-';
  document.getElementById('summaryHora').textContent = hora;
  document.getElementById('summaryPago').textContent = pago;
  document.getElementById('summaryCosto').textContent = costo > 0 ? '$' + costo.toLocaleString() : '-';
}

// ============= CARGAR HORAS DISPONIBLES =============
function getDefaultHorarios() {
  return {
    JORDAN: {
      startTime: '09:00',
      endTime: '18:00',
      slotDuration: 30,
      enabledDays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    },
    KENLLY: {
      startTime: '09:00',
      endTime: '18:00',
      slotDuration: 30,
      enabledDays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    }
  };
}

function calcularHorasDisponibles(startTime, endTime, duration) {
  const horas = [];
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  let startTotalMin = startHour * 60 + startMin;
  const endTotalMin = endHour * 60 + endMin;

  while (startTotalMin < endTotalMin) {
    const h = Math.floor(startTotalMin / 60);
    const m = startTotalMin % 60;
    horas.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    startTotalMin += duration;
  }

  return horas;
}

function cargarHorasDisponibles() {
  const fecha = formCita.querySelector('input[name="fecha"]').value;
  const barbero = formCita.querySelector('input[name="barbero"]:checked')?.value;
  const horaSelect = formCita.querySelector('select[name="hora"]');

  if (!fecha || !barbero) {
    return;
  }

  const horarios = loadData('horarios', getDefaultHorarios());
  const configBarbero = horarios[barbero];
  const fechaObj = new Date(fecha + 'T00:00:00');
  const diaSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][fechaObj.getDay()];

  if (!configBarbero.enabledDays.includes(diaSemana)) {
    horaSelect.innerHTML = '<option value="">❌ Barbero no disponible este día</option>';
    return;
  }

  const horasDisponibles = calcularHorasDisponibles(
    configBarbero.startTime,
    configBarbero.endTime,
    configBarbero.slotDuration
  );

  const citas = loadData('citas', []);
  const citasDelDia = citas.filter(c => c.fecha === fecha && c.barbero === barbero);
  const horasReservadas = citasDelDia.map(c => c.hora);

  let options = '<option value="">-- Selecciona hora --</option>';
  horasDisponibles.forEach(hora => {
    const disponible = !horasReservadas.includes(hora);
    const icono = disponible ? '✅' : '❌';
    const disabled = disponible ? '' : 'disabled';
    options += `<option value="${hora}" ${disabled}>${icono} ${hora}</option>`;
  });

  horaSelect.innerHTML = options;
}

// ============= AGREGAR CITA =============
function agregarCita(e) {
  e.preventDefault();

  const cita = {
    id: Date.now(),
    servicio: formCita.querySelector('input[name="servicio"]:checked').value,
    barbero: formCita.querySelector('input[name="barbero"]:checked').value,
    fecha: formCita.querySelector('input[name="fecha"]').value,
    hora: formCita.querySelector('select[name="hora"]').value,
    pago: formCita.querySelector('input[name="pago"]:checked').value,
    nombre: formCita.querySelector('input[name="nombre"]').value,
    telefono: formCita.querySelector('input[name="telefono"]').value,
    pagado: false,
    createdAt: new Date().toISOString()
  };

  let citas = loadData('citas', []);
  citas.push(cita);
  saveData('citas', citas);

  alert('✅ ¡Cita registrada exitosamente!\nID: ' + cita.id + '\n\nTuTelefono: ' + cita.telefono);
  formCita.reset();
  currentStep = 1;
  mostrarPaso();
  actualizarBarra();
  updateSummary();
  document.querySelector('.toggle-miscitas').scrollIntoView({ behavior: 'smooth' });
}

// ============= TRIPLE CLIC EN KENJOR =============
let kenjorClicks = 0;
let kenjorTimer;

function initKenjorClick() {
  document.getElementById('kenjor').addEventListener('click', () => {
    kenjorClicks++;
    clearTimeout(kenjorTimer);

    if (kenjorClicks === 3) {
      abrirLoginAdmin();
      kenjorClicks = 0;
    }

    kenjorTimer = setTimeout(() => {
      kenjorClicks = 0;
    }, 1500);
  });
}

// ============= MIS CITAS =============
function mostrarMisCitas() {
  document.querySelector('.section-miscitas').classList.remove('hidden');
  document.querySelector('.section-miscitas').scrollIntoView({ behavior: 'smooth' });
}

function volver() {
  document.querySelector('.section-miscitas').classList.add('hidden');
}

function buscarMisCitas() {
  const telefono = document.getElementById('searchPhone').value.trim();

  if (!telefono) {
    alert('⚠️ Por favor, ingresa tu teléfono');
    return;
  }

  const citas = loadData('citas', []).filter(c => c.telefono === telefono);
  const container = document.getElementById('citasContainer');

  if (citas.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">❌ No hay citas registradas</p>';
    return;
  }

  container.innerHTML = citas.map(c => `
    <div class="cita-card">
      <div class="cita-card-header">
        📅 ${formatDate(c.fecha)} - ${c.hora}
      </div>
      <div class="cita-card-info">
        <p><strong>Servicio:</strong> ${c.servicio}</p>
        <p><strong>Barbero:</strong> ${c.barbero}</p>
        <p><strong>Pago:</strong> ${c.pago}</p>
        <p><strong>Estado:</strong> ${c.pagado ? '✅ Pagado' : '❌ Por pagar'}</p>
      </div>
      <div class="cita-card-actions">
        <button class="btn-edit" onclick="editarMiCita(${c.id})">✏️ Editar</button>
        <button class="btn-delete" onclick="cancelarMiCita(${c.id})">🗑️ Cancelar</button>
      </div>
    </div>
  `).join('');
}

function editarMiCita(id) {
  const nuevaFecha = prompt('Nueva fecha (YYYY-MM-DD):');
  const nuevaHora = prompt('Nueva hora (HH:MM):');

  if (nuevaFecha && nuevaHora) {
    let citas = loadData('citas', []);
    const idx = citas.findIndex(c => c.id === id);
    if (idx > -1) {
      citas[idx].fecha = nuevaFecha;
      citas[idx].hora = nuevaHora;
      saveData('citas', citas);
      alert('✅ Cita actualizada');
      buscarMisCitas();
    }
  }
}

function cancelarMiCita(id) {
  if (confirm('¿Estás seguro de cancelar esta cita?')) {
    let citas = loadData('citas', []);
    citas = citas.filter(c => c.id !== id);
    saveData('citas', citas);
    alert('❌ Cita cancelada');
    buscarMisCitas();
  }
}

// ============= ADMIN - LOGIN =============
function abrirLoginAdmin() {
  document.getElementById('adminModal').classList.remove('hidden');
  document.getElementById('adminPass').focus();
}

function cerrarLoginAdmin() {
  document.getElementById('adminModal').classList.add('hidden');
  document.getElementById('adminPass').value = '';
  document.getElementById('adminError').innerHTML = '';
}

function loginAdmin() {
  const password = document.getElementById('adminPass').value;
  const errorDiv = document.getElementById('adminError');

  if (password === 'KENJOR') {
    cerrarLoginAdmin();
    document.getElementById('adminPanel').classList.remove('hidden');
    loadDashboard();
  } else {
    errorDiv.innerHTML = '❌ Contraseña incorrecta';
    document.getElementById('adminPass').value = '';
  }
}

function cerrarPanelAdmin() {
  document.getElementById('adminPanel').classList.add('hidden');
}

function logoutAdmin() {
  if (confirm('¿Cerrar sesión?')) {
    cerrarPanelAdmin();
  }
}

// ============= ADMIN - CAMBIAR PESTAÑAS =============
function cambiarAdminTab(e) {
  const tabName = e.target.dataset.adminTab;

  document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.admin-section').forEach(sec => sec.classList.remove('active'));

  e.target.classList.add('active');
  document.getElementById(tabName).classList.add('active');

  if (tabName === 'dashboard') loadDashboard();
  if (tabName === 'citas') loadAdminCitas();
  if (tabName === 'clientes') loadAdminClientes();
  if (tabName === 'barberos') loadBarberConfig();
}

// ============= ADMIN - DASHBOARD =============
function loadDashboard() {
  const hoy = getTodayDate();
  const citas = loadData('citas', []);
  const citasHoy = citas.filter(c => c.fecha === hoy);

  document.getElementById('totalCitas').textContent = citasHoy.length;

  let ingresos = 0;
  citasHoy.forEach(c => ingresos += servicios[c.servicio] || 0);
  document.getElementById('totalIngresos').textContent = '$' + ingresos.toLocaleString();

  const clientesSet = new Set(citasHoy.map(c => c.telefono));
  document.getElementById('clientesHoy').textContent = clientesSet.size;

  const proximasCitas = citas
    .filter(c => new Date(`${c.fecha}T${c.hora}`) >= new Date())
    .sort((a, b) => new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`))
    .slice(0, 5);

  document.getElementById('proximasCitas').innerHTML = proximasCitas.length
    ? proximasCitas.map(c => `
        <div class="cita-card">
          <div class="cita-card-header">📅 ${formatDate(c.fecha)} - ${c.hora}</div>
          <div class="cita-card-info">
            <p><strong>${c.servicio}</strong> (${c.barbero})</p>
            <p>${c.nombre} - ${c.telefono}</p>
          </div>
        </div>
      `).join('')
    : '<p style="text-align: center; color: #999;">No hay citas próximas</p>';
}

// ============= ADMIN - BARBEROS =============
function loadBarberConfig() {
  const horarios = loadData('horarios', getDefaultHorarios());
  
  // JORDAN
  document.getElementById('jordan-start').value = horarios.JORDAN.startTime;
  document.getElementById('jordan-end').value = horarios.JORDAN.endTime;
  document.getElementById('jordan-slot-duration').value = horarios.JORDAN.slotDuration;
  
  document.querySelectorAll('#jordan-days input[type="checkbox"]').forEach(cb => {
    cb.checked = horarios.JORDAN.enabledDays.includes(cb.value);
  });

  // KENLLY
  document.getElementById('kenlly-start').value = horarios.KENLLY.startTime;
  document.getElementById('kenlly-end').value = horarios.KENLLY.endTime;
  document.getElementById('kenlly-slot-duration').value = horarios.KENLLY.slotDuration;
  
  document.querySelectorAll('#kenlly-days input[type="checkbox"]').forEach(cb => {
    cb.checked = horarios.KENLLY.enabledDays.includes(cb.value);
  });
}

function saveBarberHours(barber) {
  const startTime = document.getElementById(`${barber.toLowerCase()}-start`).value;
  const endTime = document.getElementById(`${barber.toLowerCase()}-end`).value;
  const slotDuration = parseInt(document.getElementById(`${barber.toLowerCase()}-slot-duration`).value);

  if (!startTime || !endTime || !slotDuration) {
    alert('⚠️ Por favor, completa todos los campos');
    return;
  }

  if (startTime >= endTime) {
    alert('⚠️ La hora de inicio debe ser menor a la hora de fin');
    return;
  }

  const enabledDays = [];
  document.querySelectorAll(`#${barber.toLowerCase()}-days input[type="checkbox"]:checked`).forEach(cb => {
    enabledDays.push(cb.value);
  });

  if (enabledDays.length === 0) {
    alert('⚠️ Selecciona al menos un día de atención');
    return;
  }

  let horarios = loadData('horarios', getDefaultHorarios());
  horarios[barber] = {
    startTime,
    endTime,
    slotDuration,
    enabledDays
  };

  saveData('horarios', horarios);
  alert(`✅ Horario de ${barber} actualizado`);
}

// ============= ADMIN - CITAS =============
function loadAdminCitas() {
  const citas = loadData('citas', [])
    .sort((a, b) => new Date(`${b.fecha}T${b.hora}`) - new Date(`${a.fecha}T${a.hora}`));

  document.getElementById('adminCitasList').innerHTML = citas.length
    ? citas.map(c => `
        <div class="cita-card">
          <div class="cita-card-header">
            📅 ${formatDate(c.fecha)} - ${c.hora} | ${c.servicio} (${c.barbero})
          </div>
          <div class="cita-card-info">
            <p><strong>Cliente:</strong> ${c.nombre}</p>
            <p><strong>Teléfono:</strong> ${c.telefono}</p>
            <p><strong>Pago:</strong> ${c.pago} | ${c.pagado ? '✅ Pagado' : '❌ Debe'}</p>
          </div>
          <div class="cita-card-actions">
            <button class="btn-edit" onclick="editarCitaAdmin(${c.id})">✏️ Editar</button>
            <button class="btn-delete" onclick="eliminarCitaAdmin(${c.id})">🗑️ Eliminar</button>
            <button class="btn-edit" onclick="togglePagoAdmin(${c.id})">${c.pagado ? '↩️ Pendiente' : '✅ Pagar'}</button>
          </div>
        </div>
      `).join('')
    : '<p style="text-align: center; color: #999;">Sin citas</p>';
}

function editarCitaAdmin(id) {
  const fecha = prompt('Nueva fecha (YYYY-MM-DD):');
  const hora = prompt('Nueva hora (HH:MM):');

  if (fecha && hora) {
    let citas = loadData('citas', []);
    const idx = citas.findIndex(c => c.id === id);
    if (idx > -1) {
      citas[idx].fecha = fecha;
      citas[idx].hora = hora;
      saveData('citas', citas);
      loadAdminCitas();
    }
  }
}

function eliminarCitaAdmin(id) {
  if (confirm('¿Eliminar esta cita?')) {
    let citas = loadData('citas', []);
    citas = citas.filter(c => c.id !== id);
    saveData('citas', citas);
    loadAdminCitas();
  }
}

function togglePagoAdmin(id) {
  let citas = loadData('citas', []);
  const idx = citas.findIndex(c => c.id === id);
  if (idx > -1) {
    citas[idx].pagado = !citas[idx].pagado;
    saveData('citas', citas);
    loadAdminCitas();
  }
}

// ============= ADMIN - CLIENTES =============
function loadAdminClientes() {
  const citas = loadData('citas', []);
  const clientesMap = new Map();

  citas.forEach(c => {
    if (!clientesMap.has(c.telefono)) {
      clientesMap.set(c.telefono, {
        nombre: c.nombre,
        telefono: c.telefono,
        citas: 0,
        gastado: 0,
        ultimaCita: ''
      });
    }
    const cliente = clientesMap.get(c.telefono);
    cliente.citas++;
    cliente.gastado += servicios[c.servicio] || 0;
    cliente.ultimaCita = c.fecha;
  });

  document.getElementById('adminClientesList').innerHTML = clientesMap.size
    ? Array.from(clientesMap.values()).map(cl => `
        <div class="cita-card">
          <div class="cita-card-header">👤 ${cl.nombre}</div>
          <div class="cita-card-info">
            <p><strong>Teléfono:</strong> ${cl.telefono}</p>
            <p><strong>Citas:</strong> ${cl.citas}</p>
            <p><strong>Gastado:</strong> $${cl.gastado.toLocaleString()}</p>
            <p><strong>Última cita:</strong> ${formatDate(cl.ultimaCita)}</p>
          </div>
        </div>
      `).join('')
    : '<p style="text-align: center; color: #999;">Sin clientes</p>';
}

// ============= CONFIG =============
function saveConfig() {
  const brandName = document.getElementById('brandName').value;
  const brandLogo = document.getElementById('brandLogo').value;
  const colorPrimary = document.getElementById('colorPrimary').value;
  const colorSecondary = document.getElementById('colorSecondary').value;
  const backgroundImage = document.getElementById('backgroundImage').value;

  document.documentElement.style.setProperty('--primary-red', colorPrimary);
  document.documentElement.style.setProperty('--primary-blue', colorSecondary);

  if (backgroundImage) {
    document.body.style.backgroundImage = `url(${backgroundImage})`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundAttachment = 'fixed';
  }

  saveData('config', { brandName, brandLogo, colorPrimary, colorSecondary, backgroundImage });
  alert('✅ Configuración guardada');
}

function loadConfig() {
  const config = loadData('config', null);
  if (config) {
    document.documentElement.style.setProperty('--primary-red', config.colorPrimary);
    document.documentElement.style.setProperty('--primary-blue', config.colorSecondary);
    document.getElementById('brandName').value = config.brandName;
    document.getElementById('brandLogo').value = config.brandLogo || '';
    document.getElementById('colorPrimary').value = config.colorPrimary;
    document.getElementById('colorSecondary').value = config.colorSecondary;
    document.getElementById('backgroundImage').value = config.backgroundImage || '';
    
    if (config.backgroundImage) {
      document.body.style.backgroundImage = `url(${config.backgroundImage})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundAttachment = 'fixed';
    }
  }
}

// ============= CALENDARIO =============
function getDefaultHorarios() {
  const dayNames = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  const defaultWeek = {};
  dayNames.forEach(d => {
    defaultWeek[d] = { enabled: d !== 'Domingo', startTime:'09:00', endTime:'18:00' };
  });
  return {
    JORDAN: { slotDuration:30, schedule: JSON.parse(JSON.stringify(defaultWeek)) },
    KENLLY: { slotDuration:30, schedule: JSON.parse(JSON.stringify(defaultWeek)) }
  };
}

function initCalendar() {
  renderCalendar();
}

function renderCalendar() {
  const barber = formCita.querySelector('input[name="barbero"]:checked')?.value;
  const calendarGrid = document.getElementById('calendarGrid');
  if (!calendarGrid) return;
  
  if (!barber) {
    calendarGrid.innerHTML = '<p>Selecciona un barbero para ver días habilitados.</p>';
    return;
  }

  const horarios = loadData('horarios', getDefaultHorarios());
  const schedule = horarios[barber]?.schedule || {};
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDay = firstDay.getDay();

  let html = '<div class="calendar-header-row">';
  const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  daysOfWeek.forEach(day => html += '<div class="calendar-day header">' + day + '</div>');
  html += '</div><div class="calendar-body">';

  for (let i = 0; i < startDay; i++) {
    html += '<div class="calendar-day empty"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentYear, currentMonth, day);
    const dayName = date.toLocaleDateString('es-ES', { weekday: 'long' });
    const isEnabled = schedule[dayName]?.enabled && date >= today;
    const isToday = date.toDateString() === today.toDateString();
    let className = isEnabled ? 'enabled' : 'disabled';
    if (isToday) className += ' today';
    html += '<div class="calendar-day ' + className + '" data-date="' + date.toISOString().split('T')[0] + '">' + day + '</div>';
  }

  html += '</div>';
  calendarGrid.innerHTML = html;

  document.querySelectorAll('.calendar-day.enabled').forEach(day => {
    day.addEventListener('click', () => {
      document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
      day.classList.add('selected');
      const selectedDate = day.getAttribute('data-date');
      formCita.querySelector('input[name="fecha"]').value = selectedDate;
      updateSummary();
      cargarHorasDisponibles();
    });
  });
}

function cargarHorasDisponibles() {
  const barber = formCita.querySelector('input[name="barbero"]:checked')?.value;
  const fecha = formCita.querySelector('input[name="fecha"]').value;
  const select = formCita.querySelector('select[name="hora"]');
  if (!select) return;
  
  if (!barber || !fecha) {
    select.innerHTML = '<option value="">-- Selecciona hora --</option>';
    return;
  }

  const horarios = loadData('horarios', getDefaultHorarios());
  const schedule = horarios[barber];
  if (!schedule) return;

  const dayName = new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long' });
  const daySchedule = schedule.schedule[dayName];
  if (!daySchedule || !daySchedule.enabled) {
    select.innerHTML = '<option value="">No hay horarios disponibles</option>';
    return;
  }

  const start = daySchedule.startTime;
  const end = daySchedule.endTime;
  const duration = schedule.slotDuration;
  const times = [];
  let current = new Date('1970-01-01T' + start + ':00');
  const endTime = new Date('1970-01-01T' + end + ':00');

  while (current < endTime) {
    times.push(current.toTimeString().slice(0,5));
    current.setMinutes(current.getMinutes() + duration);
  }

  select.innerHTML = '<option value="">-- Selecciona hora --</option>';
  times.forEach(time => {
    select.innerHTML += '<option value="' + time + '">' + time + '</option>';
  });
}