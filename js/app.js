const taskInput = document.getElementById("taskInput");
const taskTimeInput = document.getElementById("taskTime");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const taskCounter = document.getElementById("taskCounter");
const progressBar = document.getElementById("progressBar");
const toggleThemeBtn = document.getElementById("toggleTheme");

// Solicita permissão para notificações
if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  setInterval(updateRemainingTimes, 60000); // atualiza contador a cada minuto

  // Carrega preferência de tema
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    toggleThemeBtn.textContent = "☀️ Modo Claro";
  }
});

// Alternância de tema
toggleThemeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  toggleThemeBtn.textContent = document.body.classList.contains("dark")
    ? "☀️ Modo Claro"
    : "🌙 Modo Escuro";

  // Salva preferência
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light",
  );
});

// Adicionar tarefa
addTaskBtn.addEventListener("click", () => {
  const taskText = taskInput.value.trim();
  const taskTime = taskTimeInput.value;

  if (taskText !== "" && taskTime !== "") {
    const task = {
      id: Date.now(),
      text: taskText,
      time: taskTime,
      done: false,
    };
    saveTask(task);
    addTask(task); // mostra imediatamente na tela
    taskInput.value = "";
    taskTimeInput.value = "";
    showNotification(
      "Nova tarefa adicionada",
      `${task.text} às ${new Date(task.time).toLocaleString("pt-BR")}`,
    );
    updateUI();
  }
});

function addTask(task) {
  const li = document.createElement("li");
  if (task.done) li.classList.add("done");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.onchange = () => {
    task.done = checkbox.checked;
    updateTask(task);
    li.classList.toggle("done", task.done);
    updateUI();
    if (task.done) {
      showNotification(
        "Tarefa concluída!",
        `${task.text} às ${new Date(task.time).toLocaleString("pt-BR")}`,
      );
    }
  };

  const span = document.createElement("span");
  span.textContent = `${task.text} - ${new Date(task.time).toLocaleString("pt-BR")}`;

  const remainingSpan = document.createElement("span");
  remainingSpan.classList.add("remaining");
  remainingSpan.textContent = timeRemaining(task.time);

  span.appendChild(remainingSpan);

  const removeBtn = document.createElement("button");
  removeBtn.textContent = "🗑️";
  removeBtn.onclick = () => {
    li.remove();
    removeTask(task.id);
    updateUI();
    showNotification("Tarefa removida", task.text);
  };

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(removeBtn);
  taskList.appendChild(li);
}

function saveTask(task) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateTask(updatedTask) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function removeTask(taskId) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.filter((t) => t.id !== taskId);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.sort((a, b) => new Date(a.time) - new Date(b.time));
  taskList.innerHTML = "";
  tasks.forEach((task) => addTask(task));
  updateUI();
}

clearCompletedBtn.addEventListener("click", () => {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.filter((t) => !t.done);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  loadTasks();
  showNotification(
    "Concluídas removidas",
    "Todas as tarefas concluídas foram apagadas",
  );
});

function updateUI() {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const pending = tasks.filter((t) => !t.done).length;
  const total = tasks.length;
  taskCounter.textContent = `${pending} tarefa${pending !== 1 ? "s" : ""} restante${pending !== 1 ? "s" : ""}`;

  const completed = total - pending;
  const percent = total > 0 ? (completed / total) * 100 : 0;
  progressBar.style.width = `${percent}%`;
}

// --- Função de notificação local ---
function showNotification(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, {
      body: body,
      icon: "icons/icon-192.png",
    });
  }
}

// --- Função para calcular tempo restante ---
function timeRemaining(taskTime) {
  const now = new Date();
  const target = new Date(taskTime);
  const diffMs = target - now;

  if (diffMs <= 0) return "já passou";

  const diffMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours > 0) {
    return `faltam ${hours}h${minutes > 0 ? minutes + "min" : ""}`;
  } else {
    return `faltam ${minutes}min`;
  }
}

// --- Atualiza todos os contadores de tempo a cada minuto ---
function updateRemainingTimes() {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const spans = document.querySelectorAll("li span .remaining");
  tasks.forEach((task, index) => {
    if (spans[index]) {
      spans[index].textContent = timeRemaining(task.time);
    }
  });
}
