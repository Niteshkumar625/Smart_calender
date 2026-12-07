/* ================= ELEMENTS ================= */

const calendarDays = document.getElementById("calendarDays");
const calendarTitle = document.getElementById("calendarTitle");

const previousMonthButton =
    document.getElementById("previousMonth");

const nextMonthButton =
    document.getElementById("nextMonth");

const todayButton =
    document.getElementById("todayButton");

const addEventButton =
    document.getElementById("addEventButton");

const eventModal =
    document.getElementById("eventModal");

const closeModal =
    document.getElementById("closeModal");

const cancelEvent =
    document.getElementById("cancelEvent");

const eventForm =
    document.getElementById("eventForm");

const eventTitle =
    document.getElementById("eventTitle");

const eventDate =
    document.getElementById("eventDate");

const eventTime =
    document.getElementById("eventTime");

const eventCategory =
    document.getElementById("eventCategory");

const eventReminder =
    document.getElementById("eventReminder");

const eventDescription =
    document.getElementById("eventDescription");

const eventList =
    document.getElementById("eventList");

const viewEventsButton =
    document.getElementById("viewEventsButton");

const allEventsModal =
    document.getElementById("allEventsModal");

const closeAllEvents =
    document.getElementById("closeAllEvents");

const allEventsList =
    document.getElementById("allEventsList");

const searchInput =
    document.getElementById("searchInput");

const menuButton =
    document.getElementById("menuButton");

const sidebar =
    document.getElementById("sidebar");

const themeButton =
    document.getElementById("themeButton");

const taskList =
    document.getElementById("taskList");

const addTaskButton =
    document.getElementById("addTaskButton");

const upcomingEvents =
    document.getElementById("upcomingEvents");

const totalEvents =
    document.getElementById("totalEvents");

const completedTasks =
    document.getElementById("completedTasks");

const totalReminders =
    document.getElementById("totalReminders");

const currentDateText =
    document.getElementById("currentDateText");


/* =====================================================
   MONTH NAMES
   ===================================================== */

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];


/* =====================================================
   CURRENT DATE
   ===================================================== */

let currentDate = new Date();

let currentMonth =
    currentDate.getMonth();

let currentYear =
    currentDate.getFullYear();


/* =====================================================
   LOAD EVENTS
   ===================================================== */

let events = [];

try {

    events =
        JSON.parse(
            localStorage.getItem(
                "smartCalendarEvents"
            )
        ) || [];

} catch (error) {

    events = [];

}


/* =====================================================
   SAVE EVENTS
   ===================================================== */

function saveEvents() {

    localStorage.setItem(
        "smartCalendarEvents",
        JSON.stringify(events)
    );

}


/* =====================================================
   CREATE CALENDAR
   ===================================================== */

function createCalendar() {

    if (!calendarDays) return;

    calendarDays.innerHTML = "";

    const firstDay =
        new Date(
            currentYear,
            currentMonth,
            1
        ).getDay();

    const totalDays =
        new Date(
            currentYear,
            currentMonth + 1,
            0
        ).getDate();


    calendarTitle.textContent =
        `${months[currentMonth]} ${currentYear}`;


    /* Empty boxes */

    for (
        let i = 0;
        i < firstDay;
        i++
    ) {

        const empty =
            document.createElement("div");

        empty.className = "empty";

        calendarDays.appendChild(empty);

    }


    /* Dates */

    for (
        let day = 1;
        day <= totalDays;
        day++
    ) {

        const dateBox =
            document.createElement("div");

        dateBox.className =
            "calendar-date";


        dateBox.innerHTML =
            `<span>${day}</span>`;


        /* Today */

        if (

            day === currentDate.getDate() &&

            currentMonth ===
            currentDate.getMonth() &&

            currentYear ===
            currentDate.getFullYear()

        ) {

            dateBox.classList.add("today");

        }


        /* Events on this date */

        const dayEvents =
            events.filter(function (event) {

                return (

                    Number(event.day) === day &&

                    Number(event.month) ===
                    currentMonth &&

                    Number(event.year) ===
                    currentYear

                );

            });


        if (dayEvents.length > 0) {

            const dot =
                document.createElement("small");

            dot.className =
                "event-dot";

            dateBox.appendChild(dot);

        }


        /* Click date */

        dateBox.addEventListener(
            "click",
            function () {

                openEventModal(
                    day,
                    currentMonth,
                    currentYear
                );

            }
        );


        calendarDays.appendChild(dateBox);

    }

}


