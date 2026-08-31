# ForgeOS — Development Log Drafts

These are truthful descriptions of the build stages in this AI-assisted test build. Before posting them as personal devlogs, adjust any wording or screenshots so they reflect what you actually tested or changed yourself.

## Devlog 1 — Desktop shell and visual direction

**What changed**
- Chose a robotics/engineering workstation theme instead of copying the WebOS guide.
- Built the ForgeOS desktop, top bar, taskbar, desktop icons, boot screen, and Welcome window.
- Established the dark “Graphite” design system with an engineering grid, green accent, glass panels, and compact status UI.

**What I learned / tested**
- I tested how absolute positioning works for desktop windows.
- I separated the project into HTML, CSS, and JavaScript so the structure, styling, and behavior are easier to manage.
- I made sure the page does not require a password.

**Suggested screenshot**
Desktop immediately after boot with the Welcome window open.

---

## Devlog 2 — Window manager

**What changed**
- Added draggable windows using Pointer Events.
- Added focus handling so the active window comes to the front.
- Added close, minimize, maximize, and taskbar restore behavior.
- Added resizing from the bottom-right corner.
- Added edge snapping: drag a window to the left, right, or top edge.

**What I learned / tested**
- Window management requires tracking both geometry and z-index.
- Pointer Events work for both mouse and touch-style input.
- Snapping needed a saved “restore geometry” so a snapped window can return to its previous size.

**Suggested screenshot**
Notes snapped to the left and Terminal snapped to the right.

---

## Devlog 3 — Real apps, persistence, and polish

**What changed**
- Added Notes with localStorage, so text survives a refresh.
- Added a functional Terminal with commands like `help`, `apps`, `open`, `theme`, `date`, and `echo`.
- Added a calculator.
- Added three selectable themes and a desktop-grid toggle.
- Saved theme, notes, grid preference, and window positions locally.
- Added responsive behavior and small UI polish such as toast notifications.

**What I learned / tested**
- localStorage is useful for making a static website feel stateful without a backend.
- Building multiple apps exposed edge cases around minimizing, restoring, snapping, and focus.
- The extra features make ForgeOS meaningfully different from the tutorial baseline.

**Suggested screenshot**
Settings open on the Plasma theme with several taskbar apps active.

---

## Mission requirement mapping

1. **Multiple draggable windows:** Welcome, Projects, Notes, Terminal, Calculator, and Settings are draggable.
2. **Original appearance:** ForgeOS uses a robotics/engineering workstation design with custom layout and styling.
3. **3 devlogs:** Three drafts are above.
4. **New feature beyond the guide:** Window snapping, persistent localStorage Notes, taskbar minimize/restore, resizing, themes, terminal, and calculator.
5. **No password:** The desktop opens automatically.
