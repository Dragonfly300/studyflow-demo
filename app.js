'use strict';

// StudyFlow 2.0 — no account, no payment, local-first demo.
// Keep the v1 storage key so existing demo data is preserved during the upgrade.
const STORAGE_KEY = 'studyflow-demo-v1';
const THEME_KEY = 'studyflow-theme-v2';
const REMINDER_KEY = 'studyflow-reminders-v2';
const REMINDER_LOG_KEY = 'studyflow-reminder-log-v2';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const makeId = () => (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
  ? globalThis.crypto.randomUUID()
  : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function dateAfter(days) {
  const d = new Date(); d.setDate(d.getDate() + days);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function defaultData() {
  return {
    version: 2,
    tasks: [
      { id: makeId(), title: 'Relire le cours de biologie', subject: 'Biologie', date: todayISO(), priority: 'Normale', duration: 30, done: false, completedAt: null },
      { id: makeId(), title: 'Faire les exercices de mathématiques', subject: 'Mathématiques', date: todayISO(), priority: 'Haute', duration: 45, done: false, completedAt: null },
      { id: makeId(), title: 'Préparer une fiche de vocabulaire', subject: 'Anglais', date: '', priority: 'Basse', duration: 20, done: true, completedAt: null }
    ],
    exams: [
      { id: makeId(), subject: 'Histoire', date: dateAfter(8), notes: 'Réviser les chapitres 2 et 3.' },
      { id: makeId(), subject: 'Mathématiques', date: dateAfter(15), notes: 'Revoir les exercices.' }
    ]
  };
}
function normalizeData(value) {
  if (!value || !Array.isArray(value.tasks) || !Array.isArray(value.exams)) throw new Error('Le fichier ne contient pas de tâches et d’examens valides.');
  const tasks = value.tasks.map((task) => {
    if (!task || typeof task.title !== 'string' || !task.title.trim()) return null;
    return {
      id: typeof task.id === 'string' && task.id ? task.id : makeId(),
      title: task.title.slice(0, 90),
      subject: typeof task.subject === 'string' ? task.subject.slice(0, 40) : '',
      date: typeof task.date === 'string' ? task.date : '',
      priority: ['Basse', 'Normale', 'Haute'].includes(task.priority) ? task.priority : 'Normale',
      duration: Math.max(5, Math.min(600, Number(task.duration) || 30)),
      done: Boolean(task.done),
      completedAt: typeof task.completedAt === 'string' ? task.completedAt : null
    };
  }).filter(Boolean);
  const exams = value.exams.map((exam) => {
    if (!exam || typeof exam.subject !== 'string' || !exam.subject.trim() || typeof exam.date !== 'string') return null;
    return {
      id: typeof exam.id === 'string' && exam.id ? exam.id : makeId(),
      subject: exam.subject.slice(0, 50),
      date: exam.date,
      notes: typeof exam.notes === 'string' ? exam.notes.slice(0, 250) : ''
    };
  }).filter(Boolean);
  return { version: 2, tasks, exams };
}
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = normalizeData(JSON.parse(raw));
    // Migration is intentionally non-destructive: existing v1 tasks and exams are retained.
    return parsed;
  } catch (error) {
    console.warn('Impossible de lire les données sauvegardées :', error);
    return defaultData();
  }
}
let data = loadData();
let currentFilter = 'Toutes';
let toastTimer = null;
let serviceWorkerRegistration = null;

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
function saveData(showStatus = true) {
  try {
    data.version = 2;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    const status = $('#saveStatus');
    if (status && showStatus) status.textContent = `Dernière sauvegarde locale : ${new Intl.DateTimeFormat('fr-CH', { hour: '2-digit', minute: '2-digit' }).format(new Date())}`;
  } catch (error) {
    console.warn('Sauvegarde locale impossible :', error);
    showToast('Sauvegarde impossible. Exporte tes données et vérifie le stockage du navigateur.');
  }
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
}
function formatDate(value, includeYear = false) {
  if (!value) return 'Sans date';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return 'Date invalide';
  return new Intl.DateTimeFormat('fr-CH', { day: 'numeric', month: 'short', ...(includeYear ? { year: 'numeric' } : {}) }).format(date);
}
function daysUntil(value) {
  if (!value) return Infinity;
  const target = new Date(`${value}T00:00:00`);
  if (Number.isNaN(target.getTime())) return Infinity;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((target - now) / 86400000);
}
function switchView(view) {
  $$('.view').forEach((el) => el.classList.toggle('active', el.id === `view-${view}`));
  $$('[data-view]').forEach((el) => el.classList.toggle('active', el.dataset.view === view));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (view === 'parametres') updateSettingsUI();
}
function taskMarkup(task) {
  const priorityClass = task.priority.toLowerCase() === 'haute' ? 'haute' : task.priority.toLowerCase() === 'basse' ? 'basse' : '';
  const overdue = !task.done && task.date && daysUntil(task.date) < 0;
  const dueLabel = overdue ? 'En retard' : formatDate(task.date);
  return `<div class="task-row ${task.done ? 'completed' : ''} ${overdue ? 'overdue' : ''}">
    <input class="task-check" type="checkbox" data-toggle-task="${escapeHTML(task.id)}" ${task.done ? 'checked' : ''} aria-label="Marquer ${escapeHTML(task.title)} comme terminée">
    <div class="task-main"><div class="task-title">${escapeHTML(task.title)}</div><div class="task-meta">${escapeHTML(task.subject || 'Sans matière')} · ${escapeHTML(dueLabel)} · ${Number(task.duration) || 0} min</div></div>
    <span class="priority ${priorityClass}">${escapeHTML(task.priority)}</span>
    <button class="delete-button" data-delete-task="${escapeHTML(task.id)}" aria-label="Supprimer la tâche" title="Supprimer">×</button>
  </div>`;
}
function renderTasks() {
  const upcoming = [...data.tasks].filter((task) => !task.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')).slice(0, 4);
  $('#homeTaskList').innerHTML = upcoming.length ? upcoming.map(taskMarkup).join('') : '<div class="empty-state"><b>Tout est à jour !</b>Ajoute une tâche pour organiser la suite.</div>';
  const filtered = data.tasks.filter((task) => currentFilter === 'Toutes' || (currentFilter === 'À faire' && !task.done) || (currentFilter === 'Terminées' && task.done));
  $('#allTaskList').innerHTML = filtered.length ? filtered.sort((a, b) => Number(a.done) - Number(b.done) || (a.date || '9999').localeCompare(b.date || '9999')).map(taskMarkup).join('') : '<div class="empty-state"><b>Aucune tâche ici.</b>Ajoute une tâche ou change le filtre.</div>';
  const done = data.tasks.filter((task) => task.done).length;
  const total = data.tasks.length;
  const todo = total - done;
  const percent = total ? Math.round(done / total * 100) : 0;
  $('#statTodo').textContent = todo;
  $('#statDone').textContent = done;
  $('#statProgress').textContent = `${percent}%`;
  $('#ringPercent').textContent = `${percent}%`;
  $('#progressRing').style.background = `conic-gradient(var(--purple) ${percent * 3.6}deg, var(--ring-rest) 0deg)`;
  $('#progressCaption').textContent = total ? `${done} tâche${done > 1 ? 's' : ''} terminée${done > 1 ? 's' : ''} sur ${total}.` : 'Ajoute une tâche pour commencer.';
  renderWeeklyActivity();
}
function renderWeeklyActivity() {
  const host = $('#weeklyActivity');
  if (!host) return;
  const today = new Date();
  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date(today); day.setDate(today.getDate() - offset); day.setHours(0, 0, 0, 0);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    const count = data.tasks.filter((task) => task.done && task.completedAt && task.completedAt.slice(0, 10) === key).length;
    days.push({ label: new Intl.DateTimeFormat('fr-CH', { weekday: 'short' }).format(day).replace('.', ''), count });
  }
  const max = Math.max(1, ...days.map((day) => day.count));
  host.innerHTML = days.map((day) => `<div class="week-day"><div class="week-bar-track"><div class="week-bar" style="height:${Math.max(5, day.count / max * 100)}%" title="${day.count} tâche${day.count > 1 ? 's' : ''}"></div></div><strong>${day.count}</strong><small>${escapeHTML(day.label)}</small></div>`).join('');
  const total = days.reduce((sum, day) => sum + day.count, 0);
  $('#weeklyCaption').textContent = total ? `${total} tâche${total > 1 ? 's' : ''} terminée${total > 1 ? 's' : ''} au cours des sept derniers jours.` : 'Tes tâches terminées cette semaine apparaîtront ici.';
}
function renderExams() {
  const exams = [...data.exams].sort((a, b) => a.date.localeCompare(b.date));
  $('#statExams').textContent = exams.filter((exam) => daysUntil(exam.date) >= 0).length;
  $('#examList').innerHTML = exams.length ? exams.map((exam) => {
    const d = daysUntil(exam.date);
    const countdown = d < 0 ? 'Date passée' : d === 0 ? "C'est aujourd'hui" : d === 1 ? 'Dans 1 jour' : `Dans ${d} jours`;
    const date = new Date(`${exam.date}T12:00:00`);
    const month = Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-CH', { month: 'short' }).format(date).replace('.', '');
    return `<article class="exam-card"><button class="delete-button exam-delete" data-delete-exam="${escapeHTML(exam.id)}" aria-label="Supprimer cet examen" title="Supprimer">×</button><div class="exam-date"><span>${Number.isNaN(date.getTime()) ? '—' : date.getDate()}<small>${escapeHTML(month)}</small></span></div><h3>${escapeHTML(exam.subject)}</h3><p>${escapeHTML(exam.notes || 'Aucune note ajoutée.')}</p><span class="exam-count">${escapeHTML(countdown)}</span></article>`;
  }).join('') : '<article class="panel empty-state"><b>Aucun examen enregistré.</b>Ajoute une date pour t’y préparer tranquillement.</article>';
}
function renderAll() { renderTasks(); renderExams(); }

