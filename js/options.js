
console.log("YouTube Focus Settings loaded");

// Get settings elements
const hideShorts = document.getElementById("hideShorts");

const hideHomeFeed = document.getElementById("hideHomeFeed");

const hideSuggestions = document.getElementById("hideSuggestions");

const saveButton = document.getElementById("saveButton");

const saveStatus = document.getElementById("saveStatus");


// Default settings
const defaultSettings = {
  hideShorts: true,
  hideHomeFeed: true,
  hideSuggestions: true
};


// Load saved settings
async function loadSettings() {

  try {

    const result = await chrome.storage.local.get({
      focusSettings: defaultSettings
    });

    const settings = {
      ...defaultSettings,
      ...result.focusSettings
    };

    hideShorts.checked = settings.hideShorts;

    hideHomeFeed.checked = settings.hideHomeFeed;

    hideSuggestions.checked = settings.hideSuggestions;

  } catch (error) {

    console.error("Settings loading error:", error);

    saveStatus.textContent = "Unable to load settings";

  }

}


// Save settings
saveButton.addEventListener("click", async () => {

  saveButton.disabled = true;

  saveStatus.textContent = "Saving...";

  const settings = {
    hideShorts: hideShorts.checked,
    hideHomeFeed: hideHomeFeed.checked,
    hideSuggestions: hideSuggestions.checked
  };

  try {

    await chrome.storage.local.set({
      focusSettings: settings
    });

    saveStatus.textContent = "Settings saved successfully!";

  } catch (error) {

    console.error("Settings saving error:", error);

    saveStatus.textContent = "Unable to save settings";

  } finally {

    saveButton.disabled = false;

  }

});


// Initialize
loadSettings();