/* =====================================================
   OPEN EVENT MODAL
   ===================================================== */

function openEventModal(
    day = null,
    month = null,
    year = null
) {

    if (!eventModal) return;

    eventModal.classList.add("show");


    if (
        day !== null &&
        month !== null &&
        year !== null
    ) {

        const formattedMonth =
            String(month + 1)
                .padStart(2, "0");

        const formattedDay =
            String(day)
                .padStart(2, "0");


        eventDate.value =
            `${year}-${formattedMonth}-${formattedDay}`;

    }

}


/* =====================================================
   CLOSE EVENT MODAL
   ===================================================== */

function closeEventModal() {

    if (!eventModal) return;

    eventModal.classList.remove("show");

    if (eventForm) {

        eventForm.reset();

    }

}


/* =====================================================
   ADD EVENT
   ===================================================== */

function addEvent(e) {

    e.preventDefault();


    if (
        !eventTitle.value.trim() ||
        !eventDate.value ||
        !eventTime.value
    ) {

        alert(
            "Please fill all required fields."
        );

        return;

    }


    const selectedDate =
        new Date(
            eventDate.value + "T00:00:00"
        );


    /*
       IMPORTANT:

       Your HTML has:

       No reminder       = value 0
       At event time     = value 0

       So we use selectedIndex
       to distinguish them.
    */

    const reminderIndex =
        eventReminder
            ? eventReminder.selectedIndex
            : 0;


    const reminderEnabled =
        reminderIndex !== 0;


    const reminderMinutes =
        eventReminder
            ? Number(
                eventReminder.value
            )
            : 0;


    const newEvent = {

        id: Date.now(),

        title:
            eventTitle.value.trim(),

        day:
            selectedDate.getDate(),

        month:
            selectedDate.getMonth(),

        year:
            selectedDate.getFullYear(),

        time:
            eventTime.value,

        category:
            eventCategory.value,

        description:
            eventDescription.value.trim(),

        reminder:
            reminderMinutes,

        reminderEnabled:
            reminderEnabled,

        reminderShown:
            false

    };


    events.push(newEvent);

    saveEvents();


    /* Request notification permission */

    requestNotificationPermission();


    closeEventModal();


    createCalendar();

    displayTodayEvents();

    displayUpcomingEvents();

    updateStatistics();


    alert(
        "Event added successfully!"
    );

}


/* =====================================================
   TODAY EVENTS
   ===================================================== */

function displayTodayEvents() {

    if (!eventList) return;

    eventList.innerHTML = "";


    const todayEvents =
        events.filter(function (event) {

            return (

                Number(event.day) ===
                currentDate.getDate() &&

                Number(event.month) ===
                currentDate.getMonth() &&

                Number(event.year) ===
                currentDate.getFullYear()

            );

        });


    if (todayEvents.length === 0) {

        eventList.innerHTML = `
            <p class="no-events">
                No events for today
            </p>
        `;

        return;

    }


    todayEvents.forEach(function (event) {

        eventList.appendChild(
            createEventElement(event)
        );

    });

}


/* =====================================================
   CREATE EVENT ELEMENT
   ===================================================== */

function createEventElement(event) {

    const box =
        document.createElement("div");


    box.className = "event";


    box.innerHTML = `

        <div class="event-time">
            ${event.time}
        </div>

        <div class="event-content">

            <h3>
                ${escapeHTML(event.title)}
            </h3>

            <p>
                ${escapeHTML(event.category)}
            </p>

        </div>

    `;


    return box;

}


/* =====================================================
   VIEW ALL EVENTS
   ===================================================== */

