(function () {
    // Initialize settings only after shared account data has been loaded.
    var app = window.BSDCApp;

    if (!app) {
        return;
    }

    var tabs = document.querySelectorAll("[data-settings-tab]");
    var sections = document.querySelectorAll(".section");
    var profileForm = document.getElementById("profile-form");
    var passwordForm = document.getElementById("password-form");
    var themeToggle = document.getElementById("dark-mode-toggle");

    connectTabs();

    // Save profile edits and show inline confirmation to the user.
    profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        saveProfileDetails(
            document.getElementById("profile-name").value.trim(),
            document.getElementById("profile-email").value.trim()
        );
        document.getElementById("profile-message").textContent = "Profile details saved.";
    });

    // Explain that password changes are unavailable without a connected auth service.
    passwordForm.addEventListener("submit", function (event) {
        event.preventDefault();
        passwordForm.reset();
        document.getElementById("password-message").textContent =
            "Password changes are unavailable until an authentication service is connected.";
    });

    // Restore the saved theme selection and immediately apply future changes.
    themeToggle.checked = localStorage.getItem("bsdc-dark-mode") === "true";
    themeToggle.addEventListener("change", function () {
        var enabled = themeToggle.checked;
        localStorage.setItem("bsdc-dark-mode", String(enabled));
        app.applyTheme(enabled);
        document.getElementById("theme-message").textContent =
            "Dark mode " + (enabled ? "on" : "off") + ".";
    });

    function connectTabs() {
        // Restore and persist the selected settings panel for this browser session.
        var savedTab = sessionStorage.getItem("bsdc-settings-tab");

        tabs.forEach(function (tab) {
            tab.addEventListener("click", function () {
                selectTab(tab.dataset.settingsTab);
            });
        });
        if (savedTab) {
            selectTab(savedTab);
        }

        function selectTab(name) {
            var selected = document.getElementById("settings-" + name);
            if (!selected) {
                return;
            }

            tabs.forEach(function (tab) {
                tab.classList.toggle("active", tab.dataset.settingsTab === name);
            });
            sections.forEach(function (section) {
                section.classList.toggle("active", section === selected);
            });
            sessionStorage.setItem("bsdc-settings-tab", name);
        }
    }

    function saveProfileDetails(name, email) {
        // If the account email changes, move or load task and completion data under its new key.
        var nextTasksKey = "bsdc-tasks:" + email.toLowerCase();
        var nextCompletionKey = "bsdc-completion-days:" + email.toLowerCase();
        var tasks = app.getTasks();
        var completionDays = app.getCompletionDays();
        var savedTasks;
        var savedDays;

        app.profile.name = name;
        app.profile.email = email;

        if (nextTasksKey !== app.getTasksStorageKey()) {
            savedTasks = localStorage.getItem(nextTasksKey);
            if (savedTasks === null) {
                localStorage.setItem(nextTasksKey, JSON.stringify(tasks));
            } else {
                tasks = JSON.parse(savedTasks);
                app.setTasks(tasks);
            }
            app.setTasksStorageKey(nextTasksKey);
        }
        if (nextCompletionKey !== app.getCompletionDaysStorageKey()) {
            savedDays = localStorage.getItem(nextCompletionKey);
            if (savedDays === null) {
                localStorage.setItem(nextCompletionKey, JSON.stringify(completionDays));
            } else {
                completionDays = JSON.parse(savedDays);
                app.setCompletionDays(completionDays);
            }
            app.setCompletionDaysStorageKey(nextCompletionKey);
        }

        localStorage.setItem(app.profileKey, JSON.stringify(app.profile));
        app.updateProfile();
        app.updateNotificationCount();
    }
}());
