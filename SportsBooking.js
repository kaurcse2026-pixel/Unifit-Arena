var facilities = [
  { id: "cardio", name: "Cardio Gym", capacity: 20, image: "pic-cardio" },
  {
    id: "weights",
    name: "Weight Training",
    capacity: 12,
    image: "pic-dumbbell",
  }, 
  {
    id: "badminton",
    name: "Badminton Court",
    capacity: 4,
    image: "pic-racket",
  },
  { id: "tt", name: "TT Room", capacity: 4, image: "pic-ttbat" },
  {
    id: "basketball",
    name: "Basketball Court",
    capacity: 10,
    image: "pic-basketball",
  },
  {
    id: "football",
    name: "Football Ground",
    capacity: 22,
    image: "pic-football",
  },
  { id: "cricket", name: "Cricket Net", capacity: 8, image: "pic-cricketbat" },
  {
    id: "volleyball",
    name: "Volleyball Court",
    capacity: 12,
    image: "pic-volleyball",
  },
];

// equipment (stock = how many items we have)
var equipment = [
  { id: "racket", name: "Badminton racket", stock: 10, image: "pic-racket" },
  { id: "shuttle", name: "Shuttlecock", stock: 20, image: "pic-shuttle" },
  { id: "basketball", name: "Basketball", stock: 8, image: "pic-basketball" },
  { id: "ttbat", name: "TT bat", stock: 12, image: "pic-ttbat" },
  { id: "ttball", name: "TT ball", stock: 20, image: "pic-ttball" },
  { id: "football", name: "Football", stock: 8, image: "pic-football" },
  { id: "cricketbat", name: "Cricket bat", stock: 6, image: "pic-cricketbat" },
  {
    id: "cricketball",
    name: "Cricket ball",
    stock: 10,
    image: "pic-cricketball",
  },
  { id: "volleyball", name: "Volleyball", stock: 6, image: "pic-volleyball" },
  { id: "dumbbell", name: "Dumbbell pair", stock: 10, image: "pic-dumbbell" },
];

// slot start times in minutes (360 = 6:00 AM, 960 = 4:00 PM). Each slot is 45 minutes.
var times = [360, 405, 450, 495, 960, 1005, 1050, 1095, 1140];

// ===== VARIABLES =====
var step = 1; // which step we are on
var selectedSlot = null; // the slot the student clicked
var selectedFacility = null; // the facility the student clicked
var quantities = {}; // how many of each equipment, example: { racket: 2 }
var savedInMemory = []; // used only if the browser does not allow saving

// get the elements from the page
var facilityBox = document.getElementById("facilityBox");
var facilityList = document.getElementById("facilityList");
var dateInput = document.getElementById("date");
var slotsDiv = document.getElementById("slots");
var gearList = document.getElementById("gearList");
var errorBox = document.getElementById("error");
var backBtn = document.getElementById("backBtn");
var nextBtn = document.getElementById("nextBtn");

// ===== TODAY'S DATE =====
var now = new Date();
var year = now.getFullYear();
var month = now.getMonth() + 1;
var day = now.getDate();
if (month < 10) {
  month = "0" + month;
}
if (day < 10) {
  day = "0" + day;
}
var todayText = year + "-" + month + "-" + day;

dateInput.value = todayText;
dateInput.min = todayText;

// ===== SMALL HELPER FUNCTIONS =====

// turn 405 into "6:45 AM"
function formatTime(minutes) {
  var hour = Math.floor(minutes / 60);
  var min = minutes % 60;
  var ampm = "AM";
  if (hour >= 12) {
    ampm = "PM";
  }
  if (hour > 12) {
    hour = hour - 12;
  }
  if (min < 10) {
    min = "0" + min;
  }
  return hour + ":" + min + " " + ampm;
}

// get all saved bookings from the browser
function getBookings() {
  try {
    var saved = localStorage.getItem("arena_bookings");
    if (saved === null) {
      return [];
    }
    return JSON.parse(saved);
  } catch (e) {
    return savedInMemory; // the browser blocked saving, so use the list in memory
  }
}

// save the bookings list in the browser
function saveBookings(list) {
  savedInMemory = list;
  try {
    localStorage.setItem("arena_bookings", JSON.stringify(list));
  } catch (e) {
    // the browser blocked saving, nothing else to do
  }
}

// which option did the student pick: ground / equipment / both
function getMode() {
  var radios = document.getElementsByName("mode");
  for (var i = 0; i < radios.length; i++) {
    if (radios[i].checked) {
      return radios[i].value;
    }
  }
  return "";
}

