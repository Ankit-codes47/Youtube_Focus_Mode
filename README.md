# YouTube Focus Mode

A Chrome extension that helps make YouTube less distracting while you study. Turn on Study Mode to hide selected recommendations and Shorts, and use the built-in session timer to track your study time and daily goal.

## Features

- Toggle Study Mode from the extension popup.
- Hide YouTube Shorts shelves and navigation links.
- Hide the recommended video feed on YouTube's home page.
- Hide suggested videos alongside watch pages.
- Redirect away from a Shorts page when Study Mode is active and Shorts are hidden.
- Start and pause a study session, with elapsed time retained when the popup closes.
- Set a daily study goal from 1 to 1,440 minutes and view progress in the popup.
- Reset elapsed session time automatically when the calendar date changes.

The three distraction filters can be selected on the settings page. They only take effect while Study Mode is on.

## Install locally

1. Download or clone this project.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Select **Load unpacked** and choose the project directory containing `manifest.json`.
5. Open YouTube and select the YouTube Focus Mode extension from Chrome's toolbar.

After changing the extension's source files, use **Reload** on its card at `chrome://extensions` to load the changes.

## Use

1. Open the extension popup and turn **Study Mode** on.
2. Select **Open Settings** to choose whether Shorts, the home feed, and watch-page suggestions are hidden.
3. In the popup, start or pause a study session.
4. Enter a daily goal in minutes and select **Save** to update the progress target.

Study Mode and filter preferences are saved in Chrome local extension storage. The timer measures the session started from the popup; it does not infer whether YouTube is actively being watched.

## Project structure

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension metadata, permissions, popup, settings page, and YouTube content script registration. |
| `popup.html`, `css/popup.css` | Popup interface and styling. |
| `js/popup.js` | Study Mode toggle, timer, daily goal, and popup behavior. |
| `options.html`, `css/options.css` | Distraction settings interface and styling. |
| `js/options.js` | Loads and saves filter preferences. |
| `js/content.js` | Applies filters on YouTube and handles YouTube's in-page navigation. |

## Permissions and data

The extension requests the `storage` permission to save Study Mode, filter preferences, and timer state in `chrome.storage.local`. It runs a content script on `https://www.youtube.com/*` to apply the selected filters. The project does not include a backend or transmit this information to a server.

## Compatibility

This project uses Chrome Extension Manifest V3 APIs and targets YouTube pages at `https://www.youtube.com/*`.
