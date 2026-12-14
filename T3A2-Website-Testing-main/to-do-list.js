// Initialize task filters and render the selected view using shared task data.
window.BSDCPage = {
    init: function (app) {
        // Restore a recognized filter from this browser session; default to all tasks.
        var savedFilter = sessionStorage.getItem("bsdc-task-filter");
        var currentFilter = savedFilter === "all" || savedFilter === "active" || savedFilter === "completed" ?
            savedFilter : "all";
        var tabs = document.querySelectorAll(".tab");

        function applyFilter(filter) {
            // Save the selected filter, update its active state, and redraw the list.
            currentFilter = filter;
            sessionStorage.setItem("bsdc-task-filter", currentFilter);
            tabs.forEach(function (tab) {
                tab.classList.toggle("active", tab.dataset.filter === currentFilter);
            });
            app.render();
        }

        tabs.forEach(function (tab) {
            tab.addEventListener("click", function (event) {
                applyFilter(event.currentTarget.dataset.filter);
            });
        });

        tabs.forEach(function (tab) {
            tab.classList.toggle("active", tab.dataset.filter === currentFilter);
        });

        this.getCurrentFilter = function () {
            return currentFilter;
        };
    },
    render: function (app) {
        // Filter and sort tasks before drawing rows or the appropriate empty state.
        var list = document.getElementById("list-tasks");
        var currentFilter = this.getCurrentFilter ? this.getCurrentFilter() : "all";
        var tasks = app.getTasks().filter(function (task) {
            return currentFilter === "all" ||
                (currentFilter === "active" && !task.completed) ||
                (currentFilter === "completed" && task.completed);
        }).sort(function (first, second) {
            return first.dueDate.localeCompare(second.dueDate) ||
                first.dueTime.localeCompare(second.dueTime);
        });

        if (!list) {
            return;
        }

        if (tasks.length) {
            list.innerHTML = tasks.map(function (task) {
                return taskMarkup(task, app);
            }).join("");
        } else {
            list.innerHTML = '<p class="message">' +
                (app.getTasks().length || currentFilter !== "all" ?
                    "No tasks match this view." : "No tasks yet. Add a task to get started.") +
                '</p>';
        }
    }
};

// Create one task row with a checkbox and controls handled by task-app.js.
function taskMarkup(task, app) {
    var safeName = app.safeText(task.name);

    return '<div class="task-row ' + (task.completed ? "completed" : "") + '">' +
        '<div class="task-info"><input class="check" type="checkbox" data-toggle="' + task.id + '" aria-label="Mark ' + safeName + ' complete" ' + (task.completed ? "checked" : "") + '>' +
        '<span class="name">Task: <strong>' + safeName + '</strong></span></div>' +
        '<span>' + app.formatDate(task.dueDate, { day: "2-digit", month: "2-digit", year: "2-digit" }) + '</span>' +
        '<span>' + app.safeText(task.priority) + '</span>' +
        '<div class="actions">' +
        '<button class="icon-button" data-edit="' + task.id + '" aria-label="Edit ' + safeName + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 17.25 11.06-11.06 3.75 3.75L6.75 21H3v-3.75ZM20.71 7.04a1 1 0 0 0 0-1.42l-2.34-2.34a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82Z"/></svg></button>' +
        '<button class="icon-button" data-delete="' + task.id + '" aria-label="Delete ' + safeName + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 3h6l1 2h5v2H3V5h5l1-2Zm-3 6h12l-1 12H7L6 9Zm3 2v8h2v-8H9Zm4 0v8h2v-8h-2Z"/></svg></button></div></div>';
}
