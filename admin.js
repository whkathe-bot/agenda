// ================== VARIABLES GLOBALES ==================
let barberSchedules = {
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

let branding = {
    brandName: 'THE BROTHERS BARBERS KENJOR',
    brandSubtitle: 'Panel de Administración',
    colorPrimary: '#1a1a1a',
    colorSecondary: '#FF6600',
    colorBackground: '#F5F5F5'
};

// ================== INICIALIZACIÓN ==================
document.addEventListener('DOMContentLoaded', () => {
    initAdmin();
});

function initAdmin() {
    loadData();
    initEventListeners();
    updateDashboard();
    displayCurrentDate();
}

// ================== EVENT LISTENERS ==================
function initEventListeners() {
    // Navegación lateral
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (!btn.classList.contains('logout')) {
            btn.addEventListener('click', navigateSection);
        }
    });

    // Botón de salida
    document.getElementById('logoutBtn').addEventListener('click', () => {
        if (confirm('¿Deseas salir de la sesión?')) {
            window.location.href = 'index.html';
        }
    });

    // Filtros
    document.addEventListener('click', (e) => {
        if (e.target.matches('.nav-btn[data-section]')) {
            navigateSection(e);
        }
    });
}

// ================== NAVEGACIÓN ==================
function navigateSection(e) {
    const section = e.target.getAttribute('data-section');

    if (!section) return;

    // Desactivar botones anteriores
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');

    // Ocultar secciones anteriores
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.add('hidden');
    });

    // Mostrar nueva sección
    document.getElementById(section).classList.remove('hidden');

    // Actualizar título
    const titles = {
        dashboard: 'Dashboard',
        barbers: 'Gestión de Barberos',
        appointments: 'Gestión de Citas',
        clients: 'Base de Datos de Clientes',
        settings: 'Configuración'
    };
    document.getElementById('adminTitle').textContent = titles[section] || section;

    // Cargar datos de la sección
    if (section === 'appointments') {
        displayAppointments();
    } else if (section === 'clients') {
        displayClients();
    } else if (section === 'settings') {
        loadSettings();
    }
}

// ================== DASHBOARD ==================
function updateDashboard() {
    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    let today = new Date().toISOString().split('T')[0];
    let todayAppointments = appointments.filter(apt => apt.date === today);

    // Estadísticas
    document.getElementById('totalAppointments').textContent = appointments.length;
    document.getElementById('todayAppointments').textContent = todayAppointments.length;

    let clients = [...new Set(appointments.map(apt => apt.phone))].length;
    document.getElementById('totalClients').textContent = clients;

    let revenue = todayAppointments.reduce((sum, apt) => sum + parseInt(apt.price), 0);
    document.getElementById('totalRevenue').textContent = '$' + revenue.toLocaleString();

    // Próximas citas
    displayUpcomingAppointments();
}

function displayUpcomingAppointments() {
    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    let upcoming = appointments
        .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
        .slice(0, 5);

    const container = document.getElementById('upcomingAppointments');
    container.innerHTML = '';

    upcoming.forEach(apt => {
        const item = document.createElement('div');
        item.className = 'appointment-item';
        item.innerHTML = `
            <h4>${apt.name}</h4>
            <p><strong>Fecha:</strong> ${apt.date} - ${apt.time}</p>
            <p><strong>Barbero:</strong> ${apt.barber}</p>
            <p><strong>Servicio:</strong> ${apt.service}</p>
            <p><strong>Teléfono:</strong> ${apt.phone}</p>
        `;
        container.appendChild(item);
    });

    if (upcoming.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No hay citas próximas</p>';
    }
}

