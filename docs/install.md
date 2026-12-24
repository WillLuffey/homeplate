# Install HomePlate and set it as your home page

## Ways to use it

- **Online:** open [homeplate.page](https://homeplate.page), then set it as your browser's home page or startup page (steps below).
- **Install as an app:** on <https://homeplate.page>, Chrome, Edge and Brave offer to install HomePlate (the install icon in the address bar, or the Install button in Customize when the browser offers it); on Safari use _Add to Dock_ (Mac) or _Add to Home Screen_ (iPhone and iPad).
  It is the same page in its own window, with the same offline file cache.
  Customize → _Home page & app_ has the install button and step-by-step help for making HomePlate your home page in your browser.
  Nothing is collected, and no permission is asked for.
- **Offline copy:** download this repository (Code → Download ZIP), unzip it and double-click `site/index.html`.
  No server, no install.
  To use it as your home page, set it to the file's address (e.g. `file:///C:/Users/<you>/Desktop/HomePlate/site/index.html`).
- **New tab extension (optional, Chrome, Edge and Brave):** go to `chrome://extensions` (`edge://extensions` in Edge, `brave://extensions` in Brave), turn on Developer mode, choose _Load unpacked_ and pick the `site` folder inside the unzipped folder (the one with `manifest.json`).
  Every new tab then opens HomePlate.
  The manifest asks for **no permissions**.
  It isn't in any extension store and it is loaded from that folder, so keep the folder, and download a new copy to update it.
  The extension page can't use the service worker, so there is no offline file cache there; saved scores still show right away.
  Firefox and Safari aren't supported for the extension; use the home page steps instead.

## Set it as your home page

- **Chrome:** Settings → On startup → _Open a specific page or set of pages_ → add `https://homeplate.page`.
  For the Home button, Settings → Appearance → _Show home button_ → enter the address.
  Chrome has no setting for the new tab page without the extension.
- **Brave:** Settings → Get started → _On startup_ → _Open a specific page or set of pages_.
  For new tabs, Settings → New Tab Page → _New Tab Page shows_ → _Homepage_, and set the home page address under Appearance → _Show home button_.
- **Edge:** Settings → Start, home, and new tabs → _Open these pages_ → add the address.
- **Firefox:** Settings → Home → _Homepage and new windows_ → _Custom URLs_ → paste the address. Firefox can only put its own page on new tabs.
- **Safari:** Settings → General → _Homepage_, and set _New windows open with_ and _New tabs open with_ to _Homepage_.

For a longer Firefox walkthrough, including what it can't do for new tabs, see [Set HomePlate as your home page in Firefox](set-as-home-page-firefox.md).

Menu names move around between browser versions; if you can't find one, search the browser's settings for "home page" or "startup".
