// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const clearCompleted = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');
const periodBtns = document.querySelectorAll('.period-btn');
const currentDate = document.getElementById('currentDate');
const prevDateBtn = document.getElementById('prevDate');
const nextDateBtn = document.getElementById('nextDate');
const weekView = document.getElementById('weekView');
const monthView = document.getElementById('monthView');
const taskModal = document.getElementById('taskModal');
const modalDate = document.getElementById('modalDate');
const modalTaskList = document.getElementById('modalTaskList');
const prioritySelect = document.getElementById('prioritySelect');
const categorySelect = document.getElementById('categorySelect');
const searchInput = document.getElementById('searchInput');
const darkModeToggle = document.getElementById('darkModeToggle');

// State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let currentPeriod = 'today';
let selectedDate = new Date();
let searchQuery = '';
let isDarkMode = localStorage.getItem('darkMode') === 'true';

// Initialize
init();

function init() {
    // Apply dark mode if enabled
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }

    displayDate();
    renderTasks();
    updateStats();

    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    clearCompleted.addEventListener('click', clearCompletedTasks);

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTasks();
    });

    darkModeToggle.addEventListener('click', () => {
        isDarkMode = !isDarkMode;
        document.body.classList.toggle('dark-mode');
        darkModeToggle.textContent = isDarkMode ? '☀️' : '🌙';
        localStorage.setItem('darkMode', isDarkMode);
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTasks();
        });
    });

    periodBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            periodBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentPeriod = e.target.dataset.period;

            // Reset to today when changing period
            if (currentPeriod !== 'today') {
                selectedDate = new Date();
            }

            displayDate();
            renderTasks();
            updateStats();
        });
    });

    prevDateBtn.addEventListener('click', () => {
        changeDate(-1);
    });

    nextDateBtn.addEventListener('click', () => {
        changeDate(1);
    });

    // Modal close
    const closeBtn = document.querySelector('.close');
    closeBtn.addEventListener('click', () => {
        taskModal.classList.remove('show');
    });

    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) {
            taskModal.classList.remove('show');
        }
    });
}

function displayDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

    if (currentPeriod === 'today') {
        currentDate.textContent = selectedDate.toLocaleDateString('ko-KR', options);
    } else if (currentPeriod === 'week') {
        const weekStart = getWeekStart(selectedDate);
        const weekEnd = getWeekEnd(selectedDate);
        currentDate.textContent = `${formatShortDate(weekStart)} - ${formatShortDate(weekEnd)}`;
    } else if (currentPeriod === 'month') {
        const monthYear = selectedDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' });
        currentDate.textContent = monthYear;
    } else {
        currentDate.textContent = 'All Tasks';
    }
}

function changeDate(direction) {
    if (currentPeriod === 'today') {
        selectedDate.setDate(selectedDate.getDate() + direction);
    } else if (currentPeriod === 'week') {
        selectedDate.setDate(selectedDate.getDate() + (direction * 7));
    } else if (currentPeriod === 'month') {
        selectedDate.setMonth(selectedDate.getMonth() + direction);
    }

    displayDate();
    renderTasks();
    updateStats();
}

function getWeekStart(date) {
    const day = date.getDay();
    const diff = date.getDate() - day;
    return new Date(date.getFullYear(), date.getMonth(), diff);
}

