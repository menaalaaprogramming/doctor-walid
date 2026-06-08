/* =========================
   CONFIG
========================= */

const SECRET_KEY = "Doctor walid2026";

let data = JSON.parse(localStorage.getItem("clinicData")) || {};

/* =========================
   DATE SYSTEM
========================= */

function formatDate(d) {
  return (
    d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function getToday() {
  return formatDate(new Date());
}

let currentDate = getToday();

/* =========================
   STORAGE
========================= */

function syncData() {
  data = JSON.parse(localStorage.getItem("clinicData")) || {};
}

function save() {
  localStorage.setItem("clinicData", JSON.stringify(data));
  syncData();
}

/* =========================
   DAY SAFE INIT
========================= */

function getDay(dateKey) {
  if (!data[dateKey]) {
    data[dateKey] = {
      limit: 8,
      lockedAdd: false,
      patients: []
    };
  }

  if (!Array.isArray(data[dateKey].patients)) {
    data[dateKey].patients = [];
  }

  return data[dateKey];
}

/* =========================
   AUTH SYSTEM (FIXED)
   ❗ NO PERSIST LOGIN AFTER REFRESH
========================= */

function showLock() {
  document.getElementById("lockScreen").style.display = "flex";
  document.getElementById("app").style.display = "none";
}

function hideLock() {
  document.getElementById("lockScreen").style.display = "none";
  document.getElementById("app").style.display = "block";
}

/* ❗ لا تخزين دخول دائم */
function unlockSystem() {
  let key = document.getElementById("accessKey").value;

  if (key === SECRET_KEY) {
    sessionStorage.setItem("access", "granted"); // 🔥 مهم
    hideLock();
    init();
  } else {
    alert("Wrong Key");
  }
}

function logout() {
  sessionStorage.removeItem("access");
  location.reload();
}

/* =========================
   INIT ON LOAD (FIXED)
========================= */

window.onload = function () {
  // ❗ لازم يدخل password كل مرة بعد refresh
  if (sessionStorage.getItem("access") !== "granted") {
    showLock();
    return;
  }

  hideLock();
  init();
};

function init() {
  document.getElementById("date").value = currentDate;
  renderDay();
}

/* =========================
   DATE CONTROL
========================= */

function loadDate() {
  currentDate = document.getElementById("date").value;
  renderDay();
}

function selectToday() {
  currentDate = getToday();
  document.getElementById("date").value = currentDate;
  renderDay();
}

/* =========================
   ADD PATIENT
========================= */

function addPatient() {
  let name = document.getElementById("name").value.trim();
  if (!name) return;

  syncData();

  let day = getDay(currentDate);

  if (day.lockedAdd) {
    return alert("This day is locked for new bookings");
  }

  if (day.patients.length >= day.limit) {
    return alert("Daily limit reached");
  }

  if (day.patients.some(p => p.name === name)) {
    return alert("Patient already exists today");
  }

  day.patients.push({
    name,
    status: "waiting",
    time: new Date().toLocaleTimeString()
  });

  document.getElementById("name").value = "";

  save();
  renderDay();
}

/* =========================
   STATUS CONTROL
========================= */

function changeStatus(i, status) {
  syncData();

  let day = getDay(currentDate);
  if (!day.patients[i]) return;

  day.patients[i].status = status;

  save();
  renderDay();
}

/* =========================
   DELETE PATIENT
========================= */

function cancelPatient(i) {
  syncData();

  let day = getDay(currentDate);
  if (!day.patients[i]) return;

  day.patients.splice(i, 1);

  save();
  renderDay();
}

/* =========================
   DAY SETTINGS
========================= */

function setDayLimit() {
  let val = document.getElementById("dayLimit").value;

  if (!val || val < 1) return alert("Invalid limit");

  let day = getDay(currentDate);
  day.limit = parseInt(val);

  save();
  renderDay();
}

function lockDay() {
  let day = getDay(currentDate);
  day.lockedAdd = true;

  save();
  renderDay();
}

function unlockDay() {
  let day = getDay(currentDate);
  day.lockedAdd = false;

  save();
  renderDay();
}

/* =========================
   MAIN RENDER
========================= */

function renderDay() {
  syncData();

  let day = getDay(currentDate);

  document.getElementById("dayTitle").innerText = currentDate;

  let patients = day.patients || [];

  document.getElementById("total").innerText =
    patients.length;

  document.getElementById("waiting").innerText =
    patients.filter(p => p.status === "waiting").length;

  document.getElementById("progress").innerText =
    patients.filter(p => p.status === "inprogress").length;

  document.getElementById("done").innerText =
    patients.filter(p => p.status === "done").length;

  document.getElementById("dayLimit").value = day.limit;

  let ul = document.getElementById("list");
  if (!ul) return;

  ul.innerHTML = "";

  patients.forEach((p, i) => {
    let li = document.createElement("li");

    li.innerHTML = `
      <span>
        <strong>${p.name}</strong><br>
        <small>${p.time}</small>
      </span>

      <div class="actions">
        ${p.status === "waiting" ? `
          <button onclick="changeStatus(${i}, 'inprogress')">Start</button>
          <button onclick="cancelPatient(${i})">Cancel</button>
        ` : ""}

        ${p.status === "inprogress" ? `
          <button onclick="changeStatus(${i}, 'done')">Done</button>
          <button onclick="cancelPatient(${i})">Cancel</button>
        ` : ""}

        ${p.status === "done" ? `<span>✔ Done</span>` : ""}
      </div>
    `;

    ul.appendChild(li);
  });
}