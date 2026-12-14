(function () {
    // Use shared tasks and date helpers to find reminders due within seven days.
    var app = window.BSDCApp;

    if (!app) {
        return;
    }

    var today = app.dateObject(app.dateKey(new Date()));
    var reminderList = document.getElementById("list-reminders");
    var reminders = app.getTasks().filter(function (task) {
        return !task.completed;
    }).map(function (task) {
        return {
            task: task,
            days: Math.round((app.dateObject(task.dueDate) - today) / 86400000)
        };
    }).filter(function (reminder) {
        return reminder.days <= 7;
    }).sort(function (first, second) {
        return first.days - second.days;
    });

    // Show an explanatory empty state when no unfinished tasks are near their due date.
    if (!reminders.length) {
        reminderList.innerHTML = '<p class="message">No upcoming deadlines. You’re all caught up!</p>';
        return;
    }

    // Build reminder cards with text nodes so task names remain plain text.
    reminders.forEach(function (reminder) {
        var task = reminder.task;
        var card = document.createElement("article");
        var icon = document.createElement("div");
        var details = document.createElement("div");
        var heading = document.createElement("h3");
        var description = document.createElement("p");
        var dateText = document.createElement("p");

        card.className = "reminder-card";
        icon.className = "clock";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "◷";
        heading.textContent = "A deadline is coming up";
        description.textContent = task.name + " is coming up. Leave yourself a little time to prepare.";
        dateText.textContent = reminderMessage(reminder.days) + " · " +
            app.formatDate(task.dueDate, { day: "numeric", month: "short" }) + " · " + task.dueTime;

        details.appendChild(heading);
        details.appendChild(description);
        details.appendChild(dateText);
        card.appendChild(icon);
        card.appendChild(details);
        reminderList.appendChild(card);
    });

    function reminderMessage(days) {
        // Describe a reminder as overdue, due today, or due in a given number of days.
        if (days < 0) {
            return Math.abs(days) + " day" + (days === -1 ? "" : "s") + " overdue";
        }
        if (days === 0) {
            return "Due today";
        }
        return "Due in " + days + " day" + (days === 1 ? "" : "s");
    }
}());