// Navigation and dialogs
$$('[data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
$$('[data-view-link]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.viewLink)));
$$('[data-action="open-task"]').forEach((button) => button.addEventListener('click', () => $('#taskDialog').showModal()));
$$('[data-action="open-exam"]').forEach((button) => button.addEventListener('click', () => $('#examDialog').showModal()));
$$('[data-close]').forEach((button) => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
$$('[data-filter]').forEach((button) => button.addEventListener('click', () => {
  currentFilter = button.dataset.filter;
  $$('[data-filter]').forEach((item) => item.classList.toggle('selected', item === button));
  renderTasks();
}));

document.addEventListener('change', (event) => {
  const toggle = event.target.closest('[data-toggle-task]');
  if (!toggle) return;
  const task = data.tasks.find((item) => item.id === toggle.dataset.toggleTask);
  if (task) {
    task.done = toggle.checked;
    task.completedAt = task.done ? new Date().toISOString() : null;
    saveData(); renderAll();
    showToast(task.done ? 'Tâche terminée. Bien joué !' : 'Tâche remise à faire.');
  }
});
document.addEventListener('click', (event) => {
  const deleteTask = event.target.closest('[data-delete-task]');
  const deleteExam = event.target.closest('[data-delete-exam]');
  if (deleteTask) {
    data.tasks = data.tasks.filter((task) => task.id !== deleteTask.dataset.deleteTask);
    saveData(); renderAll(); showToast('Tâche supprimée.');
  }
  if (deleteExam) {
    data.exams = data.exams.filter((exam) => exam.id !== deleteExam.dataset.deleteExam);
    saveData(); renderAll(); showToast('Examen supprimé.');
  }
});
$('#taskForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('#taskTitle').value.trim();
  if (!title) return;
  data.tasks.push({ id: makeId(), title, subject: $('#taskSubject').value.trim(), date: $('#taskDate').value, priority: $('#taskPriority').value, duration: Math.max(5, Math.min(600, Number($('#taskDuration').value) || 30)), done: false, completedAt: null });
  saveData(); renderAll(); $('#taskDialog').close(); event.target.reset(); $('#taskDuration').value = 30; showToast('Tâche ajoutée.');
});
$('#examForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const subject = $('#examSubject').value.trim(), date = $('#examDate').value;
  if (!subject || !date) return;
  data.exams.push({ id: makeId(), subject, date, notes: $('#examNotes').value.trim() });
  saveData(); renderAll(); $('#examDialog').close(); event.target.reset(); showToast('Examen ajouté.');
});

// Theme settings
function getThemePreference() {
  try { return localStorage.getItem(THEME_KEY) || 'light'; } catch { return 'light'; }
}
function applyTheme(preference) {
  const effective = preference === 'system'
    ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : preference;
  document.documentElement.dataset.theme = effective;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', effective === 'dark' ? '#191827' : '#7566b8');
  const selector = $('#themeSelect'); if (selector) selector.value = preference;
  const toggle = $('#themeToggle'); if (toggle) {
    toggle.textContent = effective === 'dark' ? '☀' : '◐';
    toggle.setAttribute('aria-label', effective === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre');
    toggle.title = effective === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre';
  }
}
function setTheme(preference) {
  const allowed = ['light', 'dark', 'system'].includes(preference) ? preference : 'light';
  try { localStorage.setItem(THEME_KEY, allowed); } catch (error) { console.warn('Préférence de thème non sauvegardée.', error); }
  applyTheme(allowed);
}
$('#themeToggle').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
$('#themeSelect').addEventListener('change', (event) => setTheme(event.target.value));
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (getThemePreference() === 'system') applyTheme('system');
  });
}

