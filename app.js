const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const addTaskButton = document.getElementById('addTaskButton');

let tasks = [];
let currentFilter = 'all';

loadTasks();
renderTasks();

function getFilteredTasks() {
    if (currentFilter === 'active') {
        return tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        return tasks.filter(task => task.completed);
    }
    return tasks;
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));   //how setItem works: It takes a key (in this case, 'tasks') and a value (the stringified version of the tasks array) and stores it in the browser's local storage.
}

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        try {   // to handle any potential errors that might occur during the parsing of the saved tasks. If the saved data is not valid JSON, it will catch the error and log it to the console instead of crashing the application.
            tasks = JSON.parse(saved);
        } catch (e) {
            console.error('Error parsing saved tasks:', e);
        }
    }
}


// Event listener for adding a new task when the "Add Task" button is clicked.
addTaskButton.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    if (taskText) {
        tasks.push({ id: Date.now(), text: taskText, completed: false });
        renderTasks();
        saveTasks();
        taskInput.value = '';
    }
});

// Function to render the tasks based on the current filter.
function renderTasks() {
    taskList.innerHTML = '';    // Clear the existing list before re-rendering.
    // tasks.forEach(task => {  // ForEach is a modern way to iterate.

    for (const task of getFilteredTasks()) {
        const li = document.createElement('li');

        if (task.completed) {
            li.classList.add('completed');  // Add a class to style completed tasks (e.g., strikethrough).
        }

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => { //change event is used to detect when the checkbox state changes.
            task.completed = !task.completed; // Toggle the completed status of the task.
            renderTasks();
            saveTasks();
        });
        const textSpan = document.createElement('span');
        textSpan.textContent = task.text;

        const button = document.createElement('button');
        button.textContent = 'Delete';
        button.addEventListener('click', () => {
            tasks = tasks.filter(t => t.id !== task.id);
            renderTasks();
            saveTasks();
        });

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(button);
        taskList.appendChild(li);
    }
};

// Event listeners for filter buttons.
const filterButtons = document.querySelectorAll('#all, #active, #completed');
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to the clicked button
        button.classList.add('active');
    });
});


filterButtons[0].addEventListener('click', () => {
    currentFilter = 'all';
    renderTasks();
});

filterButtons[1].addEventListener('click', () => {
    currentFilter = 'active';
    renderTasks();
});

filterButtons[2].addEventListener('click', () => {
    currentFilter = 'completed';
    renderTasks();
});

