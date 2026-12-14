// Render dashboard summaries and task previews from the shared saved task list.
window.BSDCPage = {
    render: function (app) {
        var tasks = app.getTasks();
        var statsElement = document.getElementById("dashboard-stats");
        var total;
        var completed;
        var dueToday;
        var stats;
        var statsMarkup = [];
        var progress;
        var comingMarkup = [];
        var dashboardList;
        var upcomingTasks;
        var i;

        if (!statsElement) {
            return;
        }

        // Calculate task totals and completion percentages for the summary cards.
        total = tasks.length;
        completed = tasks.filter(function (task) {
            return task.completed;
        }).length;
        dueToday = tasks.filter(function (task) {
            return task.dueDate === app.dateKey(new Date()) && !task.completed;
        }).length;
        stats = [
            ["Total Tasks", total, "Across all your lists"],
            ["Completed", completed, total ? Math.round(completed / total * 100) + "% of your tasks" : "Keep building your routine"],
            ["Due Today", dueToday, "One step at a time"],
            ["Remaining Tasks", total - completed, "You have got this"]
        ];

        for (i = 0; i < stats.length; i++) {
            statsMarkup.push('<article class="stat-card"><span>' + stats[i][0] +
                '</span><strong>' + stats[i][1] + '</strong><small>' + stats[i][2] +
                '</small></article>');
        }
        statsElement.innerHTML = statsMarkup.join("");

        // Update progress graphics and consecutive completion-day streak.
        progress = total ? Math.round(completed / total * 100) : 0;
        document.getElementById("progress-value").textContent = progress + "%";
        document.getElementById("circle").style.setProperty("--progress", progress + "%");
        document.getElementById("streak-label").textContent = app.currentStreak() + "-day streak";

        // Sort by due date and show up to three tasks in the dashboard preview.
        dashboardList = document.getElementById("dashboard-task-list");
        upcomingTasks = tasks.slice().sort(function (first, second) {
            return first.dueDate.localeCompare(second.dueDate);
        }).slice(0, 3);

        if (dashboardList) {
            dashboardList.innerHTML = upcomingTasks.length ?
                upcomingTasks.map(function (task) {
                    return taskMarkup(task, app);
                }).join("") :
                '<p class="message">You’re all caught up. Add a task to begin.</p>';
        }

        // Build previews for today and the next two days, excluding completed tasks.
        for (i = 0; i < 3; i++) {
            var date = new Date();
            var dayTasks;
            var taskNames;

            date.setDate(date.getDate() + i);
            dayTasks = tasks.filter(function (task) {
                return task.dueDate === app.dateKey(date) && !task.completed;
            });
            taskNames = dayTasks.map(function (task) {
                return app.safeText(task.name);
            });
            comingMarkup.push('<article class="day-card"><span class="day">' +
                date.toLocaleDateString(undefined, { weekday: "long" }) + '</span><strong>' +
                date.getDate() + '</strong><p>' +
                (taskNames.length ? taskNames.join(", ") : "Nothing Due") + '</p></article>');
        }
        document.getElementById("coming-up").innerHTML = comingMarkup.join("");
    }
};

// Create one dashboard task row with completion, edit, and delete controls.
function taskMarkup(task, app) {
    var safeName = app.safeText(task.name);

    return '<div class="task-item ' + (task.completed ? "completed" : "") + '">' +
        '<input class="check" type="checkbox" data-toggle="' + task.id + '" aria-label="Mark ' + safeName + ' complete" ' + (task.completed ? "checked" : "") + '>' +
        '<span class="name">Task: ' + safeName + '</span>' +
        '<span class="date">' + app.formatDate(task.dueDate, { day: "2-digit", month: "2-digit", year: "2-digit" }) + '</span>' +
        '<span class="priority">' + app.safeText(task.priority) + '</span>' +
        '<div class="actions">' +
        '<button class="icon-button" data-edit="' + task.id + '" aria-label="Edit ' + safeName + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 17.25 11.06-11.06 3.75 3.75L6.75 21H3v-3.75ZM20.71 7.04a1 1 0 0 0 0-1.42l-2.34-2.34a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82Z"/></svg></button>' +
        '<button class="icon-button" data-delete="' + task.id + '" aria-label="Delete ' + safeName + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 3h6l1 2h5v2H3V5h5l1-2Zm-3 6h12l-1 12H7L6 9Zm3 2v8h2v-8H9Zm4 0v8h2v-8h-2Z"/></svg></button></div></div>';
}