function showAllEvents() {

    if (!allEventsList) return;

    allEventsList.innerHTML = "";


    if (events.length === 0) {

        allEventsList.innerHTML = `
            <p class="no-events">
                No events available.
            </p>
        `;

        allEventsModal.classList.add("show");

        return;

    }


    const sortedEvents =
        [...events].sort(function (a, b) {

            return (
                getEventDate(a) -
                getEventDate(b)
            );

        });


    sortedEvents.forEach(function (event) {

        const eventBox =
            document.createElement("div");


        eventBox.className =
            "all-event-item";


        eventBox.innerHTML = `

            <div class="all-event-date">

                <strong>
                    ${event.day}
                </strong>

                <span>
                    ${months[event.month]
                        .substring(0, 3)}
                </span>

            </div>


            <div class="all-event-info">

                <h3>
                    ${escapeHTML(event.title)}
                </h3>

                <p>
                    ${event.time}
                    •
                    ${escapeHTML(event.category)}
                </p>

                <small>
                    ${
                        escapeHTML(
                            event.description ||
                            "No description"
                        )
                    }
                </small>

                <br>

                <small>
                    🔔
                    ${
                        event.reminderEnabled
                        ? getReminderText(
                            event.reminder
                        )
                        : "No reminder"
                    }
                </small>

            </div>


            <button
                class="delete-event"
                data-id="${event.id}">

                <i class="fa-solid fa-trash"></i>

            </button>

        `;


        allEventsList.appendChild(
            eventBox
        );

    });


    allEventsModal.classList.add(
        "show"
    );

}


/* =====================================================
   DELETE EVENT
   ===================================================== */

function deleteEvent(id) {

    events =
        events.filter(function (event) {

            return (
                Number(event.id) !==
                Number(id)
            );

        });


    saveEvents();

    createCalendar();

    displayTodayEvents();

    displayUpcomingEvents();

    updateStatistics();

    showAllEvents();

}


/* =====================================================
   UPCOMING EVENTS
   ===================================================== */

function displayUpcomingEvents() {

    if (!upcomingEvents) return;

    upcomingEvents.innerHTML = "";


    const todayStart =
        new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            currentDate.getDate()
        );


    const upcoming =
        events

            .filter(function (event) {

                return (
                    getEventDate(event)
                    >=
                    todayStart
                );

            })

            .sort(function (a, b) {

                return (
                    getEventDate(a) -
                    getEventDate(b)
                );

            })

            .slice(0, 3);


    if (upcoming.length === 0) {

        upcomingEvents.innerHTML = `
            <p class="no-events">
                No upcoming events
            </p>
        `;

        return;

    }


    upcoming.forEach(function (event) {

        const box =
            document.createElement("div");


        box.className =
            "upcoming-event";


        box.innerHTML = `

            <div class="date-box">

                <strong>
                    ${event.day}
                </strong>

                <span>
                    ${months[event.month]
                        .substring(0, 3)}
                </span>

            </div>


            <div>

                <h3>
                    ${escapeHTML(event.title)}
                </h3>

                <p>
                    ${event.time}
                </p>

            </div>

        `;


        upcomingEvents.appendChild(
            box
        );

    });

}


/* =====================================================
   EVENT DATE
   ===================================================== */

function getEventDate(event) {

    return new Date(
        Number(event.year),
        Number(event.month),
        Number(event.day)
    );

}


/* =====================================================
   UPDATE STATISTICS
   ===================================================== */

function updateStatistics() {

    if (totalEvents) {

        totalEvents.textContent =
            events.length;

    }


    if (completedTasks) {

        completedTasks.textContent =
            document.querySelectorAll(
                ".task input:checked"
            ).length;

    }


    if (totalReminders) {

        totalReminders.textContent =
            events.filter(function (event) {

                return (
                    event.reminderEnabled === true
                );

            }).length;

    }

}


/* =====================================================
   SEARCH
   ===================================================== */

function searchEvents() {

    if (!searchInput || !eventList)
        return;


    const text =
        searchInput.value
            .toLowerCase()
            .trim();


    if (!text) {

        displayTodayEvents();

        return;

    }


    const results =
        events.filter(function (event) {

            return (

                String(event.title)
                    .toLowerCase()
                    .includes(text)

                ||

                String(event.category)
                    .toLowerCase()
                    .includes(text)

                ||

                String(event.description)
                    .toLowerCase()
                    .includes(text)

            );

        });


    eventList.innerHTML = "";


    if (results.length === 0) {

        eventList.innerHTML = `
            <p class="no-events">
                No matching events found.
            </p>
        `;

        return;

    }


    results.forEach(function (event) {

        eventList.appendChild(
            createEventElement(event)
        );

    });

}


