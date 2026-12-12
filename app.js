const workers = [
  { id: 'local-laura', name: 'Laura Mendez', role: 'ADMINISTRATOR', active: true },
  { id: 'local-sofia', name: 'Sofia Navarro', role: 'WORKER', active: true },
  { id: 'local-marta', name: 'Marta Vidal', role: 'WORKER', active: true }
];

const appointments = [
  { time: '09:30', client: 'Marina Sanz', treatment: 'Masaje kobido', duration: '60 min', status: 'Completada', state: 'done', workerId: 'local-laura', workerName: 'Laura Mendez' },
  { time: '11:30', client: 'Andrea Ruiz', treatment: 'Higiene facial profunda', duration: '60 min', status: 'Confirmada', state: 'accent', workerId: 'local-sofia', workerName: 'Sofia Navarro' },
  { time: '13:00', client: 'Clara Martin', treatment: 'Diseño de cejas', duration: '30 min', status: 'Confirmada', state: '', workerId: 'local-marta', workerName: 'Marta Vidal' },
  { time: '16:00', client: 'Lucia Perez', treatment: 'Manicura semipermanente', duration: '75 min', status: 'Pendiente', state: 'accent', workerId: 'local-laura', workerName: 'Laura Mendez' }
];

const clients = [
  { initials: 'AR', name: 'Andrea Ruiz', color: 'avatar-coral', last: 'Hoy, 11:30', favorite: 'Higiene facial profunda', visits: 8, status: 'Confirmada', statusClass: 'status-confirmed' },
  { initials: 'MS', name: 'Marina Sanz', color: '', last: 'Hoy, 09:30', favorite: 'Masaje kobido', visits: 12, status: 'Habitual', statusClass: 'status-complete' },
  { initials: 'CM', name: 'Clara Martin', color: 'avatar-coral', last: '18 sep 2026', favorite: 'Diseño de cejas', visits: 5, status: 'Habitual', statusClass: 'status-complete' },
  { initials: 'LP', name: 'Lucia Perez', color: '', last: '02 sep 2026', favorite: 'Manicura semi', visits: 3, status: 'Pendiente', statusClass: 'status-pending' },
  { initials: 'ES', name: 'Elena Santos', color: 'avatar-coral', last: '28 ago 2026', favorite: 'Lifting de pestañas', visits: 7, status: 'Habitual', statusClass: 'status-complete' },
  { initials: 'NV', name: 'Nuria Vidal', color: '', last: '21 ago 2026', favorite: 'Ritual hidratacion', visits: 2, status: 'Nueva', statusClass: 'status-confirmed' }
];

const treatments = [
  { icon: 'sparkles', name: 'Higiene facial profunda', description: 'Limpieza, extraccion e hidratacion adaptada a cada piel.', duration: '60 min', price: '48 €' },
  { icon: 'hand-heart', name: 'Masaje kobido', description: 'Tecnica facial japonesa para relajar y activar la piel.', duration: '50 min', price: '42 €' },
  { icon: 'eye', name: 'Diseño de cejas', description: 'Visagismo, depilacion y acabado para una mirada definida.', duration: '30 min', price: '18 €' },
  { icon: 'flower-2', name: 'Lifting de pestañas', description: 'Curvatura natural y mirada abierta durante semanas.', duration: '55 min', price: '35 €' },
  { icon: 'paintbrush', name: 'Manicura semipermanente', description: 'Cuidado completo con acabado duradero y brillante.', duration: '75 min', price: '29 €' },
  { icon: 'waves', name: 'Ritual hidratacion', description: 'Un momento de calma para devolver luz y confort.', duration: '45 min', price: '38 €' }
];

const viewNames = { dashboard: 'Resumen', agenda: 'Agenda', clientes: 'Clientes', tratamientos: 'Tratamientos' };
const statusLabels = { PENDING: 'Pendiente', CONFIRMED: 'Confirmada', COMPLETED: 'Completada', CANCELLED: 'Cancelada', AVAILABLE: 'Disponible' };
const roleLabels = { ADMINISTRATOR: 'Administradora', WORKER: 'Trabajadora' };
const API_BASE_URL = 'http://localhost:8080/api';
const referenceDate = new Date();
referenceDate.setHours(12, 0, 0, 0);
const OPENING_MINUTES = 9 * 60 + 30;
const CLOSING_MINUTES = 20 * 60 + 30;
const DEFAULT_TREATMENT_DURATION = 60;
let selectedDate = new Date(referenceDate);
let agendaFilter = 'all';
let agendaWorkerFilter = 'all';
let agendaScopeWorkerId = null;
let toastTimer;
let activeModal = 'appointment';
let activeClientEdit = null;
let apiConnected = false;
let currentWorkerId = null;
let loginReady = false;
let newClientsMetric = Number(sessionStorage.getItem('lume-new-clients-metric')) || 12;
let monthlyRevenue = Number(sessionStorage.getItem('lume-monthly-revenue')) || 4280;
let weeklyAppointmentsMetric = Number(sessionStorage.getItem('lume-weekly-appointments')) || 34;
const revenueAppointmentKeys = new Set(JSON.parse(sessionStorage.getItem('lume-revenue-appointments') || '[]'));
const validationMessages = {
  login: { role: 'Selecciona un rol.', worker: 'Selecciona tu perfil.', password: 'Introduce la contraseña de administradora.' },
  appointment: { client: 'Selecciona una clienta.', date: 'Introduce una fecha con el formato DD/MM/AAAA.', time: 'Selecciona una hora.', treatment: 'Selecciona un tratamiento.', worker: 'Selecciona una trabajadora.' },
  client: { name: 'Escribe el nombre completo.', email: 'Introduce un correo electronico valido.' },
  treatment: { name: 'Escribe el nombre del tratamiento.', duration: 'Introduce una duracion valida en minutos.', price: 'Introduce un precio valido.' },
  settings: { studio: 'Escribe el nombre del estudio.' }
};

const pageViews = document.querySelectorAll('.page-view');
const navItems = document.querySelectorAll('[data-view]');
const breadcrumbCurrent = document.querySelector('#breadcrumb-current');
const modalBackdrop = document.querySelector('#modal-backdrop');
const toast = document.querySelector('#toast');
const loginScreen = document.querySelector('#login-screen');
const loginForm = document.querySelector('#login-form');
const loginError = document.querySelector('#login-error');
const appShell = document.querySelector('#app-shell');

function getValidationMessage(field) {
  const formName = field.form?.id.replace('-form', '');
  const customMessage = validationMessages[formName]?.[field.name];
  if (customMessage) return customMessage;
  if (field.validity.valueMissing) return 'Completa este campo.';
  if (field.validity.typeMismatch) return 'Introduce un valor valido.';
  if (field.validity.rangeUnderflow) return `Introduce un valor igual o superior a ${field.min}.`;
  if (field.validity.patternMismatch) return 'Utiliza el formato indicado.';
  return 'Revisa este campo.';
}

function bindSpanishValidation(field) {
  if (!field || field.dataset.validationReady === 'true') return;
  field.dataset.validationReady = 'true';
  field.addEventListener('invalid', () => field.setCustomValidity(getValidationMessage(field)));
  field.addEventListener('input', () => field.setCustomValidity(''));
  field.addEventListener('change', () => field.setCustomValidity(''));
}

function setupSpanishValidation() {
  document.querySelectorAll('.entity-form input, .entity-form select, .entity-form textarea').forEach(bindSpanishValidation);
}

function replaceCollection(target, values) {
  target.splice(0, target.length, ...values);
}

