'use strict';

const STORAGE_KEY = 'studyflow-demo-v1';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const makeId = () => (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
  ? globalThis.crypto.randomUUID()
  : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const defaultData = () => ({
  tasks: [
    { id: makeId(), title: 'Relire le cours de biologie', subject: 'Biologie', date: todayISO(), priority: 'Normale', duration: 30, done: false },
    { id: makeId(), title: 'Faire les exercices de mathématiques', subject: 'Mathématiques', date: todayISO(), priority: 'Haute', duration: 45, done: false },
    { id: makeId(), title: 'Préparer une fiche de vocabulaire', subject: 'Anglais', date: '', priority: 'Basse', duration: 20, done: true }
  ],
  exams: [
    { id: makeId(), subject: 'Histoire', date: dateAfter(8), notes: 'Réviser les chapitres 2 et 3.' },
    { id: makeId(), subject: 'Mathématiques', date: dateAfter(15), notes: 'Revoir les exercices.' }
  ]
});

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
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.exams)) throw new Error('Données invalides');
    return parsed;
  } catch (error) {
    console.warn('Impossible de lire les données sauvegardées :', error);
    return defaultData();
  }
}
let data = loadData();
let currentFilter = 'Toutes';
let toastTimer;

function saveData() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch (error) { showToast('Sauvegarde impossible : espace de stockage indisponible.'); }
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
}
function formatDate(value) {
  if (!value) return 'Sans date';
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat('fr-CH', { day: 'numeric', month: 'short' }).format(date);
}
function daysUntil(value) {
  const target = new Date(`${value}T00:00:00`);
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.round((target - now) / 86400000);
}
function showToast(message) {
  const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}
function switchView(view) {
  $$('.view').forEach(el => el.classList.toggle('active', el.id === `view-${view}`));
  $$('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function taskMarkup(task) {
  const priorityClass = task.priority.toLowerCase() === 'haute' ? 'haute' : task.priority.toLowerCase() === 'basse' ? 'basse' : '';
  return `<div class="task-row ${task.done ? 'completed' : ''}">
    <input class="task-check" type="checkbox" data-toggle-task="${task.id}" ${task.done ? 'checked' : ''} aria-label="Marquer ${escapeHTML(task.title)} comme terminée">
    <div class="task-main"><div class="task-title">${escapeHTML(task.title)}</div><div class="task-meta">${escapeHTML(task.subject || 'Sans matière')} · ${formatDate(task.date)} · ${Number(task.duration) || 0} min</div></div>
    <span class="priority ${priorityClass}">${escapeHTML(task.priority)}</span>
    <button class="delete-button" data-delete-task="${task.id}" aria-label="Supprimer la tâche">×</button>
  </div>`;
}
function renderTasks() {
  const upcoming = [...data.tasks].filter(t => !t.done).sort((a,b) => (a.date || '9999').localeCompare(b.date || '9999')).slice(0,4);
  $('#homeTaskList').innerHTML = upcoming.length ? upcoming.map(taskMarkup).join('') : '<div class="empty-state"><b>Tout est à jour !</b>Ajoute une tâche pour organiser la suite.</div>';
  const filtered = data.tasks.filter(t => currentFilter === 'Toutes' || (currentFilter === 'À faire' && !t.done) || (currentFilter === 'Terminées' && t.done));
  $('#allTaskList').innerHTML = filtered.length ? filtered.sort((a,b) => Number(a.done)-Number(b.done)).map(taskMarkup).join('') : '<div class="empty-state"><b>Aucune tâche ici.</b>Ajoute une tâche ou change le filtre.</div>';
  const done = data.tasks.filter(t => t.done).length;
  const total = data.tasks.length;
  const todo = total - done;
  const percent = total ? Math.round(done / total * 100) : 0;
  $('#statTodo').textContent = todo; $('#statDone').textContent = done; $('#statProgress').textContent = `${percent}%`;
  $('#ringPercent').textContent = `${percent}%`;
  $('#progressRing').style.background = `conic-gradient(#7566b8 ${percent * 3.6}deg, #eeeaf6 0deg)`;
  $('#progressCaption').textContent = total ? `${done} tâche${done > 1 ? 's' : ''} terminée${done > 1 ? 's' : ''} sur ${total}.` : 'Ajoute une tâche pour commencer.';
}
function renderExams() {
  const exams = [...data.exams].sort((a,b) => a.date.localeCompare(b.date));
  $('#statExams').textContent = exams.filter(e => daysUntil(e.date) >= 0).length;
  $('#examList').innerHTML = exams.length ? exams.map(exam => {
    const d = daysUntil(exam.date);
    const countdown = d < 0 ? 'Date passée' : d === 0 ? "C'est aujourd'hui" : d === 1 ? 'Dans 1 jour' : `Dans ${d} jours`;
    const date = new Date(`${exam.date}T12:00:00`);
    const month = new Intl.DateTimeFormat('fr-CH', { month: 'short' }).format(date).replace('.', '');
    return `<article class="exam-card"><button class="delete-button exam-delete" data-delete-exam="${exam.id}" aria-label="Supprimer cet examen">×</button><div class="exam-date"><span>${date.getDate()}<small>${escapeHTML(month)}</small></span></div><h3>${escapeHTML(exam.subject)}</h3><p>${escapeHTML(exam.notes || 'Aucune note ajoutée.')}</p><span class="exam-count">${countdown}</span></article>`;
  }).join('') : '<article class="panel empty-state"><b>Aucun examen enregistré.</b>Ajoute une date pour t’y préparer tranquillement.</article>';
}
function renderAll() { renderTasks(); renderExams(); }

$$('[data-view]').forEach(button => button.addEventListener('click', () => switchView(button.dataset.view)));
$$('[data-view-link]').forEach(button => button.addEventListener('click', () => switchView(button.dataset.viewLink)));
$$('[data-action="open-task"]').forEach(button => button.addEventListener('click', () => $('#taskDialog').showModal()));
$$('[data-action="open-exam"]').forEach(button => button.addEventListener('click', () => $('#examDialog').showModal()));
$$('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  currentFilter = button.dataset.filter;
  $$('[data-filter]').forEach(b => b.classList.toggle('selected', b === button)); renderTasks();
}));

