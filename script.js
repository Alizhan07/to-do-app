// ---------- DOM ----------
const registerBox = document.getElementById("register");
const loginBox = document.getElementById("login");
const app = document.getElementById("app");
const parentPanel = document.getElementById("parentPanel");
const childrenList = document.getElementById("childrenList");
const parentBtn = document.getElementById("parentBtn");
const logoutBtn = document.getElementById("logoutBtn");
const status = document.getElementById("status");

const loginName = document.getElementById("loginName");
const loginPass = document.getElementById("loginPass");
const regName = document.getElementById("regName");
const regPass = document.getElementById("regPass");

const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const taskInput = document.getElementById("taskInput");
const timeInput = document.getElementById("timeInput");
const counter = document.getElementById("counter");
const weeklyReport = document.getElementById("weeklyReport");

// ---------- DATA ----------
let users = JSON.parse(localStorage.getItem("users")) || {};
let currentUser = null;
let isParent = false;
let selectedDate = new Date().toISOString().split("T")[0];

dateInput.value = selectedDate;

// ---------- UPDATE USER LIST ----------
function updateUserList() {
    loginName.innerHTML = "";
    Object.keys(users).forEach(name => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        loginName.appendChild(opt);
    });
}
updateUserList();

// ---------- REGISTER ----------
function register() {
    const name = regName.value.trim();
    const pass = regPass.value.trim();

    if (!name || !pass) return alert("Введите имя и пароль");
    if (users[name]) return alert("Такое имя уже есть");

    users[name] = { password: pass, tasks: {} };
    saveUsers();
    updateUserList();

    regName.value = "";
    regPass.value = "";
    alert("Ребёнок зарегистрирован");
}

// ---------- LOGIN ----------
function login() {
    const name = loginName.value;
    const pass = loginPass.value;

    if (!users[name] || users[name].password !== pass) {
        return alert("Неверное имя или пароль");
    }

    currentUser = name;
    isParent = false;
    status.textContent = `👶 ${name}`;
    openApp();
}

// ---------- PARENT ----------
parentBtn.onclick = () => {
    const pass = prompt("Пароль родителя:");
    if (pass !== "2026") return alert("Неверный пароль");

    isParent = true;
    parentPanel.style.display = "block";
    registerBox.style.display = "none";
    loginBox.style.display = "none";
    parentBtn.style.display = "none";
    logoutBtn.style.display = "block";
    childrenList.innerHTML = "";

    Object.keys(users).forEach(name => {
        const div = document.createElement("div");
        div.style.display = "flex";
        div.style.gap = "6px";

        const btn = document.createElement("button");
        btn.textContent = name;
        btn.onclick = () => {
            currentUser = name;
            status.textContent = `👨‍👩‍👧 Просмотр: ${name}`;
            openApp();
        };

        const del = document.createElement("button");
        del.textContent = "❌";
        del.onclick = () => deleteChild(name);

        div.appendChild(btn);
        div.appendChild(del);
        childrenList.appendChild(div);
    });
};

// ---------- DELETE CHILD ----------
function deleteChild(name) {
    if (!confirm(`Удалить ${name}? Все данные будут потеряны.`)) return;

    delete users[name];
    saveUsers();
    updateUserList();
    parentPanel.style.display = "none";
    alert("Ребёнок удалён");
}

// ---------- OPEN APP ----------
function openApp() {
    registerBox.style.display = "none";
    loginBox.style.display = "none";
    parentPanel.style.display = "none";
    parentBtn.style.display = "none";
    app.style.display = "block";
    logoutBtn.style.display = "block";
    loadTasks();
}

// ---------- LOGOUT ----------
logoutBtn.onclick = () => location.reload();

// ---------- TASKS ----------
function loadTasks() {
    const tasks = users[currentUser].tasks[selectedDate] || [];
    renderTasks(tasks);
}

dateInput.onchange = () => {
    selectedDate = dateInput.value;
    loadTasks();
};

function addTask() {
    if (isParent) return;

    if (!taskInput.value || !timeInput.value) return;

    const tasks = users[currentUser].tasks[selectedDate] || [];
    tasks.push({ text: taskInput.value, time: timeInput.value, completed: false });
    users[currentUser].tasks[selectedDate] = tasks;
    saveUsers();
    renderTasks(tasks);

    taskInput.value = "";
    timeInput.value = "";
}

function toggleTask(i) {
    if (isParent) return;
    const tasks = users[currentUser].tasks[selectedDate];
    tasks[i].completed = !tasks[i].completed;
    saveUsers();
    renderTasks(tasks);
}

function deleteTask(i) {
    if (isParent) return;
    const tasks = users[currentUser].tasks[selectedDate];
    tasks.splice(i, 1);
    saveUsers();
    renderTasks(tasks);
}

// ---------- RENDER ----------
function renderTasks(tasks) {
    taskList.innerHTML = "";
    let done = 0;

    tasks.forEach((t, i) => {
        if (t.completed) done++;
        taskList.innerHTML += `
        <li>
            <span onclick="toggleTask(${i})" class="${t.completed ? "completed" : ""}">
                ${t.time} — ${t.text}
            </span>
            ${!isParent ? `<button onclick="deleteTask(${i})">X</button>` : ""}
        </li>`;
    });

    counter.textContent = `Выполнено: ${done} / ${tasks.length}`;
    weeklyReport.textContent = `За день выполнено: ${done}`;
}

// ---------- SAVE ----------
function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}
