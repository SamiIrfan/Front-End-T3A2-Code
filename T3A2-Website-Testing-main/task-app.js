(function () {
    // Use shared task data and the current page's renderer for task operations.
    var app = window.BSDCApp;
    var pageScript = window.BSDCPage || {};

    if (!app) {
        return;
    }

    // Track task state needed by the editor and delete confirmation dialogs.
    var tasks = app.getTasks();
    var completionDays = app.getCompletionDays();
    var editingTaskId = null;
    var pendingTaskId = null;
    var deleteAllTasksPending = false;

    function render() {
        // Refresh the badge and delegate page-specific task display to its renderer.
        app.updateNotificationCount();
        if (pageScript.render) {
            pageScript.render(app);
        }
    }

    function saveTasks() {
        // Store task changes centrally, then redraw the current page's task view.
        app.saveTasks();
        render();
    }

    app.render = render;

    // Reuse the same form for creating a task and editing an existing one.
    function openTaskDialog(task) {
        var form = document.getElementById("task-form");
        editingTaskId = task ? task.id : null;

        if (!form) {
            return;
        }

        form.reset();
        document.getElementById("task-dialog-title").textContent = task ? "Edit your task" : "Create a task";
        document.getElementById("task-dialog-description").textContent =
            task ? "Change the information in your task" : "Add a new task to your study plan";
        document.getElementById("task-submit").textContent = task ? "Change" : "Add Task";

        if (task) {
            document.getElementById("name").value = task.name;
            document.getElementById("task-subject").value = task.subject;
            document.getElementById("date").value = task.dueDate;
            document.getElementById("task-time").value = task.dueTime;
            document.getElementById("priority").value = task.priority;
        }

        document.getElementById("dialog").showModal();
    }

    function askToDelete(task) {
        // Remember the selected task (or clear-all action) until confirmation.
        pendingTaskId = task ? task.id : null;
        deleteAllTasksPending = !task;
        document.getElementById("confirm-title").textContent =
            task ? "Deleting your task" : "Deleting all your tasks";
        document.getElementById("confirm-description").textContent = task ?
            "Are you sure you want to delete your “" + task.name + "” task?" :
            "Are you sure you want to delete all your tasks?";
        document.getElementById("dialog-confirm").showModal();
    }

    // Delegate clicks so controls in task rows continue working after rerendering.
    document.addEventListener("click", function (event) {
        var createButton = event.target.closest("[data-create-task]");
        var editButton;
        var deleteButton;

        if (createButton) {
            openTaskDialog();
            return;
        }

        editButton = event.target.closest("[data-edit]");
        if (editButton) {
            openTaskDialog(tasks.filter(function (task) {
                return task.id === editButton.dataset.edit;
            })[0]);
            return;
        }

        deleteButton = event.target.closest("[data-delete]");
        if (deleteButton) {
            askToDelete(tasks.filter(function (task) {
                return task.id === deleteButton.dataset["delete"];
            })[0]);
        }
    });

    // Save completion changes and record the date for the dashboard's streak calculation.
    document.addEventListener("change", function (event) {
        var toggle = event.target.closest("[data-toggle]");
        var task;
        var today;

        if (!toggle) {
            return;
        }

        task = tasks.filter(function (item) {
            return item.id === toggle.dataset.toggle;
        })[0];
        if (task) {
            task.completed = toggle.checked;
            if (toggle.checked) {
                today = app.dateKey(new Date());
                if (completionDays.indexOf(today) === -1) {
                    completionDays.push(today);
                    localStorage.setItem(
                        app.getCompletionDaysStorageKey(),
                        JSON.stringify(completionDays)
                    );
                }
            }
            saveTasks();
        }
    });

    // Submit validated form data to either update the selected task or create a new one.
    var taskForm = document.getElementById("task-form");
    if (taskForm) {
        taskForm.addEventListener("submit", function (event) {
            var formData;
            var taskData;
            var taskToEdit;
            var i;

            event.preventDefault();
            formData = new FormData(event.currentTarget);
            taskData = {
                name: formData.get("name"),
                subject: formData.get("subject"),
                dueDate: formData.get("dueDate"),
                dueTime: formData.get("dueTime"),
                priority: formData.get("priority")
            };

            if (editingTaskId) {
                for (i = 0; i < tasks.length; i++) {
                    if (tasks[i].id === editingTaskId) {
                        taskToEdit = tasks[i];
                        break;
                    }
                }
                if (taskToEdit) {
                    taskToEdit.name = taskData.name;
                    taskToEdit.subject = taskData.subject;
                    taskToEdit.dueDate = taskData.dueDate;
                    taskToEdit.dueTime = taskData.dueTime;
                    taskToEdit.priority = taskData.priority;
                }
            } else {
                tasks.push({
                    id: window.crypto && window.crypto.randomUUID ?
                        window.crypto.randomUUID() : new Date().getTime() + "-" + Math.random(),
                    name: taskData.name,
                    subject: taskData.subject,
                    dueDate: taskData.dueDate,
                    dueTime: taskData.dueTime,
                    priority: taskData.priority,
                    completed: false
                });
            }

            document.getElementById("dialog").close();
            saveTasks();
        });
    }

    // Close the editor from either its close icon or cancel button.
    document.querySelectorAll("[data-close-dialog]").forEach(function (button) {
        button.addEventListener("click", function () {
            document.getElementById("dialog").close();
        });
    });

    // Apply a confirmed deletion to one task or to the whole task list.
    var confirmYes = document.getElementById("confirm-yes");
    if (confirmYes) {
        confirmYes.addEventListener("click", function () {
            if (deleteAllTasksPending) {
                tasks = [];
                app.setTasks(tasks);
                saveTasks();
            } else if (pendingTaskId) {
                tasks = tasks.filter(function (task) {
                    return task.id !== pendingTaskId;
                });
                app.setTasks(tasks);
                saveTasks();
            }
            pendingTaskId = null;
            deleteAllTasksPending = false;
            document.getElementById("dialog-confirm").close();
        });
    }

    // Cancel a pending deletion without changing saved task data.
    var confirmNo = document.getElementById("confirm-no");
    if (confirmNo) {
        confirmNo.addEventListener("click", function () {
            pendingTaskId = null;
            deleteAllTasksPending = false;
            document.getElementById("dialog-confirm").close();
        });
    }

    // Offer the clear-all confirmation only when there are tasks to remove.
    var deleteAllButton = document.getElementById("delete-all");
    if (deleteAllButton) {
        deleteAllButton.addEventListener("click", function () {
            if (tasks.length) {
                askToDelete(null);
            }
        });
    }

    // Initialize page-specific controls, then show the initial task view.
    if (pageScript.init) {
        pageScript.init(app);
    }
    render();
}());