/* =====================================================
   NEXT MONTH
   ===================================================== */

function goToNextMonth() {

    currentMonth++;


    if (currentMonth > 11) {

        currentMonth = 0;

        currentYear++;

    }


    createCalendar();

}


/* =====================================================
   PREVIOUS MONTH
   ===================================================== */

function goToPreviousMonth() {

    currentMonth--;


    if (currentMonth < 0) {

        currentMonth = 11;

        currentYear--;

    }


    createCalendar();

}


/* =====================================================
   TODAY
   ===================================================== */

function goToToday() {

    currentDate = new Date();

    currentMonth =
        currentDate.getMonth();

    currentYear =
        currentDate.getFullYear();


    createCalendar();

    displayTodayEvents();

    displayUpcomingEvents();

}


/* =====================================================
   DARK MODE
   ===================================================== */

function toggleTheme() {

    document.body.classList.toggle(
        "dark-mode"
    );


    const darkMode =
        document.body.classList.contains(
            "dark-mode"
        );


    localStorage.setItem(
        "darkMode",
        darkMode
    );

}


/* =====================================================
   SIDEBAR
   ===================================================== */

function toggleSidebar() {

    if (!sidebar) return;

    sidebar.classList.toggle(
        "show"
    );

}


/* =====================================================
   ADD TASK
   ===================================================== */

function addTask() {

    const taskName =
        prompt(
            "Enter task name:"
        );


    if (
        taskName === null ||
        taskName.trim() === ""
    ) {

        return;

    }


    const label =
        document.createElement(
            "label"
        );


    label.className =
        "task";


    label.innerHTML = `

        <input type="checkbox">

        <span>
            ${escapeHTML(
                taskName.trim()
            )}
        </span>

    `;


    taskList.appendChild(label);


    addTaskListeners();

}


/* =====================================================
   TASK LISTENERS
   ===================================================== */

function addTaskListeners() {

    const checkboxes =
        document.querySelectorAll(
            ".task input"
        );


    checkboxes.forEach(function (checkbox) {

        checkbox.onchange =
            updateStatistics;

    });


    updateStatistics();

}


/* =====================================================
   NOTIFICATION PERMISSION
   ===================================================== */

function requestNotificationPermission() {

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {

        Notification.requestPermission();

    }

}


/* =====================================================
   REMINDER TEXT
   ===================================================== */

function getReminderText(minutes) {

    minutes = Number(minutes);


    if (minutes === 0) {

        return "At event time";

    }


    if (minutes === 5) {

        return "5 minutes before";

    }


    if (minutes === 10) {

        return "10 minutes before";

    }


    if (minutes === 15) {

        return "15 minutes before";

    }


    if (minutes === 30) {

        return "30 minutes before";

    }


    if (minutes === 60) {

        return "1 hour before";

    }


    if (minutes === 1440) {

        return "1 day before";

    }


    return "No reminder";

}


/* =====================================================
   CREATE REMINDER POPUP
   ===================================================== */

function createReminderPopup() {

    if (
        document.getElementById(
            "reminderPopup"
        )
    ) {

        return;

    }


    const popup =
        document.createElement("div");


    popup.id =
        "reminderPopup";


    popup.innerHTML = `

        <div class="reminder-icon">

            <i class="fa-solid fa-bell"></i>

        </div>


        <div class="reminder-content">

            <h3 id="reminderTitle">
                Event Reminder
            </h3>

            <p id="reminderMessage">
                Your event is starting soon.
            </p>

        </div>


        <button id="dismissReminder">
            Dismiss
        </button>

    `;


    document.body.appendChild(popup);


    document
        .getElementById(
            "dismissReminder"
        )
        .onclick = function () {

            popup.classList.remove(
                "show"
            );

        };

}


/* =====================================================
   SHOW REMINDER
   ===================================================== */

