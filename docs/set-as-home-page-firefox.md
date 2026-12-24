# Set HomePlate as your home page in Firefox

This guide is for Firefox on a computer (Windows, macOS and Linux). It uses `https://homeplate.page` as the address. Menu names move around between Firefox versions; if you can't find one, type "home" into the search box at the top of Settings.

## What Firefox supports

| You want                                         | Supported?                                                           |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| HomePlate when Firefox starts and in new windows | **Yes**, with the Homepage setting                                   |
| HomePlate when you press the Home button         | **Yes**, same setting                                                |
| HomePlate in every new tab                       | **No.** Firefox lets new tabs show only its own page or a blank page |

HomePlate asks for no extension permissions and installs no extension in Firefox (the optional new tab extension in [install.md](install.md) works in Chrome, Edge and Brave only), so a new tab in Firefox can't open HomePlate by itself. The next sections show how to get close.

## Make HomePlate your home page and new window page

1. Open the menu (three lines, top right) and choose **Settings**, or type `about:preferences` in the address bar.
2. Choose **Home** in the left column.
3. Next to **Homepage and new windows**, open the drop-down and choose **Custom URLs…**.
4. Paste `https://homeplate.page` into the box that appears. (If you are already on HomePlate in another tab, you can click **Use Current Pages** instead.)
5. Close the Settings tab. Firefox saves the change as you make it.

Now open a new window (`Ctrl+N`, or `Cmd+N` on a Mac): it shows HomePlate.

## Open HomePlate when Firefox starts

1. In Settings, choose **General**.
2. Under **Startup**, turn **Open previous windows and tabs** off. If it stays on, Firefox reopens whatever you had open last time instead of your home page.
3. Quit Firefox completely and start it again. HomePlate opens.

## Use HomePlate from any tab

New tabs can't be changed, but these keep HomePlate one step away:

- **Home shortcut:** press `Alt+Home` (`Option+Home` on a Mac) in any tab to load your home page there.
- **Home button:** open the menu → **More tools** → **Customize toolbar…**, drag the **Home** button (a house) onto the toolbar, and choose **Done**. Clicking it opens HomePlate in the current tab.
- **Pinned tab:** open `https://homeplate.page`, right-click its tab and choose **Pin Tab**. It stays in the same place on the left of the tab bar.
- **Bookmark with a keyword:** bookmark HomePlate, open its properties and give it a keyword such as `hp`. Typing `hp` in the address bar then opens it.

## Check that it worked

1. Open a new window: you should see HomePlate with the greeting and clock.
2. Press `Alt+Home` in another tab: the tab loads HomePlate.
3. A new tab (`Ctrl+T`) shows Firefox's own page. That is expected, as explained above.

Your favorites and settings are saved in this browser by address, so open HomePlate through the same address each time (for example `homeplate.page`, not `www.homeplate.page`) to keep seeing them.

## If something goes wrong

- **A different page opens:** another extension may control your home page. In Settings → Home, a note says so if one does.
- **Nothing changes after a restart:** check that **Open previous windows and tabs** is off (see above).
- **Firefox on Android and iPhone** have different menus and are not covered here.