// ================== GESTIÓN DE BARBEROS ==================
function saveBarberSchedule(barber) {
    const form = document.querySelector(`.barber-card-admin:has([data-barber="${barber}"] input)`);
    
    if (!form) {
        const barberCard = Array.from(document.querySelectorAll('.barber-card-admin'))
            .find(card => card.textContent.includes(barber));

        if (!barberCard) return;

        const startTime = barberCard.querySelector('.barber-start-time').value;
        const endTime = barberCard.querySelector('.barber-end-time').value;
        const slotDuration = barberCard.querySelector('.barber-slot-duration').value;
        const enabledDays = Array.from(barberCard.querySelectorAll('.days-checkbox input[type="checkbox"]:checked'))
            .map(cb => cb.value);

        if (!startTime || !endTime) {
            alert('Por favor, completa todos los horarios');
            return;
        }

        barberSchedules[barber] = {
            startTime,
            endTime,
            slotDuration: parseInt(slotDuration),
            enabledDays
        };
    } else {
        const startTime = form.querySelector('.barber-start-time').value;
        const endTime = form.querySelector('.barber-end-time').value;
        const slotDuration = form.querySelector('.barber-slot-duration').value;
        const enabledDays = Array.from(form.querySelectorAll('.days-checkbox input[type="checkbox"]:checked'))
            .map(cb => cb.value);

        if (!startTime || !endTime) {
            alert('Por favor, completa todos los horarios');
            return;
        }

        barberSchedules[barber] = {
            startTime,
            endTime,
            slotDuration: parseInt(slotDuration),
            enabledDays
        };
    }

    saveData();
    alert('Horario guardado exitosamente');
}

// ================== GESTIÓN DE CITAS ==================
function displayAppointments() {
    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

    const container = document.getElementById('appointmentsList');
    container.innerHTML = '';

    appointments.forEach(apt => {
        const item = document.createElement('div');
        item.className = 'appointment-item';
        item.innerHTML = `
            <h4>ID: ${apt.id}</h4>
            <p><strong>Cliente:</strong> ${apt.name}</p>
            <p><strong>Teléfono:</strong> ${apt.phone}</p>
            <p><strong>Fecha:</strong> ${apt.date}</p>
            <p><strong>Hora:</strong> ${apt.time}</p>
            <p><strong>Barbero:</strong> ${apt.barber}</p>
            <p><strong>Servicio:</strong> ${apt.service}</p>
            <p><strong>Costo:</strong> $${apt.price}</p>
            <p><strong>Método de Pago:</strong> ${apt.payment}</p>
            <div class="cita-actions">
                <button class="btn-edit" onclick="editAppointmentAdmin('${apt.id}')">Editar</button>
                <button class="btn-cancel" onclick="cancelAppointmentAdmin('${apt.id}')">Cancelar</button>
            </div>
        `;
        container.appendChild(item);
    });

    if (appointments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No hay citas registradas</p>';
    }
}

function editAppointmentAdmin(id) {
    const newDate = prompt('Nueva fecha (YYYY-MM-DD):');
    const newTime = prompt('Nueva hora (HH:MM):');

    if (newDate && newTime) {
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        appointments = appointments.map(apt => {
            if (apt.id === id) {
                apt.date = newDate;
                apt.time = newTime;
            }
            return apt;
        });
        localStorage.setItem('appointments', JSON.stringify(appointments));
        alert('Cita actualizada');
        displayAppointments();
    }
}

function cancelAppointmentAdmin(id) {
    if (confirm('¿Cancelar esta cita?')) {
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        appointments = appointments.filter(apt => apt.id !== id);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        alert('Cita cancelada');
        displayAppointments();
        updateDashboard();
    }
}

function filterAppointments() {
    const date = document.getElementById('filterDate').value;
    const barber = document.getElementById('filterBarber').value;

    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

    if (date) {
        appointments = appointments.filter(apt => apt.date === date);
    }

    if (barber) {
        appointments = appointments.filter(apt => apt.barber === barber);
    }

    const container = document.getElementById('appointmentsList');
    container.innerHTML = '';

    appointments.forEach(apt => {
        const item = document.createElement('div');
        item.className = 'appointment-item';
        item.innerHTML = `
            <h4>ID: ${apt.id}</h4>
            <p><strong>Cliente:</strong> ${apt.name}</p>
            <p><strong>Teléfono:</strong> ${apt.phone}</p>
            <p><strong>Fecha:</strong> ${apt.date}</p>
            <p><strong>Hora:</strong> ${apt.time}</p>
            <p><strong>Barbero:</strong> ${apt.barber}</p>
            <p><strong>Servicio:</strong> ${apt.service}</p>
            <p><strong>Costo:</strong> $${apt.price}</p>
            <p><strong>Método de Pago:</strong> ${apt.payment}</p>
            <div class="cita-actions">
                <button class="btn-edit" onclick="editAppointmentAdmin('${apt.id}')">Editar</button>
                <button class="btn-cancel" onclick="cancelAppointmentAdmin('${apt.id}')">Cancelar</button>
            </div>
        `;
        container.appendChild(item);
    });

    if (appointments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No hay citas con esos criterios</p>';
    }
}