function normalizeTreatment(treatment) {
  return {
    id: treatment.id,
    icon: 'sparkles',
    name: treatment.name,
    description: treatment.description || '',
    durationMinutes: treatment.durationMinutes || 60,
    duration: `${treatment.durationMinutes || 60} min`,
    priceValue: Number(treatment.price || 0),
    price: `${treatment.price || 0} €`,
    active: treatment.active !== false
  };
}

function normalizeWorker(worker) {
  return { id: worker.id, name: worker.name, email: worker.email || '', role: worker.role || 'WORKER', active: worker.active !== false };
}

function normalizeClient(client) {
  const initials = client.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  return {
    id: client.id,
    initials,
    name: client.name,
    phone: client.phone || '',
    email: client.email || '',
    notes: client.notes || '',
    color: 'avatar-coral',
    last: 'Sin visitas',
    favorite: client.favoriteTreatment?.name || 'Sin definir',
    favoriteTreatmentId: client.favoriteTreatment?.id || null,
    visits: 0,
    status: 'Nueva',
    statusClass: 'status-confirmed'
  };
}

function normalizeAppointment(appointment) {
  const statusCode = appointment.status || 'PENDING';
  const customer = appointment.customer || {};
  const treatment = appointment.treatment || {};
  const durationMinutes = treatment.durationMinutes || 60;
  return {
    id: appointment.id,
    date: appointment.date,
    time: String(appointment.time || '').slice(0, 5),
    client: customer.name || 'Clienta sin nombre',
    treatment: treatment.name || 'Tratamiento sin nombre',
    durationMinutes,
    duration: `${durationMinutes} min`,
    statusCode,
    status: statusLabels[statusCode] || statusCode,
    state: statusCode === 'COMPLETED' ? 'done' : statusCode === 'PENDING' ? 'accent' : '',
    customerId: customer.id,
    treatmentId: treatment.id,
    workerId: appointment.worker?.id || null,
    workerName: appointment.worker?.name || 'Sin asignar',
    notes: appointment.notes || ''
  };
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.status === 204 ? null : response.json();
}

async function loadApiData() {
  try {
    const [apiClients, apiTreatments, apiAppointments, apiWorkers] = await Promise.all([
      apiRequest('/clientes'),
      apiRequest('/tratamientos'),
      apiRequest('/citas'),
      apiRequest('/trabajadoras')
    ]);
    replaceCollection(treatments, apiTreatments.map(normalizeTreatment));
    replaceCollection(clients, apiClients.map(normalizeClient));
    replaceCollection(appointments, apiAppointments.map(normalizeAppointment));
    replaceCollection(workers, apiWorkers.map(normalizeWorker));
    syncClientStatuses();
    apiConnected = true;
    renderAllCalendarViews();
    renderClients(document.querySelector('#client-search').value);
    renderTreatments();
    renderWorkerFilter();
    showToast('Datos cargados desde la base de datos.');
  } catch (error) {
    apiConnected = false;
    showToast('Backend no disponible. Usando datos locales.');
  }
  loginReady = true;
  loginForm.setAttribute('aria-busy', 'false');
  document.querySelector('#login-connection').textContent = apiConnected
    ? 'Perfiles cargados desde la base de datos.'
    : 'Backend no disponible. Acceso con perfiles locales de demostracion.';
  renderLoginWorkers();
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function displayDate(date) {
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

function parseDisplayDate(value) {
  const normalizedValue = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)) return normalizedValue;
  const match = normalizedValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, day, month, year] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day), 12);
  if (parsed.getFullYear() !== Number(year) || parsed.getMonth() !== Number(month) - 1 || parsed.getDate() !== Number(day)) return null;
  return dateKey(parsed);
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