// find the facility object from its id
function getFacility(id) {
  for (var i = 0; i < facilities.length; i++) {
    if (facilities[i].id === id) {
      return facilities[i];
    }
  }
  return null;
}

// find the picture of an equipment item from its id
function getEquipmentImage(id) {
  for (var i = 0; i < equipment.length; i++) {
    if (equipment[i].id === id) {
      return equipment[i].image;
    }
  }
  return "";
}

// how many people already booked this facility at this date and time
function countFacility(facilityId, date, time) {
  var bookings = getBookings();
  var count = 0;
  for (var i = 0; i < bookings.length; i++) {
    if (
      bookings[i].status === "confirmed" &&
      bookings[i].fac === facilityId &&
      bookings[i].date === date &&
      bookings[i].start === time
    ) {
      count = count + 1;
    }
  }
  return count;
}

// how many of one equipment item are already taken at this date and time
function countGear(gearId, date, time) {
  var bookings = getBookings();
  var count = 0;
  for (var i = 0; i < bookings.length; i++) {
    if (
      bookings[i].status === "confirmed" &&
      bookings[i].date === date &&
      bookings[i].start === time
    ) {
      for (var j = 0; j < bookings[i].gear.length; j++) {
        if (bookings[i].gear[j].id === gearId) {
          count = count + bookings[i].gear[j].qty;
        }
      }
    }
  }
  return count;
}

// how many of one item are still free for the chosen date and slot
function gearLeft(item) {
  return item.stock - countGear(item.id, dateInput.value, selectedSlot);
}

// the list of equipment the student wants: [ {id, name, qty}, ... ]
function getSelectedGear() {
  var chosen = [];
  for (var i = 0; i < equipment.length; i++) {
    var qty = quantities[equipment[i].id];
    if (qty > 0) {
      chosen.push({ id: equipment[i].id, name: equipment[i].name, qty: qty });
    }
  }
  return chosen;
}

// turn the gear list into text like "Badminton racket x 2, TT ball x 4"
function gearToText(gear) {
  if (gear.length === 0) {
    return "None";
  }
  var parts = [];
  for (var i = 0; i < gear.length; i++) {
    parts.push(gear[i].name + " x " + gear[i].qty);
  }
  return parts.join(", ");
}

// ===== STEP 1: facility cards =====

// makes ONE facility card
function addFacilityCard(facility) {
  var card = document.createElement("div");
  card.className = "card clickable";
  if (selectedFacility === facility.id) {
    card.className = "card clickable selected";
  }

  card.innerHTML =
    "<span class='pic " +
    facility.image +
    "' role='img' aria-label='" +
    facility.name +
    "'></span>" +
    "<h4>" +
    facility.name +
    "</h4>" +
    "<p>Capacity: " +
    facility.capacity +
    "</p>";

  card.onclick = function () {
    selectedFacility = facility.id;
    makeFacilityCards(); // draw again so the selected card is highlighted
  };

  facilityList.appendChild(card);
}

// makes all the facility cards
function makeFacilityCards() {
  facilityList.innerHTML = "";
  for (var i = 0; i < facilities.length; i++) {
    addFacilityCard(facilities[i]);
  }
}

// show or hide the facility cards depending on the option
function updateFacilityBox() {
  var mode = getMode();
  if (mode === "ground" || mode === "both") {
    facilityBox.classList.remove("hidden");
  } else {
    facilityBox.classList.add("hidden");
  }
}

var radios = document.getElementsByName("mode");
for (var r = 0; r < radios.length; r++) {
  radios[r].onclick = updateFacilityBox;
}

// ===== STEP 2: slot buttons =====

// makes ONE slot button
function addSlotButton(time) {
  var button = document.createElement("button");
  var mode = getMode();
  var text = formatTime(time);
  var disabled = false;

  if (mode === "equipment") {
    text = text + " (open)";
  } else {
    var facility = getFacility(selectedFacility);
    var left =
      facility.capacity - countFacility(facility.id, dateInput.value, time);
    if (left <= 0) {
      text = text + " (full)";
      disabled = true;
    } else {
      text = text + " (" + left + " left)";
    }
  }

  // do not allow slots that already passed today
  var minutesNow = now.getHours() * 60 + now.getMinutes();
  if (dateInput.value === todayText && time <= minutesNow) {
    text = formatTime(time) + " (passed)";
    disabled = true;
  }

  button.textContent = text;
  button.disabled = disabled;

  if (selectedSlot === time) {
    button.className = "selected";
  }

  button.onclick = function () {
    selectedSlot = time;
    makeSlots(); // draw again so the selected slot is highlighted
  };

  slotsDiv.appendChild(button);
}

