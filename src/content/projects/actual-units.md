---
name: Actual Units — True-to-Screen Video Quality
tagline: Stops "Auto" quality from dropping your videos to low resolution.
kind: open-source
type: Browser Extension
emoji: 🎬
status: active
featured: true
order: 2
stack: [TypeScript, WebExtensions, Manifest V3]
links:
  - { label: GitHub, url: "https://github.com/ibo-umbrel/actual_units", note: "Source code, for developers" }
  - { label: Firefox Add-ons, url: "https://addons.mozilla.org/en-US/firefox/addon/actual-units/", note: "Add it to Firefox" }
  - { label: Edge Add-ons, url: "https://microsoftedge.microsoft.com/addons/detail/actual-units-smart-vide/mkfafbgdmdcajeebplbojbhoegbpfcob", note: "Add it to Microsoft Edge" }
  - { label: Releases, url: "https://github.com/ibo-umbrel/actual_units/releases", note: "Download files to install by hand" }
---

A browser extension for Firefox and Chromium browsers that sets video quality to the highest
resolution your screen can actually show: no more 360p blur on a 4K monitor, and no 4K stream
wasted on a 1080p one.

It works out the limit from your screen height and pixel density (using the 16:9 fit, so portrait
and ultrawide screens are handled too), keeps it within your min/max settings, and picks the best
quality the video offers at or below that. It re-checks on navigation, resize, fullscreen and
when you move the window to another monitor.

- **YouTube:** sets and keeps the quality, on watch pages and on YouTube videos embedded in other sites.
- **Patreon:** limits the HLS stream to what your screen can show and adds a quality button to the video.
- **Crunchyroll:** limits the episode's DASH stream the same way, with the same quality button.
- **Other sites:** shows the recommended quality in the popup.

A quality you pick with the quality button is remembered per site, so later videos start with it.
The popup and settings page follow the Windows 11 (Fluent) look with light and dark themes.
Settings sync across devices, and the extension makes no network requests of its own
([privacy policy](/privacy/actual-units)).
