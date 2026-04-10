const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const taskList = document.getElementById('taskList');
const addTaskButton = document.getElementById('addTaskButton');
const clearCompletedButton = document.getElementById('clearCompletedButton');
const taskSummary = document.getElementById('taskSummary');
const lastUpdated = document.getElementById('lastUpdated');

let tasks = [];
let currentFilter = 'all';
let editingTaskId = null;

loadTasks();
renderTasks();

function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) {
        return;
    }

    tasks.push({ id: Date.now(), text: taskText, completed: false, dueDate: dueDateInput.value || '' });
    // renderTasks(); // Removed: centralized repeated render+save flow in refreshAfterMutation.
    // saveTasks(); // Removed: centralized repeated render+save flow in refreshAfterMutation.
    refreshAfterMutation();
    taskInput.value = '';
    dueDateInput.value = '';
}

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

function refreshAfterMutation() {
    renderTasks();
    saveTasks();
    updateLastUpdated();
}

function updateTaskById(taskId, updater) {
    tasks = tasks.map((task) => {
        if (task.id !== taskId) {
            return task;
        }
        return updater(task);
    });
}

function removeTaskById(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
}

function clearCompletedTasks() {
    // tasks = tasks.filter((task) => !task.completed); // Removed: centralized completed-task cleanup into a dedicated helper.
    tasks = tasks.filter((task) => !task.completed);
    refreshAfterMutation();
}

function formatDueDate(dueDate) {
    if (!dueDate) {
        return {
            text: 'No due date',
            className: 'no-due-date',
        };
    }

    const parsedDate = new Date(`${dueDate}T00:00:00`);
    if (Number.isNaN(parsedDate.getTime())) {
        return {
            text: 'No due date',
            className: 'no-due-date',
        };
    }

    return {
        text: ` (Due: ${parsedDate.toLocaleDateString()})`,
        className: 'due-date',
    };
}

function isOverdue(task) {
    if (task.completed || !task.dueDate) {
        return false;
    }

    const dueDate = new Date(`${task.dueDate}T00:00:00`);
    if (Number.isNaN(dueDate.getTime())) {
        return false;
    }

    const today = new Date();   // what is the use of new k
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
}

function updateTaskSummary() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter((task) => task.completed).length;
    const activeCount = totalCount - completedCount;
    const overdueCount = tasks.filter((task) => isOverdue(task)).length;

    if (!taskSummary) {
        return;
    }

    taskSummary.textContent = `Total: ${totalCount} | Active: ${activeCount} | Completed: ${completedCount} | Overdue: ${overdueCount}`;
    taskSummary.classList.toggle('has-overdue', overdueCount > 0);

    if (clearCompletedButton) {
        clearCompletedButton.disabled = completedCount === 0;
        clearCompletedButton.title = completedCount === 0 ? 'No completed tasks to clear' : 'Remove all completed tasks';
    }
}