// ================== BASE DE DATOS DE CLIENTES ==================
function displayClients() {
    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

    const clientsMap = new Map();
    appointments.forEach(apt => {
        if (!clientsMap.has(apt.phone)) {
            clientsMap.set(apt.phone, {
                name: apt.name,
                phone: apt.phone,
                totalAppointments: 0,
                totalSpent: 0,
                lastAppointment: ''
            });
        }
        const client = clientsMap.get(apt.phone);
        client.totalAppointments++;
        client.totalSpent += parseInt(apt.price);
        if (!client.lastAppointment || apt.date > client.lastAppointment) {
            client.lastAppointment = apt.date;
        }
    });

    const container = document.getElementById('clientsList');
    container.innerHTML = '';

    clientsMap.forEach(client => {
        const item = document.createElement('div');
        item.className = 'client-item';
        item.innerHTML = `
            <h4>${client.name}</h4>
            <p><strong>Teléfono:</strong> ${client.phone}</p>
            <p><strong>Total de Citas:</strong> ${client.totalAppointments}</p>
            <p><strong>Total Gastado:</strong> $${client.totalSpent.toLocaleString()}</p>
            <p><strong>Última Cita:</strong> ${client.lastAppointment}</p>
        `;
        container.appendChild(item);
    });

    if (clientsMap.size === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No hay clientes registrados</p>';
    }
}

function filterClients() {
    const name = document.getElementById('searchClientName').value.toLowerCase();
    const phone = document.getElementById('searchClientPhone').value;

    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

    if (name) {
        appointments = appointments.filter(apt => apt.name.toLowerCase().includes(name));
    }

    if (phone) {
        appointments = appointments.filter(apt => apt.phone.includes(phone));
    }

    const clientsMap = new Map();
    appointments.forEach(apt => {
        if (!clientsMap.has(apt.phone)) {
            clientsMap.set(apt.phone, {
                name: apt.name,
                phone: apt.phone,
                totalAppointments: 0,
                totalSpent: 0,
                lastAppointment: ''
            });
        }
        const client = clientsMap.get(apt.phone);
        client.totalAppointments++;
        client.totalSpent += parseInt(apt.price);
        if (!client.lastAppointment || apt.date > client.lastAppointment) {
            client.lastAppointment = apt.date;
        }
    });

    const container = document.getElementById('clientsList');
    container.innerHTML = '';

    clientsMap.forEach(client => {
        const item = document.createElement('div');
        item.className = 'client-item';
        item.innerHTML = `
            <h4>${client.name}</h4>
            <p><strong>Teléfono:</strong> ${client.phone}</p>
            <p><strong>Total de Citas:</strong> ${client.totalAppointments}</p>
            <p><strong>Total Gastado:</strong> $${client.totalSpent.toLocaleString()}</p>
            <p><strong>Última Cita:</strong> ${client.lastAppointment}</p>
        `;
        container.appendChild(item);
    });

    if (clientsMap.size === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No se encontraron clientes</p>';
    }
}

// ================== CONFIGURACIÓN ==================
function loadSettings() {
    document.getElementById('brandNameInput').value = branding.brandName;
    document.getElementById('brandSubtitleInput').value = branding.brandSubtitle;
    document.getElementById('colorPrimary').value = branding.colorPrimary;
    document.getElementById('colorSecondary').value = branding.colorSecondary;
    document.getElementById('colorBackground').value = branding.colorBackground;
}

function saveSettings() {
    branding.brandName = document.getElementById('brandNameInput').value;
    branding.brandSubtitle = document.getElementById('brandSubtitleInput').value;
    branding.colorPrimary = document.getElementById('colorPrimary').value;
    branding.colorSecondary = document.getElementById('colorSecondary').value;
    branding.colorBackground = document.getElementById('colorBackground').value;

    saveData();
    alert('Configuración guardada');
}

// ================== ALMACENAMIENTO ==================
function saveData() {
    localStorage.setItem('barberSchedules', JSON.stringify(barberSchedules));
    localStorage.setItem('branding', JSON.stringify(branding));
}

function loadData() {
    const saved = localStorage.getItem('barberSchedules');
    if (saved) {
        barberSchedules = JSON.parse(saved);
    }

    const brandingSaved = localStorage.getItem('branding');
    if (brandingSaved) {
        branding = JSON.parse(brandingSaved);
    }
}

// ================== UTILIDADES ==================
function displayCurrentDate() {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = today.toLocaleDateString('es-ES', options);
}