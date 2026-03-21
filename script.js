// ================== VARIABLES GLOBALES ==================
let currentStep = 1;
let appointmentData = {
    service: '',
    price: 0,
    barber: '',
    date: '',
    time: '',
    payment: '',
    name: '',
    phone: ''
};

let kenjorClickCount = 0;
let kenjorClickTimer;

// ================== INICIALIZACIÓN ==================
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initEventListeners();
    setMinDate();
});

// ================== EVENT LISTENERS ==================
function initEventListeners() {
    // Triple clic en KENJOR para admin
    document.getElementById('brandName').addEventListener('click', handleKenjorClick);

    // Servicios
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', selectService);
    });

    // Barberos
    document.querySelectorAll('.barber-card').forEach(card => {
        card.addEventListener('click', selectBarber);
    });

    // Toggle de secciones
    document.getElementById('toggleMyCitas').addEventListener('click', () => {
        showSection('myCitas');
    });

    document.getElementById('toggleNewAppointment').addEventListener('click', () => {
        showSection('newAppointment');
    });

    // Búsqueda de citas
    document.getElementById('searchBtn').addEventListener('click', searchAppointments);

    // Método de pago
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            appointmentData.payment = e.target.value;
        });
    });
}

// ================== TRIPLE CLIC - ADMIN ==================
function handleKenjorClick() {
    kenjorClickCount++;

    clearTimeout(kenjorClickTimer);

    if (kenjorClickCount === 3) {
        document.getElementById('adminModal').classList.remove('hidden');
        kenjorClickCount = 0;
    }

    kenjorClickTimer = setTimeout(() => {
        kenjorClickCount = 0;
    }, 1500);
}

function closeAdminModal() {
    document.getElementById('adminModal').classList.add('hidden');
    document.getElementById('adminPassword').value = '';
    document.getElementById('adminMessage').textContent = '';
}

function adminLogin() {
    const password = document.getElementById('adminPassword').value;
    const messageEl = document.getElementById('adminMessage');

    if (password === 'KENJOR') {
        messageEl.textContent = 'Acceso concedido...';
        messageEl.classList.add('success');
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);
    } else {
        messageEl.textContent = 'Contraseña incorrecta';
        messageEl.classList.remove('success');
    }
}

// ================== SERVICIOS ==================
function selectService(e) {
    document.querySelectorAll('.service-card').forEach(card => {
        card.classList.remove('selected');
    });

    e.currentTarget.classList.add('selected');
    appointmentData.service = e.currentTarget.getAttribute('data-service');
    appointmentData.price = e.currentTarget.getAttribute('data-price');
    updateSummary();
}

// ================== BARBEROS ==================
function selectBarber(e) {
    document.querySelectorAll('.barber-card').forEach(card => {
        card.classList.remove('selected');
    });

    e.currentTarget.classList.add('selected');
    appointmentData.barber = e.currentTarget.getAttribute('data-barber');
    updateSummary(); barber
    
}

// ================== NAVEGACIÓN DE PASOS ==================
function nextStep(step) {
    if (validateStep(currentStep
    )) {
        currentStep = step;
        showStep(step);
        updateProgressBar();
    }
}

function prevStep(step) {
    currentStep = step;
    showStep(step);
    updateProgressBar();
}

