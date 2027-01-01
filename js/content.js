
console.log("YouTube Focus Mode: Content script loaded");

// Default settings
let studyModeEnabled = false;

let focusSettings = {
  hideShorts: true,
  hideHomeFeed: true,
  hideSuggestions: true
};

// Prevent repeated navigation checks
let navigationCheckRunning = false;


// 1. Create CSS based on individual settings
function createFocusStyles() {
  let styleElement = document.getElementById("yt-focus-styles");

  if (!styleElement) {
    styleElement = document.createElement("style");
    styleElement.id = "yt-focus-styles";
    document.head.appendChild(styleElement);
  }

  const selectors = [];
  const active = 'body[data-yt-focus="on"] ';

  // Hide Shorts
  if (focusSettings.hideShorts) {
    selectors.push(
      active + "ytd-reel-shelf-renderer",
      active + "ytd-rich-shelf-renderer[is-shorts]",
      active + "ytd-reel-video-renderer",
      active + 'ytd-guide-entry-renderer:has(a[title="Shorts"])',
      active + 'ytd-mini-guide-entry-renderer:has(a[title="Shorts"])',
      active + 'ytd-guide-entry-renderer:has(a[href^="/shorts"])',
      active + 'ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])'
    );
  }

  // Hide Home Feed
  if (focusSettings.hideHomeFeed) {
    selectors.push(
      active + 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer'
    );
  }

  // Hide Suggested Videos
  if (focusSettings.hideSuggestions) {
    selectors.push(
      active + "ytd-watch-next-secondary-results-renderer"
    );
  }

  styleElement.textContent = selectors.length
    ? `
      ${selectors.join(",\n")} {
        display: none !important;
      }
    `
    : "";
}


// 2. Show Study Mode notification
function updateFocusNotice() {
  let notice = document.getElementById("yt-focus-notice");

  if (!notice) {
    notice = document.createElement("div");
    notice.id = "yt-focus-notice";

    notice.textContent = "🎯 Study Mode is ON";

    Object.assign(notice.style, {
      position: "fixed",
      top: "15px",
      right: "15px",
      zIndex: "999999",
      background: "#202020",
      color: "#ffffff",
      padding: "12px 18px",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      fontFamily: "Arial, sans-serif",
      boxShadow: "0 4px 12px rgba(0,0,0,0.25)"
    });

    document.body.appendChild(notice);
  }
}


// 3. Remove Study Mode
function removeFocusMode() {
  document.body.removeAttribute("data-yt-focus");

  const styleElement = document.getElementById("yt-focus-styles");

  if (styleElement) {
    styleElement.remove();
  }

  const notice = document.getElementById("yt-focus-notice");

  if (notice) {
    notice.remove();
  }
}


// 4. Apply Study Mode
function applyFocusMode() {
  if (!document.body) return;

  if (studyModeEnabled) {
    document.body.setAttribute("data-yt-focus", "on");

    createFocusStyles();
    updateFocusNotice();
  } else {
    removeFocusMode();
  }
}


// 5. Block direct Shorts page
function blockShortsPage() {
  if (!studyModeEnabled || !focusSettings.hideShorts) {
    return;
  }

  if (window.location.pathname.startsWith("/shorts")) {
    document.querySelectorAll("video").forEach(video => {
      video.pause();
    });

    window.location.replace("https://www.youtube.com/");
  }
}


// 6. Handle YouTube navigation
function handleNavigation() {
  if (navigationCheckRunning) return;

  navigationCheckRunning = true;

  setTimeout(() => {
    applyFocusMode();
    blockShortsPage();

    navigationCheckRunning = false;
  }, 300);
}


// 7. Load settings from Chrome Storage
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get({
      studyMode: false,
      focusSettings: {
        hideShorts: true,
        hideHomeFeed: true,
        hideSuggestions: true
      }
    });

    studyModeEnabled = result.studyMode;

    focusSettings = {
      hideShorts: true,
      hideHomeFeed: true,
      hideSuggestions: true,
      ...result.focusSettings
    };

    applyFocusMode();
    blockShortsPage();

  } catch (error) {
    console.error("Unable to load Focus Mode settings:", error);
  }
}


// 8. Listen for settings changes
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;

  if (changes.studyMode) {
    studyModeEnabled = changes.studyMode.newValue;
  }

  if (changes.focusSettings) {
    focusSettings = {
      hideShorts: true,
      hideHomeFeed: true,
      hideSuggestions: true,
      ...changes.focusSettings.newValue
    };
  }

  applyFocusMode();
  blockShortsPage();
});


// 9. Listen for YouTube SPA navigation
window.addEventListener("yt-navigate-finish", handleNavigation);
window.addEventListener("popstate", handleNavigation);
window.addEventListener("yt-page-data-updated", handleNavigation);


// 10. Initialize extension
loadSettings();