function getWeekEnd(date) {
    const start = getWeekStart(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return end;
}

function formatShortDate(date) {
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

function isSameDay(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

function isInWeek(taskDate, selectedDate) {
    const weekStart = getWeekStart(selectedDate);
    const weekEnd = getWeekEnd(selectedDate);
    return taskDate >= weekStart && taskDate <= weekEnd;
}

function isInMonth(taskDate, selectedDate) {
    return taskDate.getFullYear() === selectedDate.getFullYear() &&
           taskDate.getMonth() === selectedDate.getMonth();
}

function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString(),
        priority: prioritySelect.value,
        category: categorySelect.value,
        dueDate: null
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();

    taskInput.value = '';
    taskInput.focus();
}

function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
    updateStats();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Edit task:', task.text);
    if (newText !== null && newText.trim() !== '') {
        tasks = tasks.map(t =>
            t.id === id ? { ...t, text: newText.trim() } : t
        );
        saveTasks();
        renderTasks();
    }
}

function clearCompletedTasks() {
    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert('No completed tasks to clear!');
        return;
    }

    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

function renderTasks() {
    // Hide all views first
    taskList.style.display = 'none';
    weekView.style.display = 'none';
    monthView.style.display = 'none';
    emptyState.classList.remove('show');

    if (currentPeriod === 'week') {
        renderWeekView();
    } else if (currentPeriod === 'month') {
        renderMonthView();
    } else {
        renderDefaultView();
    }
}

function renderDefaultView() {
    taskList.innerHTML = '';
    taskList.style.display = 'block';

    let filteredTasks = tasks;

    // Filter by period
    if (currentPeriod !== 'all') {
        filteredTasks = filteredTasks.filter(task => {
            const taskDate = new Date(task.createdAt);

            if (currentPeriod === 'today') {
                return isSameDay(taskDate, selectedDate);
            }
            return true;
        });
    }

    // Filter by status
    if (currentFilter === 'active') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    // Filter by search query
    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task =>
            task.text.toLowerCase().includes(searchQuery)
        );
    }

    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
        taskList.style.display = 'none';
    } else {
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority || 'medium'}`;

            const taskDate = new Date(task.createdAt);
            const dateStr = taskDate.toLocaleDateString('ko-KR', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            const priorityBadge = `<span class="priority-badge priority-${task.priority || 'medium'}">${task.priority || 'medium'}</span>`;
            const categoryBadge = task.category ? `<span class="category-badge category-${task.category}">${task.category}</span>` : '';

            li.innerHTML = `
                <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}
                       onchange="toggleTask(${task.id})">
                <div class="task-content">
                    <div class="task-text-row">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        ${priorityBadge}
                        ${categoryBadge}
                    </div>
                    <span class="task-date">${dateStr}</span>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            `;

            taskList.appendChild(li);
        });
    }
}

function renderWeekView() {
    weekView.style.display = 'grid';
    weekView.innerHTML = '';

    const weekStart = getWeekStart(selectedDate);
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
        const currentDay = new Date(weekStart);
        currentDay.setDate(weekStart.getDate() + i);

        const dayTasks = tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return isSameDay(taskDate, currentDay);
        });

        const filteredDayTasks = dayTasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });

        const dayDiv = document.createElement('div');
        dayDiv.className = `week-day ${isSameDay(currentDay, today) ? 'today' : ''}`;

        let tasksHtml = '';
        filteredDayTasks.forEach(task => {
            tasksHtml += `
                <div class="week-task-item ${task.completed ? 'completed' : ''}"
                     onclick="toggleTask(${task.id})">
                    ${escapeHtml(task.text)}
                </div>
            `;
        });

        dayDiv.innerHTML = `
            <div class="week-day-header">
                <span class="week-day-name">${dayNames[currentDay.getDay()]}</span>
                <span class="week-day-date">${currentDay.getDate()}</span>
            </div>
            <div class="week-task-list">
                ${tasksHtml || '<div class="week-task-count">No tasks</div>'}
            </div>
            ${filteredDayTasks.length > 0 ? `<div class="week-task-count">${filteredDayTasks.length} task(s)</div>` : ''}
        `;

        weekView.appendChild(dayDiv);
    }
}

function renderMonthView() {
    monthView.style.display = 'block';
    monthView.innerHTML = '';

    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const calendar = document.createElement('div');
    calendar.className = 'month-calendar';

    // Day headers
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    dayNames.forEach(name => {
        const header = document.createElement('div');
        header.className = 'calendar-day-header';
        header.textContent = name;
        calendar.appendChild(header);
    });

    // Empty cells before first day
    for (let i = 0; i < startingDayOfWeek; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day other-month';
        calendar.appendChild(emptyDay);
    }

    const today = new Date();

    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDay = new Date(year, month, day);
        const dayTasks = tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            return isSameDay(taskDate, currentDay);
        });

        const filteredDayTasks = dayTasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });

        const dayDiv = document.createElement('div');
        dayDiv.className = `calendar-day ${isSameDay(currentDay, today) ? 'today' : ''}`;

        let dotsHtml = '';
        const maxDots = 5;
        filteredDayTasks.slice(0, maxDots).forEach(task => {
            dotsHtml += `<div class="task-dot ${task.completed ? 'completed' : ''}"></div>`;
        });

        dayDiv.innerHTML = `
            <div class="calendar-day-number">${day}</div>
            <div class="calendar-task-dots">${dotsHtml}</div>
            ${filteredDayTasks.length > 0 ? `<div class="calendar-task-count">${filteredDayTasks.length}</div>` : ''}
        `;

        dayDiv.addEventListener('click', () => showDayModal(currentDay));

        calendar.appendChild(dayDiv);
    }

    monthView.appendChild(calendar);
}

function showDayModal(date) {
    const dayTasks = tasks.filter(task => {
        const taskDate = new Date(task.createdAt);
        return isSameDay(taskDate, date);
    });

    const filteredDayTasks = dayTasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    modalDate.textContent = date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });

    modalTaskList.innerHTML = '';

    if (filteredDayTasks.length === 0) {
        document.querySelector('.modal-empty').style.display = 'block';
        modalTaskList.style.display = 'none';
    } else {
        document.querySelector('.modal-empty').style.display = 'none';
        modalTaskList.style.display = 'block';

        filteredDayTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority || 'medium'}`;

            const taskDate = new Date(task.createdAt);
            const timeStr = taskDate.toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit'
            });

            const priorityBadge = `<span class="priority-badge priority-${task.priority || 'medium'}">${task.priority || 'medium'}</span>`;
            const categoryBadge = task.category ? `<span class="category-badge category-${task.category}">${task.category}</span>` : '';

            li.innerHTML = `
                <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}
                       onchange="toggleTask(${task.id})">
                <div class="task-content">
                    <div class="task-text-row">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        ${priorityBadge}
                        ${categoryBadge}
                    </div>
                    <span class="task-date">${timeStr}</span>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            `;

            modalTaskList.appendChild(li);
        });
    }

    taskModal.classList.add('show');
}

function updateStats() {
    let filteredTasks = tasks;

    // Filter by period
    if (currentPeriod !== 'all') {
        filteredTasks = filteredTasks.filter(task => {
            const taskDate = new Date(task.createdAt);

            if (currentPeriod === 'today') {
                return isSameDay(taskDate, selectedDate);
            } else if (currentPeriod === 'week') {
                return isInWeek(taskDate, selectedDate);
            } else if (currentPeriod === 'month') {
                return isInMonth(taskDate, selectedDate);
            }
            return true;
        });
    }

    const activeTasks = filteredTasks.filter(task => !task.completed).length;
    taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''}`;
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
