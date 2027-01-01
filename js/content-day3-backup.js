
console.log("YouTube Focus Mode loaded!");

// ======================================
// 1. STUDY MODE STATE
// ======================================

let studyModeEnabled = false;


// ======================================
// 2. CREATE DISTRACTION BLOCKER CSS
// ======================================

function createFocusStyles() {

  // Avoid creating duplicate styles
  let styleElement = document.getElementById(
    "yt-focus-styles"
  );

  if (!styleElement) {

    styleElement = document.createElement("style");

    styleElement.id = "yt-focus-styles";

    document.head.appendChild(styleElement);
  }

  styleElement.textContent = `

    /* =================================
       HIDE SHORTS SHELVES
    ================================= */

    body[data-yt-focus="on"]
    ytd-reel-shelf-renderer,

    body[data-yt-focus="on"]
    ytd-rich-shelf-renderer[is-shorts],

    body[data-yt-focus="on"]
    ytd-reel-video-renderer {

      display: none !important;
    }


    /* =================================
       HIDE SHORTS SIDEBAR
    ================================= */

    body[data-yt-focus="on"]
    ytd-guide-entry-renderer:has(a[title="Shorts"]),

    body[data-yt-focus="on"]
    ytd-mini-guide-entry-renderer:has(a[title="Shorts"]),

    body[data-yt-focus="on"]
    ytd-guide-entry-renderer:has(a[href^="/shorts"]),

    body[data-yt-focus="on"]
    ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]) {

      display: none !important;
    }


    /* =================================
       HIDE YOUTUBE HOME FEED
    ================================= */

    body[data-yt-focus="on"]
    ytd-browse[page-subtype="home"]
    ytd-rich-grid-renderer {

      display: none !important;
    }


    /* =================================
       HIDE SUGGESTED VIDEOS
    ================================= */

    body[data-yt-focus="on"]
    ytd-watch-next-secondary-results-renderer {

      display: none !important;
    }

  `;
}


// ======================================
// 3. STUDY MODE NOTIFICATION
// ======================================

function updateFocusNotice(enabled) {

  const oldNotice = document.getElementById(
    "yt-focus-notice"
  );

  if (oldNotice) {
    oldNotice.remove();
  }

  if (!enabled) {
    return;
  }

  const notice = document.createElement("div");

  notice.id = "yt-focus-notice";

  notice.textContent = "🎯 Study Mode is ON";

  notice.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    z-index: 999999;
    background: #ff0033;
    color: white;
    padding: 12px 18px;
    border-radius: 10px;
    font-size: 14px;
    font-family: Arial, sans-serif;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  `;

  document.body.appendChild(notice);
}


// ======================================
// 4. BLOCK DIRECT SHORTS ACCESS
// ======================================

function blockShortsPage() {

  if (!studyModeEnabled) {
    return;
  }

  const currentPath = window.location.pathname;

  // Check whether the user is visiting Shorts
  if (currentPath.startsWith("/shorts")) {

    console.log("Shorts blocked!");

    // Stop any currently playing video
    document.querySelectorAll("video").forEach(video => {
      video.pause();
    });

    // Redirect to YouTube homepage
    window.location.replace(
      "https://www.youtube.com/"
    );
  }
}


// ======================================
// 5. APPLY STUDY MODE
// ======================================

function applyStudyMode(enabled) {

  studyModeEnabled = enabled;

  if (enabled) {

    // Activate CSS
    createFocusStyles();

    // Activate focus mode
    document.body.setAttribute(
      "data-yt-focus",
      "on"
    );

    console.log("Study Mode ON");

    updateFocusNotice(true);

    // Check whether current page is Shorts
    blockShortsPage();

  } else {

    // Deactivate focus mode
    document.body.removeAttribute(
      "data-yt-focus"
    );

    // Remove all injected CSS
    const focusStyles = document.getElementById(
      "yt-focus-styles"
    );

    if (focusStyles) {
      focusStyles.remove();
    }

    console.log("Study Mode OFF");

    updateFocusNotice(false);
  }
}


// ======================================
// 6. LOAD SAVED STUDY MODE
// ======================================

function loadStudyMode() {

  chrome.storage.local.get(
    { studyMode: false },

    (result) => {

      if (chrome.runtime.lastError) {
        console.error(chrome.runtime.lastError);
        return;
      }

      applyStudyMode(result.studyMode);

    }
  );
}


// ======================================
// 7. LISTEN FOR POPUP CHANGES
// ======================================

chrome.storage.onChanged.addListener(
  (changes, areaName) => {

    if (
      areaName === "local" &&
      changes.studyMode
    ) {

      applyStudyMode(
        changes.studyMode.newValue
      );

    }

  }
);


// ======================================
// 8. HANDLE YOUTUBE NAVIGATION
// ======================================

// YouTube uses SPA navigation.
// This event fires after navigation finishes.

document.addEventListener(
  "yt-navigate-finish",
  () => {

    if (studyModeEnabled) {

      console.log("YouTube navigation detected");

      blockShortsPage();

    }

  }
);


// Handle browser back and forward
window.addEventListener("popstate", () => {

  if (studyModeEnabled) {
    blockShortsPage();
  }

});


// ======================================
// 9. INITIALIZE EXTENSION
// ======================================

loadStudyMode();