function showStep(step) {
    document.querySelectorAll('.step-content').forEach(content => {
        content.classList.add('hidden');
    });

    document.getElementById(`step${step}`).classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressBar() {
    document.querySelectorAll('.progress-step').forEach((step, index) => {
        if (index + 1 <= currentStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

// ================== VALIDACIÓN ==================
function validateStep(step) {
    switch (step) {
        case 1:
            if (!appointmentData.service) {
                alert('Por favor, selecciona un servicio');
                return false;
            }
            return true;
        case 2:
            if (!appointmentData.barber) {
                alert('Por favor, selecciona un barbero');
                return false;
            }
            return true;
        case 3:
            const date = document.getElementById('appointmentDate').value;
            const time = document.getElementById('appointmentTime').value;
            if (!date || !time) {
                alert('Por favor, selecciona fecha y hora');
                return false;
            }
            appointmentData.date = date;
            appointmentData.time = time;
            return true;
        case 4:
            if (!appointmentData.payment) {
                alert('Por favor, selecciona un método de pago');
                return false;
            }
            return true;
        default:
            return true;
    }
}

// ================== ACTUALIZAR RESUMEN ==================
function updateSummary() {
    document.getElementById('summaryService').textContent = appointmentData.service || '-';
    document.getElementById('summaryBarber').textContent = appointmentData.barber || '-';
    document.getElementById('summaryDate').textContent = appointmentData.date || '-';
    document.getElementById('summaryTime').textContent = appointmentData.time || '-';
    document.getElementById('summaryPayment').textContent = appointmentData.payment || '-';
    document.getElementById('summaryPrice').textContent = '$' + appointmentData.price || '-';
}

// ================== CONFIRMACIÓN DE CITA ==================
function confirmAppointment() {
    const name = document.getElementById('clientName').value;
    const phone = document.getElementById('clientPhone').value;

    if (!name || !phone) {
        alert('Por favor, completa todos los campos');
        return;
    }

    appointmentData.name = name;
    appointmentData.phone = phone;
    appointmentData.id = 'CIT-' + Date.now();
    appointmentData.createdAt = new Date().toISOString();

    // Guardar cita
    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    appointments.push(appointmentData);
    localStorage.setItem('appointments', JSON.stringify(appointments));

    // Mostrar confirmación
    alert('¡Cita confirmada exitosamente!\nNúmero de cita: ' + appointmentData.id);

    // Resetear formulario
    resetForm();
    currentStep = 1;
    showStep(1);
    updateProgressBar();
}

function resetForm() {
    document.getElementById('appointmentForm').reset();
    appointmentData = {
        service: '',
        price: 0,
        barber: '',
        date: '',
        time: '',
        payment: '',
        name: '',
        phone: ''
    };
    document.querySelectorAll('.service-card, .barber-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.checked = false;
    });
    updateSummary();
}

// ================== MIS CITAS ==================
function showSection(section) {
    const newBtn = document.getElementById('toggleNewAppointment');
    const misBtn = document.getElementById('toggleMyCitas');
    const newSection = document.getElementById('newAppointmentSection');
    const misSection = document.getElementById('myCitasSection');

    if (section === 'myCitas') {
        misBtn.classList.add('active');
        newBtn.classList.remove('active');
        misSection.classList.remove('hidden');
        newSection.classList.add('hidden');
    } else {
        newBtn.classList.add('active');
        misBtn.classList.remove('active');
        newSection.classList.remove('hidden');
        misSection.classList.add('hidden');
    }
}

function searchAppointments() {
    const phone = document.getElementById('searchPhone').value;

    if (!phone) {
        alert('Por favor, ingresa un teléfono');
        return;
    }

    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    let userAppointments = appointments.filter(apt => apt.phone === phone);

    const resultDiv = document.getElementById('citasResult');
    resultDiv.innerHTML = '';

    if (userAppointments.length === 0) {
        resultDiv.innerHTML = '<p style="text-align: center; color: #999;">No se encontraron citas</p>';
        return;
    }

    userAppointments.forEach(apt => {
        const citaHTML = `
            <div class="cita-item">
                <p><strong>ID de Cita:</strong> ${apt.id}</p>
                <p><strong>Fecha:</strong> ${apt.date}</p>
                <p><strong>Hora:</strong> ${apt.time}</p>
                <p><strong>Barbero:</strong> ${apt.barber}</p>
                <p><strong>Servicio:</strong> ${apt.service}</p>
                <p><strong>Costo:</strong> $${apt.price}</p>
                <div class="cita-actions">
                    <button class="btn-edit" onclick="editAppointment('${apt.id}')">Editar</button>
                    <button class="btn-cancel" onclick="cancelAppointment('${apt.id}')">Cancelar</button>
                </div>
            </div>
        `;
        resultDiv.innerHTML += citaHTML;
    });
}

function editAppointment(id) {
    const newDate = prompt('Ingresa la nueva fecha (YYYY-MM-DD):');
    const newTime = prompt('Ingresa la nueva hora (HH:MM):');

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
        searchAppointments();
    }
}

function cancelAppointment(id) {
    if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        appointments = appointments.filter(apt => apt.id !== id);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        alert('Cita cancelada');
        searchAppointments();
    }
}

// ================== UTILIDADES ==================
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').setAttribute('min', today);
}

function loadData() {
    // Aquí se pueden cargar datos de configuración
}