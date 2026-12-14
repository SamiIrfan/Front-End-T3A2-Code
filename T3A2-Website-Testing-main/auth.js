(function () {
    // Locate the sign-in or sign-up form identified by its data-auth mode.
    var form = document.querySelector("[data-auth]");

    if (!form) {
        return;
    }

    // Save the submitted demo profile; passwords are intentionally not stored.
    form.addEventListener("submit", function (event) {
        var formData;
        var profile;

        event.preventDefault();
        formData = new FormData(form);

        // Sign-up supplies a name, while sign-in reuses a saved name when the email matches.
        if (form.dataset.auth === "signup") {
            profile = {
                name: String(formData.get("name")).trim(),
                email: String(formData.get("email")).trim()
            };
        } else {
            var email = String(formData.get("email")).trim();
            var existingProfile = localStorage.getItem("bsdc-profile");
            var name = email.split("@")[0];

            if (existingProfile) {
                var savedProfile = JSON.parse(existingProfile);
                if (savedProfile.email.toLowerCase() === email.toLowerCase()) {
                    name = savedProfile.name;
                }
            }
            profile = { name: name, email: email };
        }

        // Persist the profile for planner pages and open the dashboard.
        localStorage.setItem("bsdc-profile", JSON.stringify(profile));
        window.location.href = "dashboard.html";
    });
}());