// JSON backup export/import
function downloadJSON(object, filename) {
  const blob = new Blob([JSON.stringify(object, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportBackup() {
  downloadJSON({ app: 'StudyFlow', version: 2, exportedAt: new Date().toISOString(), tasks: data.tasks, exams: data.exams }, 'studyflow-sauvegarde.json');
  showToast('Sauvegarde téléchargée. Garde-la dans un endroit sûr.');
}
$('#exportData').addEventListener('click', exportBackup);
$('#backupExport').addEventListener('click', exportBackup);
$('#backupImport').addEventListener('change', async (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 2 * 1024 * 1024) throw new Error('Le fichier dépasse la limite de 2 Mo.');
    const imported = normalizeData(JSON.parse(await file.text()));
    if (!confirm(`Remplacer les données actuelles par ${imported.tasks.length} tâche(s) et ${imported.exams.length} examen(s) ? Exporte d’abord une sauvegarde si tu veux garder une copie.`)) return;
    data = imported; saveData(); renderAll(); showToast('Sauvegarde restaurée avec succès.');
  } catch (error) {
    showToast(`Import impossible : ${error.message || 'fichier invalide'}`);
  } finally {
    event.target.value = '';
  }
});
$('#resetData').addEventListener('click', () => {
  if (!confirm('Effacer toutes les tâches et tous les examens de cette démo sur cet appareil ? Cette action ne peut pas être annulée.')) return;
  data = { version: 2, tasks: [], exams: [] }; saveData(); renderAll(); showToast('Données réinitialisées.');
});

// Optional browser notifications. They are checked while the app is open; there is no remote push server.
function loadReminderSettings() {
  try { return { enabled: false, ...(JSON.parse(localStorage.getItem(REMINDER_KEY) || '{}')) }; }
  catch { return { enabled: false }; }
}
let reminderSettings = loadReminderSettings();
function saveReminderSettings() {
  try { localStorage.setItem(REMINDER_KEY, JSON.stringify(reminderSettings)); } catch (error) { console.warn('Paramètres de rappel non sauvegardés.', error); }
}
function updateSettingsUI() {
  const status = $('#reminderStatus');
  const support = $('#notificationSupport');
  const button = $('#enableReminders');
  if (!status || !support || !button) return;
  const supported = 'Notification' in window;
  if (!supported) {
    status.textContent = 'Notifications non disponibles';
    support.textContent = 'Ce navigateur ne propose pas les notifications web.';
    button.disabled = true; button.textContent = 'Indisponible';
    return;
  }
  const permission = Notification.permission;
  status.textContent = reminderSettings.enabled && permission === 'granted' ? 'Rappels activés' : 'Rappels désactivés';
  support.textContent = permission === 'denied' ? 'Autorisation refusée dans les réglages du navigateur.' : permission === 'granted' ? 'Autorisation accordée sur cet appareil.' : 'Le navigateur demandera ton autorisation.';
  button.disabled = false;
  button.textContent = reminderSettings.enabled && permission === 'granted' ? 'Désactiver les rappels' : 'Activer les rappels';
}
async function showBrowserNotification(title, body, tag) {
  try {
    if (serviceWorkerRegistration && serviceWorkerRegistration.showNotification) {
      await serviceWorkerRegistration.showNotification(title, { body, icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag, renotify: false });
    } else if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, tag });
    }
  } catch (error) { console.warn('Notification non affichée :', error); }
}
function readReminderLog() {
  try { return JSON.parse(localStorage.getItem(REMINDER_LOG_KEY) || '{}'); } catch { return {}; }
}
function writeReminderLog(log) {
  try { localStorage.setItem(REMINDER_LOG_KEY, JSON.stringify(log)); } catch { /* Optional convenience only. */ }
}
async function checkReminders() {
  if (!reminderSettings.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
  const today = todayISO();
  const log = readReminderLog();
  for (const task of data.tasks.filter((item) => !item.done && item.date === today)) {
    const key = `task:${task.id}:${today}`;
    if (!log[key]) {
      await showBrowserNotification('StudyFlow — tâche prévue aujourd’hui', task.title, key);
      log[key] = Date.now();
    }
  }
  for (const exam of data.exams.filter((item) => daysUntil(item.date) >= 0 && daysUntil(item.date) <= 1)) {
    const key = `exam:${exam.id}:${today}`;
    if (!log[key]) {
      const timing = daysUntil(exam.date) === 0 ? 'aujourd’hui' : 'demain';
      await showBrowserNotification('StudyFlow — examen proche', `${exam.subject} : ${timing}.`, key);
      log[key] = Date.now();
    }
  }
  writeReminderLog(log);
}
$('#enableReminders').addEventListener('click', async () => {
  if (!('Notification' in window)) { showToast('Les notifications ne sont pas disponibles dans ce navigateur.'); return; }
  if (reminderSettings.enabled && Notification.permission === 'granted') {
    reminderSettings.enabled = false; saveReminderSettings(); updateSettingsUI(); showToast('Rappels désactivés.'); return;
  }
  try {
    const permission = await Notification.requestPermission();
    reminderSettings.enabled = permission === 'granted';
    saveReminderSettings(); updateSettingsUI();
    if (reminderSettings.enabled) {
      showToast('Rappels activés sur cet appareil.');
      await showBrowserNotification('StudyFlow est prêt', 'Les rappels des tâches et examens proches sont activés lorsque l’application fonctionne.', 'studyflow-enabled');
      checkReminders();
    } else showToast('Autorisation non accordée. Tu peux la modifier dans les réglages du navigateur.');
  } catch (error) { showToast('Impossible d’activer les rappels dans ce navigateur.'); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
setInterval(() => { if (!document.hidden) checkReminders(); }, 30 * 60 * 1000);

// Focus timer uses an end timestamp so it remains accurate if the tab is backgrounded.
let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let timerEndAt = null;
let timerInterval = null;
function displayTimer() {
  const min = Math.floor(remainingSeconds / 60), sec = remainingSeconds % 60;
  $('#timerDisplay').textContent = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null; timerEndAt = null; $('#timerStart').textContent = 'Démarrer';
}
function tickTimer() {
  remainingSeconds = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000));
  displayTimer();
  if (remainingSeconds <= 0) {
    stopTimer();
    $('#focusHint').textContent = 'Session terminée. Prends une pause si tu en as besoin.';
    showToast('Session terminée !');
    if (reminderSettings.enabled && 'Notification' in window && Notification.permission === 'granted') showBrowserNotification('StudyFlow — session terminée', 'Bravo pour cette session. Pense à faire une pause.', 'focus-session-ended');
  }
}
$$('[data-minutes]').forEach((button) => button.addEventListener('click', () => {
  stopTimer(); selectedMinutes = Number(button.dataset.minutes); remainingSeconds = selectedMinutes * 60;
  $$('[data-minutes]').forEach((item) => item.classList.toggle('active', item === button));
  $('#focusLabel').textContent = selectedMinutes === 5 ? 'Petite pause' : 'Concentration';
  $('#focusHint').textContent = 'Durée choisie : prends ce temps pour une seule activité.';
  displayTimer();
}));
$('#timerStart').addEventListener('click', () => {
  if (timerInterval) { remainingSeconds = Math.max(0, Math.ceil((timerEndAt - Date.now()) / 1000)); stopTimer(); displayTimer(); return; }
  if (remainingSeconds <= 0) remainingSeconds = selectedMinutes * 60;
  timerEndAt = Date.now() + remainingSeconds * 1000;
  $('#timerStart').textContent = 'Pause';
  timerInterval = setInterval(tickTimer, 250);
});
$('#timerReset').addEventListener('click', () => {
  stopTimer(); remainingSeconds = selectedMinutes * 60; displayTimer();
  $('#focusHint').textContent = 'Minuteur réinitialisé. Quand tu es prêt, démarre une nouvelle session.';
});

// Initial render and service worker registration
const now = new Date();
$('#todayLabel').textContent = new Intl.DateTimeFormat('fr-CH', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
applyTheme(getThemePreference());
renderAll(); displayTimer(); updateSettingsUI();
saveData(false);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', async () => {
    try {
      serviceWorkerRegistration = await navigator.serviceWorker.register('./service-worker.js');
      checkReminders();
    } catch (error) { console.warn('Service worker non enregistré :', error); }
  });
} else {
  checkReminders();
}