function formatTitleDate(date) {
  const parts = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric' }).formatToParts(date);
  const weekday = parts.find((part) => part.type === 'weekday')?.value || '';
  const day = parts.find((part) => part.type === 'day')?.value || '';
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${day}`;
}

function shortDay(date) {
  return new Intl.DateTimeFormat('es-ES', { weekday: 'short' }).format(date).replace('.', '').slice(0, 3).toUpperCase();
}

function getAppointmentsForDate(date = selectedDate) {
  return appointments.filter((appointment) => appointment.date === dateKey(date));
}

function getCurrentWorker() {
  return workers.find((worker) => worker.id === currentWorkerId) || null;
}

function renderLoginWorkers() {
  const role = loginForm.querySelector('[name="role"]:checked')?.value;
  const workerSelect = loginForm.elements.worker;
  const selectedWorkerId = workerSelect.value;
  const availableWorkers = loginReady ? workers.filter((worker) => worker.active !== false && worker.role === role) : [];
  workerSelect.replaceChildren(new Option(!role ? 'Selecciona primero un rol' : availableWorkers.length ? 'Selecciona tu perfil' : 'No hay perfiles activos para este rol', ''));
  availableWorkers.forEach((worker) => workerSelect.add(new Option(worker.name, worker.id)));
  if (availableWorkers.some((worker) => String(worker.id) === selectedWorkerId)) workerSelect.value = selectedWorkerId;
  workerSelect.disabled = !availableWorkers.length;
  loginForm.querySelector('[type="submit"]').disabled = !availableWorkers.length;
  const isAdministrator = role === 'ADMINISTRATOR';
  document.querySelector('#login-password-field').hidden = !isAdministrator;
  loginForm.elements.password.disabled = !isAdministrator;
  loginForm.elements.password.required = isAdministrator;
  loginForm.elements.password.value = '';
  loginForm.elements.password.setCustomValidity('');
  loginError.textContent = loginReady && role && !availableWorkers.length ? 'No hay perfiles activos con este rol. Selecciona otro rol.' : '';
  loginError.hidden = !loginError.textContent;
}

function showLogin() {
  closeModal();
  closeTopMenu();
  closeContextMenu();
  const notifications = document.querySelector('#notification-popover');
  notifications.classList.remove('is-open');
  notifications.setAttribute('aria-hidden', 'true');
  currentWorkerId = null;
  appShell.hidden = true;
  loginScreen.hidden = false;
  loginForm.reset();
  renderLoginWorkers();
  window.scrollTo({ top: 0 });
  loginForm.querySelector('[name="role"]').focus();
}

function getScopedWorkerId() {
  const currentWorker = getCurrentWorker();
  return currentWorker?.role === 'WORKER' ? currentWorker.id : null;
}

function timeToMinutes(value) {
  const [hours, minutes] = String(value || '').split(':').map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : null;
}

function minutesToTime(value) {
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

function getTreatmentDuration(treatmentName) {
  const treatment = treatments.find((item) => item.name === treatmentName);
  if (!treatment) return DEFAULT_TREATMENT_DURATION;
  return treatment.durationMinutes || Number.parseInt(treatment.duration, 10) || DEFAULT_TREATMENT_DURATION;
}

function getAppointmentDuration(appointment) {
  return appointment.durationMinutes || Number.parseInt(appointment.duration, 10) || DEFAULT_TREATMENT_DURATION;
}

function getBusyAppointments(date, workerId) {
  return appointments
    .filter((appointment) => appointment.date === dateKey(date) && appointment.statusCode !== 'AVAILABLE' && appointment.statusCode !== 'CANCELLED')
    .filter((appointment) => String(appointment.workerId) === String(workerId))
    .map((appointment) => ({
      start: timeToMinutes(appointment.time),
      end: timeToMinutes(appointment.time) + getAppointmentDuration(appointment)
    }))
    .filter((appointment) => appointment.start !== null)
    .sort((first, second) => first.start - second.start);
}

function getAvailableSlots(date, workerId, durationMinutes = DEFAULT_TREATMENT_DURATION) {
  const today = new Date();
  if (dateKey(date) < dateKey(today)) return [];
  const busyAppointments = getBusyAppointments(date, workerId);
  const slots = [];
  const currentMinutes = today.getHours() * 60 + today.getMinutes();
  const nextQuarterHour = Math.ceil(currentMinutes / 15) * 15;
  let cursor = dateKey(date) === dateKey(today) ? Math.max(OPENING_MINUTES, nextQuarterHour) : OPENING_MINUTES;
  busyAppointments.forEach((appointment) => {
    if (cursor + durationMinutes <= appointment.start) {
      slots.push({ date: dateKey(date), time: minutesToTime(cursor), durationMinutes, duration: `${durationMinutes} min libres`, workerId });
    }
    cursor = Math.max(cursor, appointment.end);
  });
  if (cursor + durationMinutes <= CLOSING_MINUTES) {
    slots.push({ date: dateKey(date), time: minutesToTime(cursor), durationMinutes, duration: `${durationMinutes} min libres`, workerId });
  }
  return slots;
}

function isAppointmentTimeAvailable(date, time, workerId, durationMinutes) {
  const start = timeToMinutes(time);
  if (start === null || start < OPENING_MINUTES || start + durationMinutes > CLOSING_MINUTES) return false;
  return getBusyAppointments(date, workerId).every((appointment) => start + durationMinutes <= appointment.start || start >= appointment.end);
}

function getNextAvailableSlots(durationMinutes = DEFAULT_TREATMENT_DURATION) {
  const scopedWorkerId = getScopedWorkerId();
  const availableWorkers = workers.filter((worker) => worker.active !== false && (!scopedWorkerId || String(worker.id) === String(scopedWorkerId)));
  return availableWorkers
    .map((worker) => getAvailableSlots(referenceDate, worker.id, durationMinutes).map((slot) => ({ ...slot, workerName: worker.name }))[0])
    .filter(Boolean)
    .sort((first, second) => first.time.localeCompare(second.time) || first.workerName.localeCompare(second.workerName));
}

function getNextAvailableSlot(durationMinutes = DEFAULT_TREATMENT_DURATION) {
  return getNextAvailableSlots(durationMinutes)[0];
}

function renderNextAvailableSlot() {
  const list = document.querySelector('#next-slots-list');
  const action = document.querySelector('#next-slot-action');
  const button = action?.closest('button');
  if (!list || !action || !button) return;
  const slots = getNextAvailableSlots();
  if (!slots.length) {
    list.innerHTML = '<p>No hay huecos libres programados</p>';
    action.textContent = 'Ver agenda';
    button.dataset.action = 'view-agenda';
    return;
  }
  list.innerHTML = slots.map((slot) => {
    const slotDate = new Date(`${slot.date}T12:00:00`);
    const dateLabel = dateKey(slotDate) === dateKey(referenceDate) ? 'Hoy' : displayDate(slotDate);
    return `<div class="next-slot-row"><span>${slot.workerName}</span><strong>${dateLabel} · ${slot.time}</strong></div>`;
  }).join('');
  action.textContent = 'Reservar hueco';
  button.dataset.action = 'new-appointment';
}

function getVisibleAppointments() {
  const selectedAppointments = getAppointmentsForDate();
  const scopedWorkerId = getScopedWorkerId();
  const workerFilter = scopedWorkerId || agendaWorkerFilter;
  return selectedAppointments.filter((appointment) => {
    const matchesStatus = agendaFilter === 'all' || appointment.statusCode === agendaFilter;
    const matchesWorker = workerFilter === 'all' || appointment.workerId === workerFilter || appointment.workerName === workerFilter;
    return matchesStatus && matchesWorker;
  });
}

function statusClass(statusCode) {
  if (statusCode === 'COMPLETED') return 'status-complete';
  if (statusCode === 'PENDING') return 'status-pending';
  return 'status-confirmed';
}

function isAppointmentForClient(appointment, client) {
  return (appointment.customerId && client.id && String(appointment.customerId) === String(client.id)) || appointment.client === client.name;
}

function syncClientStatuses() {
  clients.forEach((client) => {
    const completedAppointments = appointments.filter((appointment) => appointment.statusCode === 'COMPLETED' && isAppointmentForClient(appointment, client)).length;
    client.visits = Math.max(Number(client.visits) || 0, completedAppointments);
    if (client.visits > 5) {
      client.status = 'Habitual';
      client.statusClass = 'status-complete';
    } else if (client.visits === 0) {
      client.status = 'Nueva';
      client.statusClass = 'status-confirmed';
    } else {
      client.status = 'Activa';
      client.statusClass = 'status-confirmed';
    }
  });
}

function renderDashboardMetrics() {
  const newClientsCount = document.querySelector('#new-clients-count');
  if (newClientsCount) newClientsCount.textContent = newClientsMetric;
  const monthlyRevenueValue = document.querySelector('#monthly-revenue');
  if (monthlyRevenueValue) monthlyRevenueValue.textContent = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(monthlyRevenue);
  const weeklyAppointmentsCount = document.querySelector('#weekly-appointments-count');
  if (weeklyAppointmentsCount) weeklyAppointmentsCount.textContent = weeklyAppointmentsMetric;
}

function getTreatmentPrice(treatmentName) {
  const treatment = treatments.find((item) => item.name === treatmentName);
  if (!treatment) return 0;
  return treatment.priceValue || Number.parseFloat(String(treatment.price).replace(',', '.')) || 0;
}

function recordCompletedAppointmentRevenue(appointment) {
  const key = appointment.id || `${appointment.date || ''}|${appointment.time}|${appointment.client}|${appointment.treatment}`;
  if (revenueAppointmentKeys.has(key)) return;
  monthlyRevenue += getTreatmentPrice(appointment.treatment);
  revenueAppointmentKeys.add(key);
  sessionStorage.setItem('lume-monthly-revenue', String(monthlyRevenue));
  sessionStorage.setItem('lume-revenue-appointments', JSON.stringify([...revenueAppointmentKeys]));
  renderDashboardMetrics();
}

function isDateInCurrentWeek(dateValue) {
  const date = new Date(`${dateValue}T12:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const start = new Date(referenceDate);
  const day = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return date >= start && date < end;
}

function renderCalendar() {
  const strip = document.querySelector('#dashboard-date-strip');
  const dates = [-1, 0, 1, 2].map((offset) => addDays(selectedDate, offset));
  strip.innerHTML = `<button class="date-arrow" data-calendar-action="previous" aria-label="Dia anterior"><i data-lucide="chevron-left"></i></button>${dates.map((date, index) => `
    <button class="date-chip ${index === 1 ? 'is-selected' : ''} ${dateKey(date) === dateKey(referenceDate) ? 'is-today' : ''}" data-calendar-action="select" data-date="${dateKey(date)}">
      <span>${dateKey(date) === dateKey(referenceDate) ? 'HOY' : shortDay(date)}</span><strong>${date.getDate()}</strong>
    </button>
  `).join('')}<button class="date-arrow" data-calendar-action="next" aria-label="Dia siguiente"><i data-lucide="chevron-right"></i></button>`;
  document.querySelector('#agenda-date-eyebrow').textContent = formatLongDate(selectedDate);
  document.querySelector('#agenda-date-title').textContent = formatTitleDate(selectedDate);
  refreshIcons();
}