function showReminder(event) {

    createReminderPopup();


    const popup =
        document.getElementById(
            "reminderPopup"
        );

    const title =
        document.getElementById(
            "reminderTitle"
        );

    const message =
        document.getElementById(
            "reminderMessage"
        );


    title.textContent =
        event.title;


    message.textContent =
        `Your event is starting at ${event.time}`;


    popup.classList.add("show");


    /* Browser notification */

    if (
        "Notification" in window &&
        Notification.permission === "granted"
    ) {

        try {

            new Notification(
                "Smart Calendar Reminder",
                {

                    body:
                        `${event.title} at ${event.time}`

                }
            );

        } catch (error) {

            console.log(
                "Notification error:",
                error
            );

        }

    }

}


/* =====================================================
   CHECK REMINDERS
   ===================================================== */

function checkReminders() {

    const now =
        new Date();


    let changed = false;


    events.forEach(function (event) {

        /*
           Old events without
           reminderEnabled are treated
           as no reminder.
        */

        if (
            event.reminderEnabled !== true
        ) {

            return;

        }


        if (
            event.reminderShown === true
        ) {

            return;

        }


        if (!event.time) {

            return;

        }


        const timeParts =
            event.time.split(":");


        const eventDateTime =
            new Date(
                Number(event.year),
                Number(event.month),
                Number(event.day),
                Number(timeParts[0]),
                Number(timeParts[1]),
                0
            );


        const reminderTime =
            new Date(
                eventDateTime.getTime()
                -
                (
                    Number(event.reminder)
                    *
                    60
                    *
                    1000
                )
            );


        /*
           Reminder window:
           from reminder time
           until event time.
        */

        if (
            now >= reminderTime &&
            now <= eventDateTime
        ) {

            showReminder(event);


            event.reminderShown =
                true;


            changed = true;

        }

    });


    if (changed) {

        saveEvents();

    }

}


/* =====================================================
   NOTIFICATION BUTTON
   ===================================================== */

const notificationButton =
    document.getElementById(
        "notificationButton"
    );


if (notificationButton) {

    notificationButton.onclick =
        function () {

            requestNotificationPermission();

            createReminderPopup();

            const popup =
                document.getElementById(
                    "reminderPopup"
                );

            const title =
                document.getElementById(
                    "reminderTitle"
                );

            const message =
                document.getElementById(
                    "reminderMessage"
                );


            const reminderEvents =
                events.filter(function (event) {

                    return (
                        event.reminderEnabled === true
                    );

                });


            if (
                reminderEvents.length === 0
            ) {

                title.textContent =
                    "No Reminders";

                message.textContent =
                    "You don't have any reminders.";

            } else {

                const next =
                    reminderEvents[0];

                title.textContent =
                    next.title;

                message.textContent =
                    `${getReminderText(
                        next.reminder
                    )} • ${next.time}`;

            }


            popup.classList.add(
                "show"
            );

        };

}


/* =====================================================
   BUTTON EVENTS
   ===================================================== */

if (previousMonthButton) {

    previousMonthButton.onclick =
        goToPreviousMonth;

}


if (nextMonthButton) {

    nextMonthButton.onclick =
        goToNextMonth;

}


if (todayButton) {

    todayButton.onclick =
        goToToday;

}


if (addEventButton) {

    addEventButton.onclick =
        function () {

            openEventModal();

        };

}


if (closeModal) {

    closeModal.onclick =
        closeEventModal;

}


if (cancelEvent) {

    cancelEvent.onclick =
        closeEventModal;

}


if (eventForm) {

    eventForm.onsubmit =
        addEvent;

}


if (viewEventsButton) {

    viewEventsButton.onclick =
        showAllEvents;

}


if (closeAllEvents) {

    closeAllEvents.onclick =
        function () {

            allEventsModal.classList.remove(
                "show"
            );

        };

}


if (searchInput) {

    searchInput.oninput =
        searchEvents;

}


if (menuButton) {

    menuButton.onclick =
        toggleSidebar;

}


if (themeButton) {

    themeButton.onclick =
        toggleTheme;

}


if (addTaskButton) {

    addTaskButton.onclick =
        addTask;

}


/* =====================================================
   DELETE EVENT
   ===================================================== */

