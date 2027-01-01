
console.log("YouTube Focus Mode - Day 5");


// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const toggleButton =
  document.getElementById("toggleButton");

const modeStatus =
  document.getElementById("modeStatus");

const modeIcon =
  document.getElementById("modeIcon");

const timerDisplay =
  document.getElementById("timerDisplay");

const timerButton =
  document.getElementById("timerButton");

const timerStatus =
  document.getElementById("timerStatus");

const goalInput =
  document.getElementById("goalInput");

const saveGoalButton =
  document.getElementById("saveGoalButton");

const progressText =
  document.getElementById("progressText");

const progressPercent =
  document.getElementById("progressPercent");

const progressBar =
  document.getElementById("progressBar");


// ======================================
// 2. TIMER DEFAULT DATA
// ======================================

function getToday() {

  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDefaultTimer() {

  return {
    date: getToday(),
    isRunning: false,
    startedAt: null,
    elapsedMs: 0,
    goalMinutes: 60
  };

}


// ======================================
// 3. FORMAT TIME
// ======================================

function formatTime(milliseconds) {

  const totalSeconds = Math.floor(
    milliseconds / 1000
  );

  const hours = Math.floor(
    totalSeconds / 3600
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0")
  ].join(":");

}


// ======================================
// 4. CALCULATE ELAPSED TIME
// ======================================

function getElapsedTime(timer) {

  if (timer.isRunning && timer.startedAt) {

    return timer.elapsedMs +
      (Date.now() - timer.startedAt);

  }

  return timer.elapsedMs;

}


// ======================================
// 5. UPDATE TIMER UI
// ======================================

let currentTimer = getDefaultTimer();

function updateTimerUI() {

  const elapsed = getElapsedTime(currentTimer);

  const goal = currentTimer.goalMinutes;

  const elapsedMinutes = elapsed / 60000;

  const percentage = Math.min(
    (elapsedMinutes / goal) * 100,
    100
  );

  timerDisplay.textContent =
    formatTime(elapsed);

  timerStatus.textContent =
    currentTimer.isRunning
      ? "Session running"
      : elapsed > 0
        ? "Session paused"
        : "Not started";

  timerButton.textContent =
    currentTimer.isRunning
      ? "Pause Session"
      : "Start Session";

  progressText.textContent =
    `${Math.floor(elapsedMinutes)} / ${goal} min`;

  progressPercent.textContent =
    `${Math.floor(percentage)}%`;

  progressBar.style.width =
    `${percentage}%`;

  goalInput.value = goal;

  if (elapsedMinutes >= goal) {

    timerStatus.textContent =
      "Daily goal completed! 🎉";

  }

}


// ======================================
// 6. LOAD TIMER FROM CHROME STORAGE
// ======================================

async function loadTimer() {

  try {

    const result = await chrome.storage.local.get({
      studyTimer: getDefaultTimer()
    });

    currentTimer = result.studyTimer;

    // Reset daily timer when the date changes
    if (currentTimer.date !== getToday()) {

      currentTimer = {
        ...currentTimer,
        date: getToday(),
        isRunning: false,
        startedAt: null,
        elapsedMs: 0
      };

      await saveTimer();

    }

    updateTimerUI();

  } catch (error) {

    console.error("Timer loading error:", error);

  }

}


// ======================================
// 7. SAVE TIMER
// ======================================

async function saveTimer() {

  await chrome.storage.local.set({
    studyTimer: currentTimer
  });

}


// ======================================
// 8. START AND PAUSE TIMER
// ======================================

timerButton.addEventListener(
  "click",
  async () => {

    timerButton.disabled = true;

    try {

      if (currentTimer.isRunning) {

        // Pause timer
        currentTimer.elapsedMs =
          getElapsedTime(currentTimer);

        currentTimer.isRunning = false;

        currentTimer.startedAt = null;

      } else {

        // Start timer
        currentTimer.isRunning = true;

        currentTimer.startedAt = Date.now();

      }

      await saveTimer();

      updateTimerUI();

    } catch (error) {

      console.error("Timer update error:", error);

    } finally {

      timerButton.disabled = false;

    }

  }
);


// ======================================
// 9. SAVE DAILY GOAL
// ======================================

saveGoalButton.addEventListener(
  "click",
  async () => {

    const goal = Number(goalInput.value);

    if (
      !Number.isInteger(goal) ||
      goal < 1 ||
      goal > 1440
    ) {

      alert("Enter a goal between 1 and 1440 minutes.");

      goalInput.value = currentTimer.goalMinutes;

      return;
    }

    currentTimer.goalMinutes = goal;

    await saveTimer();

    updateTimerUI();

  }
);


// ======================================
// 10. STUDY MODE TOGGLE
// ======================================

async function loadStudyMode() {

  try {

    const result = await chrome.storage.local.get({
      studyMode: false
    });

    updateStudyModeUI(result.studyMode);

    toggleButton.disabled = false;

  } catch (error) {

    console.error("Study Mode loading error:", error);

  }

}


function updateStudyModeUI(enabled) {

  if (enabled) {

    modeStatus.textContent =
      "Study Mode is active";

    modeIcon.textContent = "●";

    modeIcon.style.color = "#ff0033";

    toggleButton.textContent =
      "Turn Study Mode OFF";

    toggleButton.classList.add("active");

  } else {

    modeStatus.textContent =
      "Study Mode is inactive";

    modeIcon.textContent = "○";

    modeIcon.style.color = "#999";

    toggleButton.textContent =
      "Turn Study Mode ON";

    toggleButton.classList.remove("active");

  }

}


toggleButton.addEventListener(
  "click",
  async () => {

    toggleButton.disabled = true;

    try {

      const result = await chrome.storage.local.get({
        studyMode: false
      });

      const newState = !result.studyMode;

      await chrome.storage.local.set({
        studyMode: newState
      });

      updateStudyModeUI(newState);

    } catch (error) {

      console.error("Study Mode update error:", error);

    } finally {

      toggleButton.disabled = false;

    }

  }
);


// ======================================
// 11. REFRESH TIMER DISPLAY
// ======================================

// The timestamp calculation keeps the timer
// accurate even if the popup was closed.

setInterval(() => {

  updateTimerUI();

}, 1000);


// ======================================
// 12. INITIALIZE POPUP
// ======================================

async function initializePopup() {

  await Promise.all([
    loadTimer(),
    loadStudyMode()
  ]);

  timerButton.disabled = false;

}

initializePopup();


// ======================================
// OPEN SETTINGS PAGE
// ======================================

const settingsButton =
  document.getElementById("settingsButton");

settingsButton.addEventListener("click", () => {

  chrome.runtime.openOptionsPage();

});