function renderTimeline() {
  const timeline = document.querySelector('#timeline-list');
  const visibleAppointments = getVisibleAppointments();
  const scopedWorkerId = getScopedWorkerId();
  const visibleWorkers = workers.filter((worker) => worker.active !== false && (!scopedWorkerId || String(worker.id) === String(scopedWorkerId)));
  const totalMinutes = CLOSING_MINUTES - OPENING_MINUTES;
  const workerColors = ['#3257d6', '#c77862', '#3d9c75', '#c9a227'];
  const hourLines = Array.from({ length: 12 }, (_, index) => {
    const minutes = OPENING_MINUTES + index * 60;
    return `<span class="calendar-hour-line" style="top:${(minutes - OPENING_MINUTES) / totalMinutes * 100}%"></span>`;
  }).join('');
  const timeLabels = Array.from({ length: 12 }, (_, index) => {
    const minutes = OPENING_MINUTES + index * 60;
    return `<span style="top:${(minutes - OPENING_MINUTES) / totalMinutes * 100}%">${minutesToTime(minutes)}</span>`;
  }).join('');
  const columns = visibleWorkers.map((worker, index) => {
    const workerAppointments = visibleAppointments.filter((appointment) => String(appointment.workerId) === String(worker.id));
    const cards = workerAppointments.map((appointment) => {
      const start = timeToMinutes(appointment.time);
      if (start === null) return '';
      const top = Math.max(0, (start - OPENING_MINUTES) / totalMinutes * 100);
      const height = Math.max(8, getAppointmentDuration(appointment) / totalMinutes * 100);
      return `<article class="calendar-appointment" style="--worker-color:${workerColors[index % workerColors.length]};top:${top}%;height:${height}%"><strong>${appointment.client}</strong><span>${appointment.time} · ${appointment.duration}</span><small>${appointment.treatment}</small></article>`;
    }).join('');
    return `<div class="calendar-worker-column"><div class="calendar-worker-heading"><span class="worker-dot" style="background:${workerColors[index % workerColors.length]}"></span><strong>${worker.name}</strong></div><div class="calendar-track">${hourLines}${cards}</div></div>`;
  }).join('');
  timeline.innerHTML = visibleWorkers.length ? `<div class="calendar-board"><div class="calendar-time-axis"><div class="calendar-axis-spacer"></div><div class="calendar-axis-labels">${timeLabels}</div></div><div class="calendar-worker-columns" style="--worker-count:${visibleWorkers.length}">${columns}</div></div>` : '<div class="empty-state"><i data-lucide="calendar-x-2"></i><strong>No hay trabajadoras activas</strong><span>Activa al menos una trabajadora para ver el calendario.</span></div>';
  refreshIcons();
}

function renderAgenda() {
  const agenda = document.querySelector('#agenda-list');
  const visibleAppointments = getVisibleAppointments();
  agenda.innerHTML = visibleAppointments.length ? visibleAppointments.map((appointment) => `
    <div class="agenda-entry">
      <time>${appointment.time}</time>
      <div><h3>${appointment.client}</h3><p>${appointment.treatment} · ${appointment.duration}</p><small class="appointment-worker">${appointment.workerName || 'Sin asignar'}</small></div>
      <span class="status-pill ${statusClass(appointment.statusCode)}">${statusLabels[appointment.statusCode]}</span>
    </div>
  `).join('') : '<div class="empty-state"><i data-lucide="calendar-x-2"></i><strong>No hay citas que mostrar</strong><span>Prueba otro dia o cambia el filtro.</span></div>';
  refreshIcons();
}

function renderClients(filter = '') {
  const body = document.querySelector('#client-table-body');
  const normalized = filter.trim().toLowerCase();
  const filteredClients = clients.filter((client) => `${client.name} ${client.favorite}`.toLowerCase().includes(normalized));
  document.querySelector('#client-count').textContent = `${filteredClients.length} clientas`;
  body.innerHTML = filteredClients.length ? filteredClients.map((client) => `
    <tr>
      <td><div class="client-cell"><div class="avatar ${client.color}">${client.initials}</div>${client.name}</div></td>
      <td>${client.last}</td><td>${client.favorite}</td><td>${client.visits}</td>
      <td><span class="status-pill ${client.statusClass}">${client.status}</span></td>
      <td><button class="more-button" data-more-type="client" data-more-name="${client.name}" aria-label="Opciones de ${client.name}"><i data-lucide="more-horizontal"></i></button></td>
    </tr>
  `).join('') : '<tr><td colspan="6">No hemos encontrado ninguna clienta.</td></tr>';
  refreshIcons();
}

function renderTreatments() {
  document.querySelector('#treatment-grid').innerHTML = treatments.map((treatment) => `
    <article class="treatment-card"><div class="treatment-top"><span class="treatment-icon"><i data-lucide="${treatment.icon}"></i></span><button class="more-button" data-more-type="treatment" data-more-name="${treatment.name}" aria-label="Opciones de ${treatment.name}"><i data-lucide="more-horizontal"></i></button></div><h3>${treatment.name}</h3><p>${treatment.description}</p><div class="treatment-meta"><span>${treatment.duration}</span><strong>${treatment.price}</strong></div></article>
  `).join('');
  refreshIcons();
}

function renderWorkerFilter() {
  let select = document.querySelector('#agenda-worker-filter');
  if (!select) {
    const filterRow = document.querySelector('#agenda-view .filter-row');
    if (!filterRow) return;
    select = document.createElement('select');
    select.id = 'agenda-worker-filter';
    select.className = 'worker-filter';
    select.setAttribute('aria-label', 'Filtrar agenda por trabajadora');
    select.addEventListener('change', () => {
      if (getScopedWorkerId()) return;
      agendaWorkerFilter = select.value;
      renderAgenda();
    });
    filterRow.append(select);
  }
  const scopedWorkerId = getScopedWorkerId();
  const isRestricted = Boolean(scopedWorkerId);
  select.classList.toggle('is-hidden', isRestricted);
  select.disabled = isRestricted;
  if (isRestricted) {
    agendaWorkerFilter = scopedWorkerId;
    agendaScopeWorkerId = scopedWorkerId;
    select.value = scopedWorkerId;
    return;
  }
  if (agendaScopeWorkerId) {
    agendaWorkerFilter = 'all';
    agendaScopeWorkerId = null;
  }
  select.replaceChildren(new Option('Todas las trabajadoras', 'all'));
  workers.filter((worker) => worker.active !== false).forEach((worker) => select.add(new Option(worker.name, worker.id)));
  if (![...select.options].some((option) => option.value === agendaWorkerFilter)) agendaWorkerFilter = 'all';
  select.value = agendaWorkerFilter;
}