// makes all the slot buttons
function makeSlots() {
  slotsDiv.innerHTML = "";
  for (var i = 0; i < times.length; i++) {
    addSlotButton(times[i]);
  }
}

// when the date changes, the student must pick the slot again
dateInput.onchange = function () {
  selectedSlot = null;
  makeSlots();
};

// ===== STEP 3: equipment cards with quantity =====

// makes ONE equipment card
function addGearCard(item) {
  var left = gearLeft(item);
  var qty = quantities[item.id];
  if (qty === undefined) {
    qty = 0;
  }
  if (qty > left) {
    qty = left;
  }
  quantities[item.id] = qty;

  var card = document.createElement("div");
  card.className = "card";
  card.innerHTML =
    "<span class='pic " +
    item.image +
    "' role='img' aria-label='" +
    item.name +
    "'></span>" +
    "<h4>" +
    item.name +
    "</h4>" +
    "<p>" +
    left +
    " available</p>" +
    "<input type='number' min='0' max='" +
    left +
    "' value='" +
    qty +
    "'>";

  // when the student types a number, save it
  var box = card.getElementsByTagName("input")[0];
  box.oninput = function () {
    quantities[item.id] = Math.floor(Number(box.value));
  };

  gearList.appendChild(card);
}

// makes all the equipment cards
function makeGearCards() {
  gearList.innerHTML = "";
  for (var i = 0; i < equipment.length; i++) {
    addGearCard(equipment[i]);
  }
}

// ===== STEP 4: summary =====
function showSummary() {
  var mode = getMode();
  var text = "<p><b>Summary</b></p>";

  if (mode === "equipment") {
    text += "<p>Facility: not needed</p>";
  } else {
    text += "<p>Facility: " + getFacility(selectedFacility).name + "</p>";
  }
  text += "<p>Date: " + dateInput.value + "</p>";
  text += "<p>Slot: " + formatTime(selectedSlot) + "</p>";
  if (mode !== "ground") {
    text += "<p>Equipment: " + gearToText(getSelectedGear()) + "</p>";
  }
  document.getElementById("summary").innerHTML = text;
}

// ===== SHOWING THE STEPS =====
function showStep(n) {
  step = n;

  // hide all steps first
  for (var i = 1; i <= 4; i++) {
    document.getElementById("step" + i).classList.add("hidden");
  }
  // show only the one we want
  document.getElementById("step" + n).classList.remove("hidden");

  // progress text (ground only has 3 steps because it skips equipment)
  var total = 4;
  var current = n;
  if (getMode() === "ground") {
    total = 3;
    if (n === 4) {
      current = 3;
    }
  }
  document.getElementById("progress").textContent =
    "Step " + current + " of " + total;

  // back button is hidden on the first step
  if (n === 1) {
    backBtn.classList.add("hidden");
  } else {
    backBtn.classList.remove("hidden");
  }

  // the last step has a different button text
  if (n === 4) {
    nextBtn.textContent = "Confirm booking";
  } else {
    nextBtn.textContent = "Next";
  }

  // do extra work for some steps
  if (n === 2) {
    makeSlots();
  }
  if (n === 3) {
    makeGearCards();
  }
  if (n === 4) {
    showSummary();
  }
}

// ===== CHECKING WHAT THE STUDENT ENTERED =====
// returns an error message, or "" if everything is fine
function checkStep() {
  var mode = getMode();

  if (step === 1) {
    if (mode === "") {
      return "Please choose what you need.";
    }
    if (mode !== "equipment" && selectedFacility === null) {
      return "Please click on a facility.";
    }
  }

  if (step === 2) {
    if (selectedSlot === null) {
      return "Please pick a slot.";
    }
  }

  if (step === 3) {
    var gear = getSelectedGear();
    if (gear.length === 0) {
      return "Please enter a quantity for at least one item.";
    }
    // check that we have enough of each item
    for (var i = 0; i < equipment.length; i++) {
      var qty = quantities[equipment[i].id];
      if (qty < 0 || isNaN(qty)) {
        return "Quantity of " + equipment[i].name + " is not valid.";
      }
      if (qty > gearLeft(equipment[i])) {
        return (
          "Only " +
          gearLeft(equipment[i]) +
          " " +
          equipment[i].name +
          " available in this slot."
        );
      }
    }
  }

  if (step === 4) {
    var name = document.getElementById("name").value.trim();
    var roll = document.getElementById("roll").value.trim().toUpperCase();

    if (name.length < 2) {
      return "Please enter your full name.";
    }
    if (roll.length < 5) {
      return "Please enter a valid roll number (at least 5 characters).";
    }

    // check this student's other bookings on the same day
    var bookings = getBookings();
    var sameDay = 0;
    for (var j = 0; j < bookings.length; j++) {
      if (
        bookings[j].status === "confirmed" &&
        bookings[j].roll === roll &&
        bookings[j].date === dateInput.value
      ) {
        sameDay = sameDay + 1;
        if (bookings[j].start === selectedSlot) {
          return "You already have a booking in this slot.";
        }
      }
    }
    if (sameDay >= 2) {
      return "You can book only 2 sessions a day.";
    }
  }

  return "";
}

