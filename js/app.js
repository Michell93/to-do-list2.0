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
  setInterval(updateRemainingTimes, 60000);

  // Carrega preferência de tema
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    toggleThemeBtn.textContent = "🌙";
  } else {
    toggleThemeBtn.textContent = "☀️";
  }
});

// Alternância de tema com ícone minimalista
toggleThemeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  toggleThemeBtn.textContent = isDark ? "🌙" : "☀️";
  localStorage.setItem("theme", isDark ? "dark" : "light");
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
    addTask(task);
    taskInput.value = "";
    taskTimeInput.value = "";
    showNotification(
      "Nova tarefa adicionada",
      `${task.text} às ${new Date(task.time).toLocaleString("pt-BR")}`,
    );

    // vibração leve em mobile
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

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

    // animação de destaque
    li.style.transition = "background 0.3s ease";
    li.style.background = task.done ? "#d4edda" : "#f9f9f9";
    setTimeout(() => {
      li.style.background = "#f9f9f9";
    }, 600);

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
    li.style.transition = "opacity 0.3s ease";
    li.style.opacity = "0";
    setTimeout(() => {
      li.remove();
      removeTask(task.id);
      updateUI();
      showNotification("Tarefa removida", task.text);
    }, 300);
  };

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(removeBtn);
  taskList.appendChild(li);

  // scroll suave até a nova tarefa
  li.scrollIntoView({ behavior: "smooth", block: "center" });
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
  taskCounter.textContent = `${pending} tarefa${pending !== 1 ? "s" : ""} pendente${pending !== 1 ? "s" : ""} de ${total}`;

  const completed = total - pending;
  const percent = total > 0 ? (completed / total) * 100 : 0;
  progressBar.style.width = `${percent}%`;
}

// --- Função de notificação local com som ---
function showNotification(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, {
      body: body,
      icon: "icons/icon-192.png",
    });

    // toca som junto com a notificação
    const audio = new Audio("sounds/notify.mp3"); // coloque um arquivo notify.mp3 na pasta sounds
    audio.play();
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
