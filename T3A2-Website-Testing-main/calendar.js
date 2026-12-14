(function () {
    // Read shared date/task helpers and the user's previously selected month.
    var app = window.BSDCApp;

    if (!app) {
        return;
    }

    var savedMonth = sessionStorage.getItem("bsdc-calendar-month");
    var calendarDate = savedMonth ? app.dateObject(savedMonth + "-01") : new Date();
    var previousButton = document.getElementById("previous-month");
    var nextButton = document.getElementById("next-month");

    if (!calendarDate) {
        calendarDate = new Date();
    }

    // Move the displayed month one step in either direction and redraw its dates.
    previousButton.addEventListener("click", function () {
        calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
        drawCalendar();
    });
    nextButton.addEventListener("click", function () {
        calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
        drawCalendar();
    });

    function drawCalendar() {
        // Build a six-week grid so every month view has the same number of date cells.
        var grid = document.getElementById("grid-calendar");
        var year = calendarDate.getFullYear();
        var month = calendarDate.getMonth();
        var firstWeekday = new Date(year, month, 1).getDay();
        var daysInMonth = new Date(year, month + 1, 0).getDate();
        var today = app.dateKey(new Date());
        var tasks = app.getTasks();
        var index;

        sessionStorage.setItem("bsdc-calendar-month", year + "-" + app.padNumber(month + 1));
        document.getElementById("calendar-month").textContent =
            calendarDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
        grid.textContent = "";

        // Mark adjacent-month dates and today, then add up to two task labels per date.
        for (index = 0; index < 42; index++) {
            var day = index - firstWeekday + 1;
            var cellDate = new Date(year, month, day);
            var cell = document.createElement("div");
            var dateLabel = document.createElement("span");
            var key = app.dateKey(cellDate);
            var dayTasks = tasks.filter(function (task) {
                return task.dueDate === key;
            });
            var eventIndex;

            cell.className = "cell";
            if (day < 1 || day > daysInMonth) {
                cell.classList.add("outside");
            }
            if (key === today) {
                cell.classList.add("today");
            }

            dateLabel.textContent = String(cellDate.getDate());
            cell.appendChild(dateLabel);

            for (eventIndex = 0; eventIndex < dayTasks.length && eventIndex < 2; eventIndex++) {
                var event = document.createElement("span");
                event.className = "event";
                event.title = dayTasks[eventIndex].name;
                event.textContent = dayTasks[eventIndex].name;
                cell.appendChild(event);
            }
            grid.appendChild(cell);
        }
    }

    drawCalendar();
}());