// ===== SAVING THE BOOKING =====
function saveBooking() {
  var mode = getMode();
  var facilityId = null;
  var facilityName = "Equipment pickup";

  if (mode !== "equipment") {
    facilityId = selectedFacility;
    facilityName = getFacility(selectedFacility).name;
  }

  var gear = [];
  if (mode !== "ground") {
    gear = getSelectedGear();
  }

  // choose one picture for this booking (the My bookings page shows it)
  var bookingImage = "";
  if (mode !== "equipment") {
    bookingImage = getFacility(selectedFacility).image;
  } else {
    bookingImage = getEquipmentImage(gear[0].id);
  }

  var booking = {
    id: "ARN-" + Math.floor(Math.random() * 900000 + 100000),
    name: document.getElementById("name").value.trim(),
    roll: document.getElementById("roll").value.trim().toUpperCase(),
    mode: mode,
    fac: facilityId,
    facName: facilityName,
    image: bookingImage,
    date: dateInput.value,
    start: selectedSlot,
    end: selectedSlot + 45,
    gear: gear,
    status: "confirmed",
  };

  var bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);

  // remember this roll number for the My bookings page
  try {
    localStorage.setItem("arena_last_roll", booking.roll);
  } catch (e) {
    // the browser blocked saving, nothing else to do
  }

  showPass(booking);
}

// ===== SHOWING THE BOOKING PASS =====
function showPass(booking) {
  var html = "<h2>Booking confirmed!</h2>";
  html += "<p><b>Pass ID:</b> " + booking.id + "</p>";
  html += "<p><b>Facility:</b> " + booking.facName + "</p>";
  html += "<p><b>Name:</b> " + booking.name + "</p>";
  html += "<p><b>Roll number:</b> " + booking.roll + "</p>";
  html += "<p><b>Date:</b> " + booking.date + "</p>";
  html +=
    "<p><b>Time:</b> " +
    formatTime(booking.start) +
    " to " +
    formatTime(booking.end) +
    "</p>";
  html += "<p><b>Equipment:</b> " + gearToText(booking.gear) + "</p>";
  html += "<button onclick='window.print()'>Print pass</button>";
  html += "<button onclick='location.reload()'>Book another</button>";

  document.getElementById("formBox").classList.add("hidden");
  document.getElementById("progress").classList.add("hidden");
  document.getElementById("pass").innerHTML = html;
  document.getElementById("pass").classList.remove("hidden");
}

// ===== NEXT AND BACK BUTTONS =====
nextBtn.onclick = function () {
  var message = checkStep();
  if (message !== "") {
    errorBox.textContent = message;
    return;
  }
  errorBox.textContent = "";

  // the student may have changed the facility, so choose the slot again
  if (step === 1) {
    selectedSlot = null;
  }

  if (step === 4) {
    saveBooking();
  } else if (step === 2 && getMode() === "ground") {
    showStep(4); // ground only skips the equipment step
  } else {
    showStep(step + 1);
  }
};

backBtn.onclick = function () {
  errorBox.textContent = "";
  if (step === 4 && getMode() === "ground") {
    showStep(2);
  } else {
    showStep(step - 1);
  }
};

// ===== HERO 3D CARD (turns when the mouse moves) =====
var heroArea = document.getElementById("hero3d");
var stage = document.getElementById("stage");

heroArea.onmousemove = function (e) {
  var box = heroArea.getBoundingClientRect();
  var x = (e.clientX - box.left) / box.width - 0.5;
  var y = (e.clientY - box.top) / box.height - 0.5;
  stage.style.setProperty("--ry", -20 + x * 26 + "deg");
  stage.style.setProperty("--rx", 8 - y * 20 + "deg");
};

heroArea.onmouseleave = function () {
  stage.style.setProperty("--ry", "-20deg");
  stage.style.setProperty("--rx", "8deg");
};

// ===== START =====
makeFacilityCards();
showStep(1);

