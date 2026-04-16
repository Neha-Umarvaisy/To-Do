// 🌸 NEHAA — ULTRA ANIMATED SCRIPT

// ✅ FIX: Safe localStorage parsing
let tasks;
try {
  tasks = JSON.parse(localStorage.getItem('nehaaTasks')) || [];
} catch {
  tasks = [];
}

let currentFilter = 'all';
let isDark = localStorage.getItem('nehaaTheme') === 'dark';

const motivations = [
  "you're on fire! 🔥",
  "look at you go! 💅",
  "absolutely crushing it 💖",
  "unstoppable energy ✨",
  "queen behaviour 👑",
  "that's the spirit! 🌟",
  "keep slaying 💪",
  "so so proud of you 🥹",
  "you make it look easy 🌸",
];

const idleMotivations = [
  "let's get started! 🌟",
  "what's on your mind today? 💭",
  "ready when you are 🌸",
  "today's gonna be great! ✨",
];

// ============================================
// 🚀 INIT
// ============================================
window.addEventListener('DOMContentLoaded', () => {
  if (isDark) applyDark();
  setDate();
  spawnParticles();
  renderTasks();
  updateProgress();
});

// ✅ FIX: SERVICE WORKER REGISTRATION
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js')
      .then(() => console.log('SW registered'))
      .catch(err => console.log('SW error', err));
  });
}

function setDate() {
  const now = new Date();
  const opts = { weekday: 'long', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent =
    now.toLocaleDateString('en-US', opts);
}

// ============================================
// 🫧 PARTICLES
// ============================================
function spawnParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      bottom: -20px;
      width: ${6 + Math.random() * 8}px;
      height: ${6 + Math.random() * 8}px;
      background: ${['#ff7eb3','#c084fc','#f9a8d4','#a78bfa'][Math.floor(Math.random()*4)]};
      animation-delay: ${Math.random() * 8}s;
      animation-duration: ${5 + Math.random() * 6}s;
    `;
    container.appendChild(p);
  }
}

// ============================================
// 🌙 THEME TOGGLE
// ============================================
function toggleTheme() {
  isDark = !isDark;
  const btn = document.getElementById('themeToggle');

  if (isDark) {
    applyDark();
    btn.textContent = '☀️';
  } else {
    removeDark();
    btn.textContent = '🌙';
  }

  localStorage.setItem('nehaaTheme', isDark ? 'dark' : 'light');
}

function applyDark() {
  document.body.classList.add('dark');
  document.getElementById('app').classList.add('dark');
  document.getElementById('themeToggle').textContent = '☀️';
}

function removeDark() {
  document.body.classList.remove('dark');
  document.getElementById('app').classList.remove('dark');
}

// ============================================
// ➕ ADD TASK
// ============================================
function handleKey(e) {
  if (e.key === 'Enter') addTask();
}

function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  const priority = document.getElementById('prioritySelect').value;

  if (!text) return;

  const task = {
    id: Date.now(),
    text,
    priority,
    done: false,
    createdAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  };

  tasks.unshift(task);
  save();
  input.value = '';

  renderTasks();
  updateProgress();

  if (tasks.length === 1) smallConfetti();
}

// ============================================
// 🎯 TOGGLE DONE
// ============================================
function toggleDone(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;
  save();
  renderTasks();
  updateProgress();

  if (task.done) {
    if (typeof confetti === 'function') {
      smallConfetti();
    }
  }
}

// ============================================
// 🗑️ DELETE TASK
// ============================================
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  renderTasks();
  updateProgress();
}

function clearDone() {
  tasks = tasks.filter(t => !t.done);
  save();
  renderTasks();
  updateProgress();
}

// ============================================
// 🔍 FILTER (FIXED SAFE)
// ============================================
function filterTasks(filter, btn = null) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderTasks();
}

function getFiltered() {
  if (currentFilter === 'active') return tasks.filter(t => !t.done);
  if (currentFilter === 'done') return tasks.filter(t => t.done);
  return tasks;
}

// ============================================
// 🎨 RENDER
// ============================================
function renderTasks() {
  const list = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const filtered = getFiltered();

  list.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
  }

  filtered.forEach((task, i) => {
    const li = document.createElement('li');
    li.dataset.id = task.id;
    li.className = `${task.priority}${task.done ? ' done' : ''}`;

    li.innerHTML = `
      <div class="task-content">
        <div class="task-checkbox">${task.done ? '✓' : ''}</div>
        <span class="task-text">${escapeHTML(task.text)}</span>
      </div>
      <div class="task-meta">
        <span class="task-time">${task.createdAt}</span>
        <button class="delete-btn">✕</button>
      </div>
    `;

    // ✅ FIXED CLICK HANDLING
    const checkbox = li.querySelector('.task-checkbox');
    const deleteBtn = li.querySelector('.delete-btn');

    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDone(task.id);
    });

    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    });

    list.appendChild(li);
  });
}

function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ============================================
// 📊 PROGRESS
// ============================================
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById('progressBar').style.width = `${pct}%`;
  document.getElementById('progressPercent').textContent = `${pct}%`;

  const motEl = document.getElementById('motivation');
  motEl.textContent = total === 0 ? "let's get started! 🌟" : `${done}/${total} done`;
}

// ============================================
// 🎉 CONFETTI SAFE
// ============================================
function smallConfetti() {
  if (typeof confetti !== 'function') return;
  confetti({ particleCount: 60, spread: 70 });
}

// ============================================
// 💾 SAVE
// ============================================
function save() {
  localStorage.setItem('nehaaTasks', JSON.stringify(tasks));
}