function updateLastUpdated() {
    if (!lastUpdated) {
        return;
    }

    lastUpdated.textContent = `Last updated: ${new Date().toLocaleString()}`;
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
addTaskButton.addEventListener('click', addTask);

if (clearCompletedButton) {
    clearCompletedButton.addEventListener('click', clearCompletedTasks);
}

taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

dueDateInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

// Function to render the tasks based on the current filter.
function renderTasks() {
    taskList.innerHTML = '';    // Clear the existing list before re-rendering.
    updateTaskSummary();
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        const emptyItem = document.createElement('li');
        emptyItem.classList.add('empty-state');
        emptyItem.textContent = `No tasks in ${currentFilter} view.`;
        taskList.appendChild(emptyItem);
        return;
    }

    for (const task of filteredTasks) {
        const li = document.createElement('li');

        if (task.completed) {
            li.classList.add('completed');  // Add a class to style completed tasks (e.g., strikethrough).
        }

        if (isOverdue(task)) {
            li.classList.add('overdue');
        }

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => { //change event is used to detect when the checkbox state changes.
            // task.completed = !task.completed; // Removed: avoid direct mutation by using updateTaskById helper.
            updateTaskById(task.id, (currentTask) => ({
                ...currentTask, // Spread the existing task properties to create a new object.
                completed: !currentTask.completed,
            }));
            // renderTasks();
            // saveTasks(); // Removed: centralized repeated render+save flow in refreshAfterMutation.
            refreshAfterMutation();
        });

        const textSpan = document.createElement('span');
        textSpan.textContent = task.text;

        const dueDateSpan = document.createElement('span');
        const dueDateDisplay = formatDueDate(task.dueDate);
        // if (task.dueDate) { // Removed: centralized due-date branching in formatDueDate helper.
        //     dueDateSpan.classList.add('due-date');
        //     dueDateSpan.textContent = ` (Due: ${task.dueDate})`;
        // } else {
        //     dueDateSpan.classList.add('no-due-date');
        //     dueDateSpan.textContent = 'No due date';
        // }
        dueDateSpan.classList.add(dueDateDisplay.className);
        dueDateSpan.textContent = dueDateDisplay.text;
        textSpan.append(dueDateSpan);

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => {
            editingTaskId = task.id;
            renderTasks();
        });

        if (editingTaskId === task.id) {
            const editInput = document.createElement('input');
            editInput.type = 'text';
            editInput.value = task.text;

            const saveButton = document.createElement('button');
            saveButton.textContent = 'Save';
            const saveEdit = () => {
                const newText = editInput.value.trim();
                if (!newText) return; // Don't save if the input is empty.
                // task.text = newText; // Removed: avoid direct mutation by using updateTaskById helper.
                updateTaskById(task.id, (currentTask) => ({
                    ...currentTask,
                    text: newText,
                }));
                editingTaskId = null;
                refreshAfterMutation();
            };
            saveButton.addEventListener('click', saveEdit);
            const cancelButton = document.createElement('button');
            cancelButton.textContent = 'Cancel';
            const cancelEdit = () => {
                editingTaskId = null;
                renderTasks();
            };
            cancelButton.addEventListener('click', cancelEdit);

            editInput.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    saveEdit();
                }

                if (event.key === 'Escape') {
                    cancelEdit();
                }
            });
            li.appendChild(checkbox);
            li.appendChild(editInput);
            li.appendChild(saveButton);
            li.appendChild(cancelButton);
            // li.appendChild(button);
            taskList.appendChild(li);
            continue; // Skip the rest of the loop to avoid adding the edit and delete buttons again.
        }


        const button = document.createElement('button');
        button.textContent = 'Delete';
        button.addEventListener('click', () => {
            // tasks = tasks.filter(t => t.id !== task.id); // Removed: centralized deletion logic in removeTaskById helper.
            removeTaskById(task.id);
            refreshAfterMutation();
        });

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(editButton);
        li.appendChild(button);
        taskList.appendChild(li);
    }
};

// Event listeners for filter buttons.
const filterButtons = document.querySelectorAll('#all, #active, #completed');

function setActiveFilterButton(activeFilterId) {
    // filterButtons.forEach(btn => btn.classList.remove('active')); // Removed: moved into helper to reuse in click and initial state setup.
    filterButtons.forEach(btn => btn.classList.remove('active'));

    const activeButton = document.getElementById(activeFilterId);
    if (activeButton) {
        // button.classList.add('active'); // Removed: click-scope variable not available outside; helper applies class by id.
        activeButton.classList.add('active');
    }
}

function setFilter(nextFilter) {
    currentFilter = nextFilter;
    setActiveFilterButton(nextFilter);
    renderTasks();
}

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // filterButtons.forEach(btn => btn.classList.remove('active')); // Removed: centralized active button styling in setActiveFilterButton helper.
        // button.classList.add('active'); // Removed: centralized active button styling in setActiveFilterButton helper.
        // setActiveFilterButton(button.id); // Removed: centralized full filter flow in setFilter helper.
        // currentFilter = button.id; // Removed: centralized full filter flow in setFilter helper.
        // renderTasks(); // Removed: centralized full filter flow in setFilter helper.
        setFilter(button.id);
    });
});

// Set default active filter button on first load.
// const defaultFilterButton = document.getElementById(currentFilter); // Removed: helper now handles initial active state lookup.
// if (defaultFilterButton) { // Removed: helper now handles initial active state assignment.
//     defaultFilterButton.classList.add('active');
// }
setActiveFilterButton(currentFilter);