if (allEventsList) {

    allEventsList.onclick =
        function (e) {

            const deleteButton =
                e.target.closest(
                    ".delete-event"
                );


            if (!deleteButton) {

                return;

            }


            const id =
                Number(
                    deleteButton.dataset.id
                );


            if (
                confirm(
                    "Delete this event?"
                )
            ) {

                deleteEvent(id);

            }

        };

}


/* =====================================================
   CLOSE MODALS OUTSIDE
   ===================================================== */

if (eventModal) {

    eventModal.onclick =
        function (e) {

            if (
                e.target === eventModal
            ) {

                closeEventModal();

            }

        };

}


if (allEventsModal) {

    allEventsModal.onclick =
        function (e) {

            if (
                e.target ===
                allEventsModal
            ) {

                allEventsModal.classList.remove(
                    "show"
                );

            }

        };

}


/* =====================================================
   CURRENT DATE TEXT
   ===================================================== */

if (currentDateText) {

    currentDateText.textContent =
        currentDate.toLocaleDateString(
            "en-IN",
            {

                weekday: "long",

                day: "numeric",

                month: "long",

                year: "numeric"

            }
        );

}


/* =====================================================
   DARK MODE LOAD
   ===================================================== */

if (
    localStorage.getItem(
        "darkMode"
    ) === "true"
) {

    document.body.classList.add(
        "dark-mode"
    );

}


/* =====================================================
   ESCAPE HTML
   ===================================================== */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =====================================================
   START APPLICATION
   ===================================================== */

createReminderPopup();

createCalendar();

displayTodayEvents();

displayUpcomingEvents();

updateStatistics();

addTaskListeners();


/* =====================================================
   CHECK REMINDER EVERY SECOND
   ===================================================== */

setInterval(
    checkReminders,
    1000
);


console.log(
    "Smart Calendar loaded successfully!"
);
 

/* ================= LOADING SCREEN ================= */

window.addEventListener("load", function () {

    setTimeout(function () {

        const loadingScreen =
            document.getElementById("loadingScreen");

        if (loadingScreen) {
            loadingScreen.classList.add("hide");
        }

    }, 2500);

});

/* =====================================================
   SEARCHABLE WEATHER SYSTEM
===================================================== */

const weatherCard =
    document.getElementById("weatherCard");

const weatherSearchInput =
    document.getElementById(
        "weatherSearchInput"
    );

const weatherSearchButton =
    document.getElementById(
        "weatherSearchButton"
    );

const weatherLocationButton =
    document.getElementById(
        "weatherLocationButton"
    );

const weatherRefresh =
    document.getElementById(
        "weatherRefresh"
    );

const weatherTemperature =
    document.getElementById(
        "weatherTemperature"
    );

const weatherCondition =
    document.getElementById(
        "weatherCondition"
    );

const weatherLocation =
    document.getElementById(
        "weatherLocation"
    );

const weatherHumidity =
    document.getElementById(
        "weatherHumidity"
    );

const weatherWind =
    document.getElementById(
        "weatherWind"
    );

const weatherFeels =
    document.getElementById(
        "weatherFeels"
    );

const weatherIcon =
    document.querySelector(
        "#weatherIcon i"
    );


/* =====================================================
   WEATHER CODE
===================================================== */

function getWeatherInfo(code) {

    if (code === 0) {

        return {
            text: "Clear Sky",
            icon: "fa-sun"
        };

    }


    if (
        code === 1 ||
        code === 2
    ) {

        return {
            text: "Partly Cloudy",
            icon: "fa-cloud-sun"
        };

    }


    if (code === 3) {

        return {
            text: "Cloudy",
            icon: "fa-cloud"
        };

    }


    if (
        code >= 45 &&
        code <= 48
    ) {

        return {
            text: "Foggy",
            icon: "fa-smog"
        };

    }


    if (
        code >= 51 &&
        code <= 67
    ) {

        return {
            text: "Rainy",
            icon: "fa-cloud-rain"
        };

    }


    if (
        code >= 71 &&
        code <= 77
    ) {

        return {
            text: "Snowy",
            icon: "fa-snowflake"
        };

    }


    if (
        code >= 80 &&
        code <= 82
    ) {

        return {
            text: "Rain Showers",
            icon: "fa-cloud-showers-heavy"
        };

    }


    if (code >= 95) {

        return {
            text: "Thunderstorm",
            icon: "fa-cloud-bolt"
        };

    }


    return {

        text: "Unknown Weather",

        icon: "fa-cloud"

    };

}