function populateWorkerSettings() {
  const form = document.querySelector('#settings-form');
  if (!form) return;
  let section = form.querySelector('.team-settings');
  if (!section) {
    section = document.createElement('div');
    section.className = 'team-settings';
    section.innerHTML = '<div><p class="eyebrow">Equipo y permisos</p><strong>Gestiona el acceso del equipo</strong></div><label>Trabajadora<select name="workerId"></select></label><div><span class="settings-label">Tipo de acceso</span><div class="role-choice-group" role="radiogroup" aria-label="Tipo de acceso"><label class="role-choice"><input type="radio" name="workerRole" value="ADMINISTRATOR"><span><strong>Administradora</strong><small>Puede ver y gestionar todo el centro.</small></span></label><label class="role-choice"><input type="radio" name="workerRole" value="WORKER"><span><strong>Trabajadora</strong><small>Solo puede ver su propia agenda.</small></span></label></div></div><label class="role-password is-hidden">Contraseña de administradora<input name="workerPassword" type="password" placeholder="Introduce la contraseña" autocomplete="new-password"><small>Necesaria para activar permisos de administradora.</small></label>';
    form.querySelector('.modal-submit')?.before(section);
  }
  const workerSelect = section.querySelector('[name="workerId"]');
  const roleInputs = [...section.querySelectorAll('[name="workerRole"]')];
  const passwordField = section.querySelector('.role-password');
  const passwordInput = section.querySelector('[name="workerPassword"]');
  const updateRoleChoice = (role) => {
    roleInputs.forEach((input) => {
      input.checked = input.value === role;
      input.closest('.role-choice')?.classList.toggle('is-selected', input.checked);
    });
    const isAdministrator = role === 'ADMINISTRATOR';
    passwordField.classList.toggle('is-hidden', !isAdministrator);
    passwordInput.required = isAdministrator;
    if (!isAdministrator) passwordInput.value = '';
  };
  workerSelect.replaceChildren(...workers.map((worker) => new Option(worker.name, worker.id)));
  const selectedWorker = workers.find((worker) => String(worker.id) === String(workerSelect.value)) || workers[0];
  if (!selectedWorker) return;
  workerSelect.value = selectedWorker.id;
  updateRoleChoice(selectedWorker.role);
  if (workerSelect.dataset.roleListener !== 'true') {
    workerSelect.dataset.roleListener = 'true';
    workerSelect.addEventListener('change', () => {
      const worker = workers.find((item) => String(item.id) === String(workerSelect.value));
      if (worker) updateRoleChoice(worker.role);
    });
  }
  roleInputs.forEach((input) => {
    if (input.dataset.roleListener === 'true') return;
    input.dataset.roleListener = 'true';
    input.addEventListener('change', () => updateRoleChoice(input.value));
  });
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function showView(view) {
  if (!viewNames[view]) return;
  pageViews.forEach((page) => page.classList.toggle('is-visible', page.dataset.page === view));
  navItems.forEach((item) => item.classList.toggle('is-active', item.dataset.view === view));
  breadcrumbCurrent.textContent = viewNames[view];
  closeTopMenu();
  document.querySelector('.sidebar')?.classList.remove('is-mobile-open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderAllCalendarViews() {
  renderCalendar();
  renderTimeline();
  renderAgenda();
  renderNextAvailableSlot();
  renderDashboardMetrics();
}

function populateFavoriteTreatmentOptions() {
  const field = document.querySelector('#client-form [name="favorite"]');
  if (!field) return;
  const select = field.tagName === 'SELECT' ? field : document.createElement('select');
  const selectedValue = field.value;
  select.name = 'favorite';
  select.replaceChildren(new Option('Sin definir', ''));
  treatments.forEach((treatment) => select.add(new Option(treatment.name, treatment.name)));
  if (field !== select) field.replaceWith(select);
  if (treatments.some((treatment) => treatment.name === selectedValue)) select.value = selectedValue;
}

function populateAppointmentOptions() {
  const clientField = document.querySelector('#appointment-form [name="client"]');
  if (clientField) {
    const clientSelect = clientField.tagName === 'SELECT' ? clientField : document.createElement('select');
    const selectedClient = clientField.value;
    clientSelect.name = 'client';
    clientSelect.required = true;
    clientSelect.replaceChildren(new Option('Selecciona una clienta', ''));
    clients.forEach((client) => clientSelect.add(new Option(client.name, client.name)));
    if (clientField !== clientSelect) clientField.replaceWith(clientSelect);
    if (clients.some((client) => client.name === selectedClient)) clientSelect.value = selectedClient;
    bindSpanishValidation(clientSelect);
  }
  const treatmentSelect = document.querySelector('#appointment-form [name="treatment"]');
  if (!treatmentSelect) return;
  const selectedTreatment = treatmentSelect.value;
  treatmentSelect.replaceChildren(new Option('Selecciona un tratamiento', ''));
  treatments.forEach((treatment) => treatmentSelect.add(new Option(treatment.name, treatment.name)));
  if (treatments.some((treatment) => treatment.name === selectedTreatment)) treatmentSelect.value = selectedTreatment;
  treatmentSelect.required = true;
  bindSpanishValidation(treatmentSelect);

  let workerSelect = document.querySelector('#appointment-form [name="worker"]');
  if (!workerSelect) {
    const workerLabel = document.createElement('label');
    workerLabel.textContent = 'Trabajadora';
    workerSelect = document.createElement('select');
    workerSelect.name = 'worker';
    workerLabel.append(workerSelect);
    treatmentSelect.closest('label').after(workerLabel);
  }
  const selectedWorker = workerSelect.value;
  workerSelect.replaceChildren(new Option('Selecciona una trabajadora', ''));
  const scopedWorkerId = getScopedWorkerId();
  workers.filter((worker) => worker.active !== false && (!scopedWorkerId || String(worker.id) === String(scopedWorkerId))).forEach((worker) => workerSelect.add(new Option(worker.name, worker.id)));
  workerSelect.required = true;
  if (workers.some((worker) => worker.id === selectedWorker)) workerSelect.value = selectedWorker;
  bindSpanishValidation(workerSelect);
}

function prepareAppointmentDateField() {
  const field = document.querySelector('#appointment-form [name="date"]');
  if (!field) return field;
  if (field.dataset.datePickerReady === 'true') return field;
  const textField = document.createElement('input');
  textField.type = 'text';
  textField.name = 'date';
  textField.required = true;
  textField.placeholder = 'DD/MM/AAAA';
  textField.inputMode = 'numeric';
  textField.autocomplete = 'off';
  textField.pattern = '\\d{2}/\\d{2}/\\d{4}';
  textField.value = field.value ? displayDate(new Date(`${field.value}T12:00:00`)) : '';
  textField.dataset.datePickerReady = 'true';

  const wrapper = document.createElement('div');
  const trigger = document.createElement('button');
  const popover = document.createElement('div');
  let pickerMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  wrapper.className = 'date-picker-field';
  trigger.type = 'button';
  trigger.className = 'date-picker-trigger';
  trigger.setAttribute('aria-label', 'Abrir calendario');
  trigger.innerHTML = '<i data-lucide="calendar-days"></i>';
  popover.className = 'date-picker-popover';
  popover.setAttribute('aria-hidden', 'true');

  const renderPicker = () => {
    const year = pickerMonth.getFullYear();
    const month = pickerMonth.getMonth();
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const selected = parseDisplayDate(textField.value);
    const monthLabel = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(pickerMonth);
    const dayButtons = Array.from({ length: firstDay + daysInMonth }, (_, index) => {
      if (index < firstDay) return '<span></span>';
      const day = index - firstDay + 1;
      const date = new Date(year, month, day, 12);
      const value = dateKey(date);
      const isSelected = value === selected;
      return `<button type="button" class="date-picker-day ${isSelected ? 'is-selected' : ''}" data-picker-date="${value}">${day}</button>`;
    }).join('');
    popover.innerHTML = `<div class="date-picker-header"><button type="button" data-picker-action="previous" aria-label="Mes anterior"><i data-lucide="chevron-left"></i></button><strong>${monthLabel.charAt(0).toUpperCase()}${monthLabel.slice(1)}</strong><button type="button" data-picker-action="next" aria-label="Mes siguiente"><i data-lucide="chevron-right"></i></button></div><div class="date-picker-weekdays"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="date-picker-grid">${dayButtons}</div>`;
    popover.querySelector('[data-picker-action="previous"]').addEventListener('click', () => { pickerMonth = new Date(year, month - 1, 1); renderPicker(); });
    popover.querySelector('[data-picker-action="next"]').addEventListener('click', () => { pickerMonth = new Date(year, month + 1, 1); renderPicker(); });
    popover.querySelectorAll('[data-picker-date]').forEach((button) => button.addEventListener('click', () => {
      textField.value = displayDate(new Date(`${button.dataset.pickerDate}T12:00:00`));
      popover.classList.remove('is-open');
      popover.setAttribute('aria-hidden', 'true');
    }));
    refreshIcons();
  };

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = popover.classList.toggle('is-open');
    popover.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) renderPicker();
  });
  popover.addEventListener('click', (event) => event.stopPropagation());
  textField.datePickerSetMonth = (date) => { pickerMonth = new Date(date.getFullYear(), date.getMonth(), 1); renderPicker(); };
  wrapper.append(textField, trigger, popover);
  field.replaceWith(wrapper);
  bindSpanishValidation(textField);
  return textField;
}