document.addEventListener('change', (event) => {
  const toggle = event.target.closest('[data-toggle-task]');
  if (toggle) {
    const task = data.tasks.find(t => t.id === toggle.dataset.toggleTask);
    if (task) { task.done = toggle.checked; saveData(); renderAll(); showToast(task.done ? 'Tâche terminée. Bien joué !' : 'Tâche remise à faire.'); }
  }
});
document.addEventListener('click', (event) => {
  const deleteTask = event.target.closest('[data-delete-task]');
  const deleteExam = event.target.closest('[data-delete-exam]');
  if (deleteTask) {
    data.tasks = data.tasks.filter(t => t.id !== deleteTask.dataset.deleteTask); saveData(); renderAll(); showToast('Tâche supprimée.');
  }
  if (deleteExam) {
    data.exams = data.exams.filter(e => e.id !== deleteExam.dataset.deleteExam); saveData(); renderAll(); showToast('Examen supprimé.');
  }
});

$('#taskForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('#taskTitle').value.trim();
  if (!title) return;
  data.tasks.push({ id: makeId(), title, subject: $('#taskSubject').value.trim(), date: $('#taskDate').value, priority: $('#taskPriority').value, duration: Math.max(5, Math.min(600, Number($('#taskDuration').value) || 30)), done: false });
  saveData(); renderAll(); $('#taskDialog').close(); event.target.reset(); $('#taskDuration').value = 30; showToast('Tâche ajoutée.');
});
$('#examForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const subject = $('#examSubject').value.trim(), date = $('#examDate').value;
  if (!subject || !date) return;
  data.exams.push({ id: makeId(), subject, date, notes: $('#examNotes').value.trim() });
  saveData(); renderAll(); $('#examDialog').close(); event.target.reset(); showToast('Examen ajouté.');
});

// Focus timer
let selectedMinutes = 25, remainingSeconds = selectedMinutes * 60, timerInterval = null;
function displayTimer() {
  const min = Math.floor(remainingSeconds / 60), sec = remainingSeconds % 60;
  $('#timerDisplay').textContent = `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}
function stopTimer() { if (timerInterval) clearInterval(timerInterval); timerInterval = null; $('#timerStart').textContent = 'Démarrer'; }
$$('[data-minutes]').forEach(button => button.addEventListener('click', () => {
  stopTimer(); selectedMinutes = Number(button.dataset.minutes); remainingSeconds = selectedMinutes * 60;
  $$('[data-minutes]').forEach(b => b.classList.toggle('active', b === button));
  $('#focusLabel').textContent = selectedMinutes === 5 ? 'Petite pause' : 'Concentration'; $('#focusHint').textContent = 'Durée choisie : prends ce temps pour une seule activité.'; displayTimer();
}));
$('#timerStart').addEventListener('click', () => {
  if (timerInterval) { stopTimer(); return; }
  if (remainingSeconds <= 0) remainingSeconds = selectedMinutes * 60;
  $('#timerStart').textContent = 'Pause';
  timerInterval = setInterval(() => {
    remainingSeconds--; displayTimer();
    if (remainingSeconds <= 0) { stopTimer(); $('#focusHint').textContent = 'Session terminée. Prends une pause si tu en as besoin.'; showToast('Session terminée !'); }
  }, 1000);
});
$('#timerReset').addEventListener('click', () => { stopTimer(); remainingSeconds = selectedMinutes * 60; displayTimer(); $('#focusHint').textContent = 'Minuteur réinitialisé. Quand tu es prêt, démarre une nouvelle session.'; });

$('#exportData').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'studyflow-mes-donnees.json'; a.click(); URL.revokeObjectURL(url); showToast('Export téléchargé.');
});
$('#resetData').addEventListener('click', () => {
  if (!confirm('Effacer toutes les tâches et tous les examens de cette démo sur cet appareil ?')) return;
  data = { tasks: [], exams: [] }; saveData(); renderAll(); showToast('Démo réinitialisée.');
});

const now = new Date();
$('#todayLabel').textContent = new Intl.DateTimeFormat('fr-CH', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
renderAll(); displayTimer();

// Le service worker n'est actif que lorsque le site est servi en HTTPS ou sur localhost.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(err => console.warn('Service worker non enregistré :', err)));
}