/* =====================================================
   SEARCH CITY
===================================================== */

async function searchWeather(city) {

    if (!city || city.trim() === "") {

        weatherCondition.textContent =
            "Please enter a city";

        return;

    }


    weatherCard.classList.add("loading");


    weatherCondition.textContent =
        "Searching weather...";


    try {

        /*
           Geocoding API
           City name → latitude/longitude
        */

        const locationResponse =
            await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1&language=en&format=json`
            );


        if (!locationResponse.ok) {

            throw new Error(
                "Location search failed"
            );

        }


        const locationData =
            await locationResponse.json();


        if (
            !locationData.results ||
            locationData.results.length === 0
        ) {

            throw new Error(
                "City not found"
            );

        }


        const location =
            locationData.results[0];


        const latitude =
            location.latitude;

        const longitude =
            location.longitude;


        const cityName =
            location.name;

        const country =
            location.country || "";


        /*
           Weather API
        */

        const weatherResponse =
            await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
            );


        if (!weatherResponse.ok) {

            throw new Error(
                "Weather request failed"
            );

        }


        const weatherData =
            await weatherResponse.json();


        const current =
            weatherData.current;


        /* Temperature */

        weatherTemperature.textContent =
            `${Math.round(
                current.temperature_2m
            )}°C`;


        /* Feels like */

        weatherFeels.textContent =
            `${Math.round(
                current.apparent_temperature
            )}°C`;


        /* Humidity */

        weatherHumidity.textContent =
            `${current.relative_humidity_2m}%`;


        /* Wind */

        weatherWind.textContent =
            `${Math.round(
                current.wind_speed_10m
            )} km/h`;


        /* Condition */

        const weather =
            getWeatherInfo(
                current.weather_code
            );


        weatherCondition.textContent =
            weather.text;


        /* Icon */

        if (weatherIcon) {

            weatherIcon.className =
                `fa-solid ${weather.icon}`;

        }


        /* Location */

        weatherLocation.textContent =
            `📍 ${cityName}, ${country}`;


        /*
           Save last searched city
        */

        localStorage.setItem(
            "lastWeatherCity",
            cityName
        );


    } catch (error) {

        console.error(
            "Weather error:",
            error
        );


        weatherTemperature.textContent =
            "--°C";

        weatherCondition.textContent =
            "City not found";

        weatherLocation.textContent =
            "📍 Try another city";

        weatherHumidity.textContent =
            "--%";

        weatherWind.textContent =
            "-- km/h";

        weatherFeels.textContent =
            "--°C";

    }


    weatherCard.classList.remove(
        "loading"
    );

}


/* =====================================================
   CURRENT LOCATION WEATHER
===================================================== */

function getCurrentLocationWeather() {

    if (!navigator.geolocation) {

        weatherCondition.textContent =
            "Location is not supported";

        return;

    }


    weatherCard.classList.add(
        "loading"
    );


    weatherCondition.textContent =
        "Detecting your location...";


    navigator.geolocation.getCurrentPosition(

        async function(position) {

            try {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;


                const response =
                    await fetch(
                        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
                    );


                const data =
                    await response.json();


                const current =
                    data.current;


                weatherTemperature.textContent =
                    `${Math.round(
                        current.temperature_2m
                    )}°C`;


                weatherFeels.textContent =
                    `${Math.round(
                        current.apparent_temperature
                    )}°C`;


                weatherHumidity.textContent =
                    `${current.relative_humidity_2m}%`;


                weatherWind.textContent =
                    `${Math.round(
                        current.wind_speed_10m
                    )} km/h`;


                const weather =
                    getWeatherInfo(
                        current.weather_code
                    );


                weatherCondition.textContent =
                    weather.text;


                if (weatherIcon) {

                    weatherIcon.className =
                        `fa-solid ${weather.icon}`;

                }


                weatherLocation.textContent =
                    `📍 Current Location`;


            } catch (error) {

                console.error(error);

                weatherCondition.textContent =
                    "Weather unavailable";

            }


            weatherCard.classList.remove(
                "loading"
            );

        },


        function() {

            weatherCondition.textContent =
                "Location permission denied";

            weatherLocation.textContent =
                "📍 Search a city instead";

            weatherCard.classList.remove(
                "loading"
            );

        }

    );

}


/* =====================================================
   SEARCH BUTTON
===================================================== */

if (weatherSearchButton) {

    weatherSearchButton.onclick =
        function() {

            searchWeather(
                weatherSearchInput.value
            );

        };

}


/* =====================================================
   ENTER KEY
===================================================== */

if (weatherSearchInput) {

    weatherSearchInput.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                searchWeather(
                    weatherSearchInput.value
                );

            }

        }
    );

}


/* =====================================================
   CURRENT LOCATION BUTTON
===================================================== */

if (weatherLocationButton) {

    weatherLocationButton.onclick =
        getCurrentLocationWeather;

}


/* =====================================================
   REFRESH BUTTON
===================================================== */

if (weatherRefresh) {

    weatherRefresh.onclick =
        function() {

            const lastCity =
                localStorage.getItem(
                    "lastWeatherCity"
                );


            if (lastCity) {

                searchWeather(lastCity);

            } else {

                getCurrentLocationWeather();

            }

        };

}


/* =====================================================
   LOAD LAST CITY
===================================================== */

const lastWeatherCity =
    localStorage.getItem(
        "lastWeatherCity"
    );


if (lastWeatherCity) {

    weatherSearchInput.value =
        lastWeatherCity;

    searchWeather(
        lastWeatherCity
    );

} else {

    getCurrentLocationWeather();

}

/* =====================================================
   LIVE CLOCK
===================================================== */

const liveTime =
    document.getElementById("liveTime");

const livePeriod =
    document.getElementById("livePeriod");

const liveDate =
    document.getElementById("liveDate");

const timezoneSelect =
    document.getElementById("timezoneSelect");

const clockLocation =
    document.getElementById("clockLocation");


/* ================= TIMEZONE LOCATIONS ================= */

const timezoneNames = {

    "Asia/Kolkata":
        "Chandigarh, India",

    "America/New_York":
        "New York, USA",

    "America/Los_Angeles":
        "Los Angeles, USA",

    "Europe/London":
        "London, UK",

    "Europe/Paris":
        "Paris, France",

    "Asia/Dubai":
        "Dubai, UAE",

    "Asia/Singapore":
        "Singapore",

    "Asia/Tokyo":
        "Tokyo, Japan",

    "Australia/Sydney":
        "Sydney, Australia"

};


/* ================= UPDATE CLOCK ================= */

function updateLiveClock() {

    if (!liveTime || !liveDate)
        return;


    const timezone =
        timezoneSelect
            ? timezoneSelect.value
            : "Asia/Kolkata";


    const now =
        new Date();


    /* TIME */

    const timeString =
        new Intl.DateTimeFormat(
            "en-US",
            {
                timeZone: timezone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true
            }
        ).formatToParts(now);


    let hour = "";
    let minute = "";
    let second = "";
    let period = "";


    timeString.forEach(function (part) {

        if (part.type === "hour")
            hour = part.value;

        if (part.type === "minute")
            minute = part.value;

        if (part.type === "second")
            second = part.value;

        if (part.type === "dayPeriod")
            period = part.value;

    });


    liveTime.textContent =
        `${hour}:${minute}:${second}`;


    if (livePeriod) {

        livePeriod.textContent =
            period;

    }


    /* DATE */

    liveDate.textContent =
        new Intl.DateTimeFormat(
            "en-IN",
            {
                timeZone: timezone,
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(now);


    /* LOCATION */

    if (clockLocation) {

        clockLocation.textContent =
            timezoneNames[timezone] ||
            timezone;

    }

}


/* ================= TIMEZONE CHANGE ================= */

if (timezoneSelect) {

    timezoneSelect.addEventListener(
        "change",
        function () {

            updateLiveClock();

        }
    );

}


/* ================= START CLOCK ================= */

updateLiveClock();


setInterval(
    updateLiveClock,
    1000
);
