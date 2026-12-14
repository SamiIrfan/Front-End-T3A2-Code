(function () {
    var profileKey = "bsdc-profile";

    // Apply the saved color theme and change only the planner's sidebar logo.
    function updateLogoTheme(enabled) {
        document.querySelectorAll(".logo-link img[data-light-logo][data-dark-logo]").forEach(function (image) {
            image.src = enabled ? image.dataset.darkLogo : image.dataset.lightLogo;
        });
    }

    function applyTheme(enabled) {
        document.documentElement.classList.toggle("dark-mode", enabled);
        updateLogoTheme(enabled);
    }

    // Theme preferences are also applied on login and sign-up pages, which do not need planner data.
    applyTheme(localStorage.getItem("bsdc-dark-mode") === "true");

    if (document.querySelector("[data-auth]")) {
        return;
    }

    // Planner pages require a profile; send signed-out visitors to the sign-in page.
    var profile = JSON.parse(localStorage.getItem(profileKey) || "null");
    if (!profile || !profile.email) {
        window.location.replace("login.html");
        return;
    }

    // Keep each user's task list and completion history in separate local-storage records.
    var tasksStorageKey = "bsdc-tasks:" + profile.email.toLowerCase();
    var completionDaysStorageKey = "bsdc-completion-days:" + profile.email.toLowerCase();
    var tasks = JSON.parse(localStorage.getItem(tasksStorageKey) || "[]");
    var completionDays = JSON.parse(localStorage.getItem(completionDaysStorageKey) || "[]");

    // Convert stored calendar strings and format dates consistently across planner pages.
    function dateObject(value) {
        if (!value) {
            return null;
        }

        var parts = value.split("-");
        var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return isNaN(date.getTime()) ? null : date;
    }

    function dateKey(date) {
        return date.getFullYear() + "-" + padNumber(date.getMonth() + 1) + "-" +
            padNumber(date.getDate());
    }

    function padNumber(value) {
        return value < 10 ? "0" + value : String(value);
    }

    function formatDate(value, options) {
        var date = dateObject(value);
        return date ? new Intl.DateTimeFormat(undefined, options).format(date) : "No date";
    }

    function safeText(value) {
        // Escape user-entered text before a page inserts it into HTML markup.
        var characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return String(value).replace(/[&<>"']/g, function (character) {
            return characters[character];
        });
    }

    function updateProfile() {
        // Fill every profile placeholder, including the dashboard's first-name greeting.
        var name = profile.name || profile.email.split("@")[0];

        document.querySelectorAll("[data-name]").forEach(function (element) {
            element.textContent = name;
        });
        document.querySelectorAll("[data-email]").forEach(function (element) {
            element.textContent = profile.email;
        });
        document.querySelectorAll("[data-first-name]").forEach(function (element) {
            element.textContent = name.split(/\s+/)[0];
        });
    }

    function updateNotificationCount() {
        // Count unfinished tasks that are overdue or due within the next seven days.
        var today = dateObject(dateKey(new Date()));
        var count = document.getElementById("notification-count");
        var reminders = tasks.filter(function (task) {
            return !task.completed &&
                Math.round((dateObject(task.dueDate) - today) / 86400000) <= 7;
        });

        if (count) {
            count.textContent = String(reminders.length);
        }
    }

    function currentStreak() {
        // Count consecutive completion dates, allowing yesterday to anchor the current streak.
        var cursor = new Date();
        var streak = 0;

        if (completionDays.indexOf(dateKey(cursor)) === -1) {
            cursor.setDate(cursor.getDate() - 1);
            if (completionDays.indexOf(dateKey(cursor)) === -1) {
                return 0;
            }
        }

        while (completionDays.indexOf(dateKey(cursor)) !== -1) {
            streak += 1;
            cursor.setDate(cursor.getDate() - 1);
        }

        return streak;
    }

    function saveTasks() {
        // Persist task changes and refresh the shared notification badge.
        localStorage.setItem(tasksStorageKey, JSON.stringify(tasks));
        updateNotificationCount();
    }

    function signOut() {
        // Clear the active profile and temporary page selections without deleting saved tasks.
        localStorage.removeItem(profileKey);
        sessionStorage.removeItem("bsdc-task-filter");
        sessionStorage.removeItem("bsdc-calendar-month");
        sessionStorage.removeItem("bsdc-settings-tab");
        window.location.href = "login.html";
    }

    var signOutButton = document.getElementById("sign-out");
    if (signOutButton) {
        signOutButton.addEventListener("click", signOut);
    }

    // Expose shared state and helpers to the page-specific scripts.
    window.BSDCApp = {
        profile: profile,
        profileKey: profileKey,
        getTasks: function () {
            return tasks;
        },
        setTasks: function (nextTasks) {
            tasks = nextTasks;
        },
        getCompletionDays: function () {
            return completionDays;
        },
        setCompletionDays: function (nextDays) {
            completionDays = nextDays;
        },
        getTasksStorageKey: function () {
            return tasksStorageKey;
        },
        setTasksStorageKey: function (key) {
            tasksStorageKey = key;
        },
        getCompletionDaysStorageKey: function () {
            return completionDaysStorageKey;
        },
        setCompletionDaysStorageKey: function (key) {
            completionDaysStorageKey = key;
        },
        dateObject: dateObject,
        dateKey: dateKey,
        padNumber: padNumber,
        formatDate: formatDate,
        safeText: safeText,
        updateProfile: updateProfile,
        updateNotificationCount: updateNotificationCount,
        currentStreak: currentStreak,
        saveTasks: saveTasks,
        applyTheme: applyTheme
    };

    // Populate shared header data as soon as the current page is initialized.
    updateProfile();
    updateNotificationCount();
}());
