// State variables
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const searchInput = document.getElementById('searchInput');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const currentDateEl = document.getElementById('currentDate');

// Initialization
function init() {
    // Set current date
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);

    // Load from local storage
    loadTasks();
    renderTasks();

    // Event Listeners
    taskForm.addEventListener('submit', handleAddTask);
    clearCompletedBtn.addEventListener('click', handleClearCompleted);
    searchInput.addEventListener('input', renderTasks);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            document.querySelector('.filter-btn.active').classList.remove('active');
            btn.classList.add('active');

            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
}

function loadTasks() {
    const savedTasks = localStorage.getItem('premium_tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

function saveTasks() {
    localStorage.setItem('premium_tasks', JSON.stringify(tasks));
}

function handleAddTask(e) {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    const newTask = {
        id: Date.now().toString(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask); // Add to top
    saveTasks();
    taskInput.value = '';

    // If not on 'completed' filter, we want to see it
    if (currentFilter === 'completed') {
        document.querySelector('[data-filter="all"]').click();
    } else {
        renderTasks();
    }
}

function toggleComplete(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function handleClearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
}

function renderTasks() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    // Filter logic
    let filteredTasks = tasks.filter(task => {
        // First match search term
        if (searchTerm && !task.text.toLowerCase().includes(searchTerm)) {
            return false;
        }

        // Then match state filter
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    // Clear current list
    taskList.innerHTML = '';

    // Render list
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        if (tasks.length === 0) {
            emptyState.querySelector('h3').textContent = 'All caught up!';
            emptyState.querySelector('p').textContent = 'No tasks found. Add one above.';
        } else {
            emptyState.querySelector('h3').textContent = 'No matches found';
            emptyState.querySelector('p').textContent = 'Try adjusting your filters or search.';
        }
    } else {
        emptyState.classList.add('hidden');
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="custom-checkbox" 
                        onchange="toggleComplete('${task.id}')" 
                        ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="btn-delete" onclick="deleteTask('${task.id}')">
                    <i class='bx bx-trash'></i>
                </button>
            `;
            taskList.appendChild(li);
        });
    }

    updateStats();
}

function updateStats() {
    const activeTasks = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} remaining`;

    const completedTasks = tasks.filter(t => t.completed).length;
    clearCompletedBtn.style.visibility = completedTasks > 0 ? 'visible' : 'hidden';
}

// Utility to prevent XSS
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Expose functions to window since we are attaching inline onclicks for simplicity
window.toggleComplete = toggleComplete;
window.deleteTask = deleteTask;

// Boot
init();