function openModal(mode = 'appointment') {
  activeModal = mode;
  if (mode === 'client') activeClientEdit = null;
  const titles = { appointment: 'Nueva cita', client: 'Nueva clienta', treatment: 'Nuevo tratamiento', settings: 'Configuracion' };
  const intros = { appointment: 'Completa los datos y deja tu agenda lista.', client: 'Añade una nueva persona a tu directorio.', treatment: 'Amplia tu carta de servicios.', settings: 'Personaliza como funciona tu espacio de trabajo.' };
  document.querySelector('.modal .eyebrow').textContent = 'Lume studio';
  document.querySelector('#modal-title').textContent = titles[mode];
  document.querySelector('#modal-intro').textContent = intros[mode];
  modalBackdrop.querySelectorAll('.entity-form').forEach((form) => form.classList.toggle('is-hidden', form.id !== `${mode === 'client' ? 'client' : mode === 'treatment' ? 'treatment' : mode === 'settings' ? 'settings' : 'appointment'}-form`));
  if (mode === 'client') {
    const clientForm = document.querySelector('#client-form');
    clientForm.reset();
    populateFavoriteTreatmentOptions();
    clientForm.querySelector('.modal-submit').innerHTML = '<i data-lucide="user-plus"></i>Guardar clienta';
  }
  if (mode === 'appointment') populateAppointmentOptions();
  if (mode === 'settings') populateWorkerSettings();
  const dateInput = document.querySelector('#appointment-form [name="date"]');
  if (mode === 'appointment' && dateInput) {
    const displayDateInput = prepareAppointmentDateField();
    displayDateInput.value = displayDate(selectedDate);
    displayDateInput.datePickerSetMonth?.(selectedDate);
    document.querySelector('.date-picker-popover')?.classList.remove('is-open');
    document.querySelector('.date-picker-popover')?.setAttribute('aria-hidden', 'true');
    const treatmentSelect = document.querySelector('#appointment-form [name="treatment"]');
    const workerSelect = document.querySelector('#appointment-form [name="worker"]');
    const timeInput = document.querySelector('#appointment-form [name="time"]');
    const updateSuggestedSlot = () => {
      const selectedWorkerId = workerSelect?.value;
      const durationMinutes = getTreatmentDuration(treatmentSelect?.value);
      const suggestedSlot = selectedWorkerId
        ? getAvailableSlots(selectedDate, selectedWorkerId, durationMinutes)[0]
        : getNextAvailableSlot(durationMinutes);
      if (suggestedSlot) {
        timeInput.value = suggestedSlot.time;
        if (!selectedWorkerId && workerSelect) workerSelect.value = suggestedSlot.workerId;
      }
    };
    if (treatmentSelect && treatmentSelect.dataset.availabilityListener !== 'true') {
      treatmentSelect.dataset.availabilityListener = 'true';
      treatmentSelect.addEventListener('change', updateSuggestedSlot);
    }
    if (workerSelect && workerSelect.dataset.availabilityListener !== 'true') {
      workerSelect.dataset.availabilityListener = 'true';
      workerSelect.addEventListener('change', updateSuggestedSlot);
    }
    updateSuggestedSlot();
  }
  modalBackdrop.classList.add('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
  window.setTimeout(() => modalBackdrop.querySelector('.entity-form:not(.is-hidden) input')?.focus(), 80);
}

function closeModal() {
  modalBackdrop.classList.remove('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

function showToast(message) {
  toast.querySelector('span').textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

function moveCalendar(amount) {
  selectedDate = addDays(selectedDate, amount);
  renderAllCalendarViews();
}

function selectCalendarDate(value) {
  const nextDate = new Date(`${value}T12:00:00`);
  if (Number.isNaN(nextDate.getTime())) return;
  selectedDate = nextDate;
  renderAllCalendarViews();
}

function toggleNotifications() {
  const popover = document.querySelector('#notification-popover');
  const isOpen = popover.classList.toggle('is-open');
  popover.setAttribute('aria-hidden', String(!isOpen));
}

function markNotificationsRead() {
  document.querySelector('.notification-button span')?.classList.add('is-read');
  document.querySelector('#notification-popover')?.classList.remove('is-open');
  showToast('Notificaciones marcadas como leidas.');
}

function toggleTopMenu() {
  const menu = document.querySelector('#menu-dropdown');
  const button = document.querySelector('[data-action="toggle-menu"]');
  const isOpen = menu.classList.toggle('is-open');
  menu.setAttribute('aria-hidden', String(!isOpen));
  button.setAttribute('aria-expanded', String(isOpen));
}

function closeTopMenu() {
  const menu = document.querySelector('#menu-dropdown');
  const button = document.querySelector('[data-action="toggle-menu"]');
  if (!menu || !button) return;
  menu.classList.remove('is-open');
  menu.setAttribute('aria-hidden', 'true');
  button.setAttribute('aria-expanded', 'false');
}

function openContextMenu(button) {
  document.querySelector('.context-menu')?.remove();
  const menu = document.createElement('div');
  const type = button.dataset.moreType;
  const name = button.dataset.moreName;
  menu.className = 'context-menu';
  menu.innerHTML = `<strong>${name}</strong><button data-context-action="edit"><i data-lucide="pencil"></i>Editar</button><button data-context-action="delete" class="danger-action"><i data-lucide="trash-2"></i>Eliminar</button>`;
  menu.dataset.moreType = type;
  menu.dataset.moreName = name;
  document.body.appendChild(menu);
  const bounds = button.getBoundingClientRect();
  menu.style.top = `${Math.min(bounds.bottom + 6, window.innerHeight - menu.offsetHeight - 12)}px`;
  menu.style.left = `${Math.max(12, bounds.right - menu.offsetWidth)}px`;
  refreshIcons();
}

function closeContextMenu() {
  document.querySelector('.context-menu')?.remove();
}

function openClientEditor(client) {
  openModal('client');
  activeClientEdit = client;
  const form = document.querySelector('#client-form');
  form.querySelector('[name="name"]').value = client.name;
  form.querySelector('[name="phone"]').value = client.phone || '';
  form.querySelector('[name="email"]').value = client.email || '';
  form.querySelector('[name="favorite"]').value = client.favoriteTreatment?.name || client.favorite || '';
  form.querySelector('[name="notes"]').value = client.notes || '';
  document.querySelector('#modal-title').textContent = 'Editar clienta';
  document.querySelector('#modal-intro').textContent = 'Actualiza los datos de tu directorio.';
  form.querySelector('.modal-submit').innerHTML = '<i data-lucide="save"></i>Guardar cambios';
  refreshIcons();
}

async function handleContextAction(actionButton) {
  const menu = actionButton.closest('.context-menu');
  const type = menu.dataset.moreType;
  const name = menu.dataset.moreName;
  if (actionButton.dataset.contextAction === 'delete') {
    try {
      if (type === 'client') {
        const index = clients.findIndex((client) => client.name === name);
        if (apiConnected && clients[index]?.id) await apiRequest(`/clientes/${clients[index].id}`, { method: 'DELETE' });
        if (index >= 0) clients.splice(index, 1);
        renderClients(document.querySelector('#client-search').value);
      }
      if (type === 'treatment') {
        const index = treatments.findIndex((treatment) => treatment.name === name);
        if (apiConnected && treatments[index]?.id) await apiRequest(`/tratamientos/${treatments[index].id}`, { method: 'DELETE' });
        if (index >= 0) treatments.splice(index, 1);
        renderTreatments();
      }
      if (type === 'appointment') {
        const index = appointments.findIndex((appointment) => appointment.client === name && appointment.date === dateKey(selectedDate));
        if (apiConnected && appointments[index]?.id) await apiRequest(`/citas/${appointments[index].id}`, { method: 'DELETE' });
        if (index >= 0) appointments.splice(index, 1);
        renderAllCalendarViews();
      }
    } catch (error) {
      showToast(`No se pudo eliminar ${name}.`);
      closeContextMenu();
      return;
    }
    showToast(`${name} eliminado correctamente.`);
  } else if (type === 'client') {
    const client = clients.find((item) => item.name === name);
    if (client) openClientEditor(client);
  } else {
    showToast(`Edicion de ${name} preparada para conectarla con la API.`);
  }
  closeContextMenu();
}

async function markAppointmentArrived() {
  const index = appointments.findIndex((item) => item.client === 'Andrea Ruiz' && item.date === dateKey(selectedDate));
  const appointment = appointments[index];
  if (!appointment) {
    showToast('No se encontro la cita de Andrea Ruiz.');
    return;
  }
  const wasCompleted = appointment.statusCode === 'COMPLETED';
  if (apiConnected && appointment.id) {
    try {
      const savedAppointment = await apiRequest(`/citas/${appointment.id}`, {
        method: 'PUT',
        body: JSON.stringify({ date: appointment.date, time: appointment.time, status: 'COMPLETED', customerId: appointment.customerId, treatmentId: appointment.treatmentId, workerId: appointment.workerId, notes: appointment.notes })
      });
      appointments.splice(index, 1, normalizeAppointment(savedAppointment));
    } catch (error) {
      showToast('No se pudo actualizar la cita en la base de datos.');
      return;
    }
  } else {
    appointment.statusCode = 'COMPLETED';
    appointment.state = 'done';
  }
  if (!wasCompleted) {
    const client = clients.find((item) => isAppointmentForClient(appointment, item));
    if (client) client.visits = (Number(client.visits) || 0) + 1;
    recordCompletedAppointmentRevenue(appointment);
  }
  syncClientStatuses();
  renderAllCalendarViews();
  renderClients(document.querySelector('#client-search').value);
  showToast('Andrea Ruiz marcada como presente.');
}

document.addEventListener('click', (event) => {
  const nav = event.target.closest('[data-view]');
  const viewTarget = event.target.closest('[data-view-target]');
  const calendarAction = event.target.closest('[data-calendar-action]');
  const filterButton = event.target.closest('[data-filter]');
  const workerFilter = event.target.closest('#agenda-worker-filter');
  const moreButton = event.target.closest('.more-button[data-more-type]');
  const contextAction = event.target.closest('[data-context-action]');
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (nav) showView(nav.dataset.view);
  if (viewTarget) showView(viewTarget.dataset.viewTarget);
  if (calendarAction) {
    if (calendarAction.dataset.calendarAction === 'previous') moveCalendar(-1);
    if (calendarAction.dataset.calendarAction === 'next') moveCalendar(1);
    if (calendarAction.dataset.calendarAction === 'today') { selectedDate = new Date(referenceDate); renderAllCalendarViews(); }
    if (calendarAction.dataset.calendarAction === 'select') selectCalendarDate(calendarAction.dataset.date);
  }
  if (filterButton) {
    agendaFilter = filterButton.dataset.filter;
    document.querySelectorAll('.filter-button').forEach((item) => item.classList.toggle('is-active', item === filterButton));
    renderAgenda();
  }
  if (workerFilter) {
    agendaWorkerFilter = workerFilter.value;
    renderAgenda();
  }
  if (action === 'new-appointment') openModal('appointment');
  if (action === 'view-agenda') showView('agenda');
  if (action === 'close-modal') closeModal();
  if (action === 'new-client') openModal('client');
  if (action === 'new-treatment') openModal('treatment');
  if (action === 'open-settings') openModal('settings');
  if (action === 'logout') showLogin();
  if (action === 'toggle-notifications') toggleNotifications();
  if (action === 'mark-notifications') markNotificationsRead();
  if (action === 'toggle-menu') toggleTopMenu();
  if (action === 'focus-search') { showView('clientes'); window.setTimeout(() => document.querySelector('#client-search')?.focus(), 100); }
  if (action === 'view-client') { showView('clientes'); showToast('Ficha de Andrea Ruiz abierta en el directorio.'); }
  if (action === 'mark-arrived') markAppointmentArrived();
  if (moreButton) openContextMenu(moreButton);
  if (contextAction) handleContextAction(contextAction);
  if (event.target === modalBackdrop) closeModal();
  if (!moreButton && !contextAction && !event.target.closest('.context-menu')) closeContextMenu();
  if (!event.target.closest('[data-action="toggle-menu"]') && !event.target.closest('.menu-dropdown')) closeTopMenu();
  if (!event.target.closest('.date-picker-field')) {
    document.querySelectorAll('.date-picker-popover.is-open').forEach((popover) => {
      popover.classList.remove('is-open');
      popover.setAttribute('aria-hidden', 'true');
    });
  }
  if (!event.target.closest('.notification-wrap') && !event.target.closest('.notification-popover')) document.querySelector('#notification-popover')?.classList.remove('is-open');
});

document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
loginForm.querySelectorAll('[name="role"]').forEach((input) => input.addEventListener('change', renderLoginWorkers));
loginForm.addEventListener('input', () => {
  loginError.hidden = true;
  loginError.textContent = '';
});
loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const worker = workers.find((item) => String(item.id) === formData.get('worker') && item.active !== false && item.role === formData.get('role'));
  if (!loginReady || !worker) {
    loginError.textContent = 'Selecciona un perfil activo para entrar al estudio.';
    loginError.hidden = false;
    return;
  }
  if (worker.role === 'ADMINISTRATOR' && formData.get('password') !== '123456') {
    loginError.textContent = 'La contraseña de administradora no es correcta.';
    loginError.hidden = false;
    loginForm.elements.password.focus();
    return;
  }
  currentWorkerId = worker.id;
  document.querySelector('.profile-row strong').textContent = worker.name;
  document.querySelector('.profile-row span').textContent = roleLabels[worker.role];
  document.querySelector('.profile-row .avatar').textContent = worker.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  const heading = document.querySelector('#dashboard-view .page-heading h1');
  heading.firstChild.textContent = `Buenos dias, ${worker.name.split(' ')[0]} `;
  selectedDate = new Date(referenceDate);
  agendaFilter = 'all';
  agendaWorkerFilter = 'all';
  agendaScopeWorkerId = null;
  document.querySelectorAll('.filter-button').forEach((button) => button.classList.toggle('is-active', button.dataset.filter === 'all'));
  renderWorkerFilter();
  renderAllCalendarViews();
  loginForm.elements.password.value = '';
  loginScreen.hidden = true;
  appShell.hidden = false;
  showView('dashboard');
  heading.setAttribute('tabindex', '-1');
  heading.focus();
});
document.querySelector('#client-search').addEventListener('input', (event) => renderClients(event.target.value));
document.querySelector('#appointment-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const client = formData.get('client');
  const treatment = formData.get('treatment');
  const workerId = formData.get('worker');
  const appointmentDate = parseDisplayDate(formData.get('date'));
  if (!appointmentDate) {
    showToast('Introduce una fecha valida con el formato DD/MM/AAAA.');
    return;
  }
  selectedDate = new Date(`${appointmentDate}T12:00:00`);
  const treatmentRecord = treatments.find((item) => item.name === treatment);
  const workerRecord = workers.find((item) => String(item.id) === String(workerId));
  const durationMinutes = getTreatmentDuration(treatment);
  if (!treatmentRecord || !workerRecord) {
    showToast('Selecciona un tratamiento y una trabajadora validos.');
    return;
  }
  if (!isAppointmentTimeAvailable(selectedDate, formData.get('time'), workerId, durationMinutes)) {
    showToast('Ese horario no tiene espacio para la duracion del tratamiento.');
    return;
  }
  if (apiConnected) {
    const customerRecord = clients.find((item) => item.name === client);
    if (!customerRecord) {
      showToast('Selecciona una clienta, un tratamiento y una trabajadora validos.');
      return;
    }
    try {
      const savedAppointment = await apiRequest('/citas', {
        method: 'POST',
        body: JSON.stringify({ date: appointmentDate, time: formData.get('time'), status: 'PENDING', customerId: customerRecord.id, treatmentId: treatmentRecord.id, workerId: workerRecord.id, notes: formData.get('notes') })
      });
      appointments.push(normalizeAppointment(savedAppointment));
    } catch (error) {
      showToast('No se pudo guardar la cita en la base de datos.');
      return;
    }
  } else {
    const worker = workers.find((item) => String(item.id) === String(workerId));
    appointments.push({ time: formData.get('time'), client, treatment, durationMinutes, duration: `${durationMinutes} min`, statusCode: 'PENDING', state: 'accent', date: appointmentDate, workerId, workerName: worker?.name || 'Sin asignar' });
  }
  if (isDateInCurrentWeek(appointmentDate)) {
    weeklyAppointmentsMetric += 1;
    sessionStorage.setItem('lume-weekly-appointments', String(weeklyAppointmentsMetric));
    renderDashboardMetrics();
  }
  closeModal();
  event.target.reset();
  showToast(`Cita de ${client} guardada correctamente.`);
  renderAllCalendarViews();
});

document.querySelector('#client-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const name = formData.get('name');
  const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  const favorite = formData.get('favorite');
  const favoriteTreatment = treatments.find((treatment) => treatment.name === favorite);
  const payload = { name, phone: formData.get('phone'), email: formData.get('email'), notes: formData.get('notes'), favoriteTreatmentId: favoriteTreatment?.id || null };
  const editingClient = activeClientEdit;
  if (editingClient) {
    const previousName = editingClient.name;
    try {
      if (apiConnected && editingClient.id) {
        const savedClient = await apiRequest(`/clientes/${editingClient.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        const updatedClient = normalizeClient(savedClient);
        Object.assign(updatedClient, { visits: editingClient.visits, last: editingClient.last, color: editingClient.color });
        clients.splice(clients.indexOf(editingClient), 1, updatedClient);
      } else {
        Object.assign(editingClient, { initials, name, phone: payload.phone, email: payload.email, notes: payload.notes, favorite: favorite || 'Sin definir', favoriteTreatmentId: favoriteTreatment?.id || null });
      }
      appointments.forEach((appointment) => {
        if (appointment.client === previousName || (editingClient.id && String(appointment.customerId) === String(editingClient.id))) appointment.client = name;
      });
    } catch (error) {
      showToast('No se pudo actualizar la clienta.');
      return;
    }
  } else if (apiConnected) {
    try {
      const savedClient = await apiRequest('/clientes', { method: 'POST', body: JSON.stringify(payload) });
      clients.unshift(normalizeClient(savedClient));
    } catch (error) {
      showToast('No se pudo guardar la clienta en la base de datos.');
      return;
    }
  } else {
    clients.unshift({ initials, name, phone: payload.phone, email: payload.email, notes: payload.notes, color: 'avatar-coral', last: 'Nueva', favorite: favorite || 'Sin definir', visits: 0, status: 'Nueva', statusClass: 'status-confirmed' });
  }
  if (!editingClient) {
    newClientsMetric += 1;
    sessionStorage.setItem('lume-new-clients-metric', String(newClientsMetric));
  }
  activeClientEdit = null;
  syncClientStatuses();
  closeModal();
  event.target.reset();
  renderClients(document.querySelector('#client-search').value);
  renderDashboardMetrics();
  showToast(editingClient ? `${name} actualizada correctamente.` : `${name} añadida al directorio.`);
});

document.querySelector('#treatment-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const name = formData.get('name');
  const durationMinutes = Number(formData.get('duration'));
  const price = Number(String(formData.get('price')).replace(',', '.'));
  if (apiConnected) {
    try {
      const savedTreatment = await apiRequest('/tratamientos', {
        method: 'POST',
        body: JSON.stringify({ name, description: formData.get('description'), durationMinutes, price, active: true })
      });
      treatments.push(normalizeTreatment(savedTreatment));
    } catch (error) {
      showToast('No se pudo guardar el tratamiento en la base de datos.');
      return;
    }
  } else {
    treatments.push({ icon: 'sparkles', name, description: formData.get('description'), durationMinutes, duration: `${durationMinutes} min`, priceValue: price, price: `${price} €` });
  }
  closeModal();
  event.target.reset();
  renderTreatments();
  showToast(`${name} añadido al catalogo.`);
});

document.querySelector('#settings-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const worker = workers.find((item) => String(item.id) === String(formData.get('workerId')));
  const role = formData.get('workerRole');
  if (role === 'ADMINISTRATOR' && formData.get('workerPassword') !== '123456') {
    showToast('Introduce la contraseña correcta para activar el rol de administradora.');
    return;
  }
  if (worker && role) {
    if (apiConnected && !String(worker.id).startsWith('local-')) {
      try {
        const savedWorker = await apiRequest(`/trabajadoras/${worker.id}`, {
          method: 'PUT',
          body: JSON.stringify({ name: worker.name, email: worker.email, role, active: worker.active })
        });
        Object.assign(worker, normalizeWorker(savedWorker));
      } catch (error) {
        showToast('No se pudo actualizar el rol en la base de datos.');
        return;
      }
    } else {
      worker.role = role;
    }
    if (worker.name === document.querySelector('.profile-row strong')?.textContent.trim()) {
      document.querySelector('.profile-row span').textContent = roleLabels[worker.role];
    }
    renderWorkerFilter();
    renderAllCalendarViews();
  }
  document.querySelector('.workspace-switcher strong').textContent = formData.get('studio');
  closeModal();
  showToast(worker ? `${worker.name}: ${roleLabels[worker.role]}. Configuracion guardada.` : 'Configuracion guardada correctamente.');
});

appointments.forEach((appointment) => {
  if (!appointment.date) appointment.date = dateKey(referenceDate);
  if (!appointment.statusCode) appointment.statusCode = appointment.status === 'Completada' ? 'COMPLETED' : appointment.status === 'Pendiente' ? 'PENDING' : appointment.status === 'Disponible' ? 'AVAILABLE' : 'CONFIRMED';
});
syncClientStatuses();
renderAllCalendarViews();
renderClients();
renderTreatments();
renderDashboardMetrics();
renderWorkerFilter();
refreshIcons();
setupSpanishValidation();
loadApiData();
