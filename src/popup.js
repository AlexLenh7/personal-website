/* eslint-disable space-before-function-paren */
const tabsOptions = document.querySelectorAll(".tab");
const contents = document.querySelectorAll(".tab-content");

tabsOptions.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    // Remove all active classes
    tabsOptions.forEach((t) => t.classList.remove("active"));
    contents.forEach((c) => c.classList.remove("active"));

    // Add active to clicked tab + corresponding content
    tab.classList.add("active");
    contents[index].classList.add("active");
  });
});

const actionButtons = document.querySelectorAll(".setting-buttons");
const slider = document.querySelector(".tab_slider");

// check if there is a button state saved
chrome.storage.local.get("buttonState", (data) => {
  const buttonState = data.buttonState;
  // if there is no stored button state then default is block
  if (!buttonState) {
    const defaultButton = document.getElementById("block");
    defaultButton.classList.add("active");
    slider.style.backgroundColor = defaultButton.dataset.color;
  } else {
    // loop through all buttons to find stored button
    for (const btn of actionButtons) {
      // check if stored button is the same
      if (btn.id === buttonState.id) {
        btn.classList.add("active");
        slider.style.backgroundColor = buttonState.color;
        slider.style.transform = `translateX(${
          [...actionButtons].indexOf(btn) * 100
        }%)`;
      }
    }
  }
});

actionButtons.forEach((btn, index) => {
  btn.addEventListener("click", () => {
    // Move slider
    slider.style.transform = `translateX(${index * 100}%)`;

    // Change slider color
    slider.style.backgroundColor = btn.dataset.color;

    // Update active button
    actionButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    // create a dic to store buttons and their states
    const buttonState = { id: btn.id, color: btn.dataset.color };

    // save the button id in storage
    chrome.storage.local.set({ buttonState });
  });
});

const timeDisable = document.querySelector("#time-disable");
// grabs the button state
chrome.storage.local.get("timeDisableState", (data) => {
  const timeDisableState = data.timeDisableState;
  // checks if exists if it doesn't exist then the button is off
  // if it exists then button should be on
  if (!timeDisableState) {
    timeDisable.classList.remove("active");
  } else {
    timeDisable.classList.add("active");
  }
});

timeDisable.addEventListener("click", () => {
  const timeDisableState = { id: timeDisable.id };
  if (timeDisable.classList.contains("active")) {
    timeDisable.classList.remove("active");
    chrome.storage.local.remove("timeDisableState");
  } else {
    timeDisable.classList.add("active");
    // only add to storage if enabled
    chrome.storage.local.set({ timeDisableState });
  }
});

// load the time settings
chrome.storage.local.get("maxTime", (data) => {
  // always grab the entry and populate
  const rawHours = document.getElementById("time-field-hours");
  const rawMinutes = document.getElementById("time-field-minutes");
  const hourLabel = document.getElementById("label-hours");
  const minuteLabel = document.getElementById("label-minutes");
  const timeData = data.maxTime;
  rawHours.value = timeData.hours;
  rawMinutes.value = timeData.minutes;
  hourLabel.textContent = timeData.hlabel;
  minuteLabel.textContent = timeData.mlabel;
});

const timeInput = document.querySelectorAll(".time-input");
// when element loses focus
timeInput.forEach((timeVal) => {
  timeVal.addEventListener("blur", () => {
    const rawHours = document.getElementById("time-field-hours").value;
    const rawMinutes = document.getElementById("time-field-minutes").value;
    const hourLabel = document.getElementById("label-hours");
    const minuteLabel = document.getElementById("label-minutes");
    const hours = rawHours === "" ? 0 : parseInt(rawHours, 10);
    const minutes = rawMinutes === "" ? 0 : parseInt(rawMinutes, 10);
    // check if input is valid
    if (
      Number.isInteger(hours) &&
      Number.isInteger(minutes) &&
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59
    ) {
      // if it is valid then store value
      const maxTime = {
        hours: hours,
        minutes: minutes,
        hlabel: hourLabel.textContent,
        mlabel: minuteLabel.textContent,
      };
      // check if hour and minute label needs plural
      if (hours > 1) {
        hourLabel.textContent = "Hours";
        maxTime.hlabel = "Hours";
      } else {
        hourLabel.textContent = "Hour";
        maxTime.hlabel = "Hour";
      }
      if (minutes > 1) {
        minuteLabel.textContent = "Minutes";
        maxTime.mlabel = "Minutes";
      } else {
        minuteLabel.textContent = "Minute";
        maxTime.mlabel = "Minute";
      }
      chrome.storage.local.set({ maxTime });
    } else {
      timeInput.forEach((val) => (val.value = ""));
    }
  });
});

const dropdown = document.querySelector(".dropdown-mode");
const modeButtons = dropdown.querySelectorAll(".mode-button");

chrome.storage.local.get("modeState", (data) => {
  // grab the button state
  const storedBtn = data.modeState;
  if (storedBtn && storedBtn.id) {
    // grab the stored button if it exists
    const activeBtn = document.getElementById(storedBtn.id);
    if (activeBtn) {
      activeBtn.classList.add("active");
    }
  } else {
    // default to normal button if none is found
    const normalBtn = document.getElementById("setting-normal-mode");
    normalBtn.classList.add("active");
  }
});

// TODO: Change the note description to match active button
modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.classList.contains("active")) {
      dropdown.classList.toggle("show");
    } else {
      modeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      dropdown.classList.remove("show");
      const modeState = { id: btn.id };
      chrome.storage.local.set({ modeState });
    }
  });
});

// Dynamic website adding
const addWebsite = document.querySelector("#new-website");
const websiteList = document.getElementById("website-list");

// grabs the chrome local storage and pre populates the list
chrome.storage.local.get({ websites: [] }, (data) => {
  data.websites.forEach((site) => {
    createWebsite(site);
  });
});

// helper function creates and stores new website
function createWebsite(value) {
  const newWebsite = document.createElement("Input");
  newWebsite.type = "text";
  newWebsite.value = value;
  newWebsite.className = "website";

  newWebsite.addEventListener("input", () => {
    // check if website val is empty and removes it
    if (newWebsite.value.trim() === "") {
      websiteList.removeChild(newWebsite);
    }
    updateStorage();
  });
  websiteList.appendChild(newWebsite);
}

// helper function updates storage for curr list
function updateStorage() {
  const inputs = websiteList.querySelectorAll(".website");
  const websites = [];
  inputs.forEach((input) => {
    const val = input.value.trim();
    if (val !== "") {
      websites.push(val);
    }
  });
  chrome.storage.local.set({ websites });
}

addWebsite.addEventListener("keypress", (event) => {
  const websiteVal = addWebsite.value.trim();

  if (event.key === "Enter" && websiteVal !== "") {
    isDupe(websiteVal);
  }
});

// checks for dupes params: string
function isDupe(val) {
  const inputs = websiteList.querySelectorAll(".website");
  let dupe = false;

  // loop through all sites and check for dupe
  for (const site of inputs) {
    if (site.value.toLowerCase() === val.toLowerCase()) {
      dupe = true;
      break;
    }
  }
  // if no dupe then add to list
  if (!dupe) {
    createWebsite(val);
    // save to chrome local storage
    updateStorage();
    addWebsite.value = "";
  }
}

// Button to grab the current active tab site
const websiteAddButton = document.getElementById("website-add");
let url = null;
document.addEventListener("DOMContentLoaded", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    url = new URL(tabs[0].url).hostname;
    websiteAddButton.textContent += ` ${url}?`;
  });
});

websiteAddButton.addEventListener("click", () => {
  isDupe(url);
});
