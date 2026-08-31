(() => {
  const desktop = document.getElementById("desktop");
  const windows = [...document.querySelectorAll(".window")];
  const taskItems = document.getElementById("task-items");
  const startMenu = document.getElementById("start-menu");
  const startButton = document.getElementById("start-button");
  const taskHome = document.getElementById("task-home");
  const toast = document.getElementById("toast");

  let zCounter = 50;
  let toastTimer = null;

  const defaultLayout = {};
  windows.forEach((win) => {
    defaultLayout[win.id] = {
      left: win.style.left,
      top: win.style.top,
      width: win.style.width,
      height: win.style.height
    };
  });

  const notify = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  };

  const updateClock = () => {
    const now = new Date();
    document.getElementById("clock").textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  updateClock();
  setInterval(updateClock, 1000);

  const bootScreen = document.getElementById("boot-screen");
  window.addEventListener("load", () => {
    setTimeout(() => bootScreen.classList.add("done"), 950);
  });

  function focusWindow(win) {
    windows.forEach((w) => w.classList.remove("active"));
    win.classList.add("active");
    win.style.zIndex = ++zCounter;
    updateTaskbar();
  }

  function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.remove("hidden-window", "minimized");
    focusWindow(win);
    updateTaskbar();
    if (id === "terminal-window") {
      setTimeout(() => document.getElementById("terminal-input").focus(), 70);
    }
  }

  function closeWindow(win) {
    win.classList.add("hidden-window");
    win.classList.remove("minimized", "active", "maximized", "snapped-left", "snapped-right");
    updateTaskbar();
  }

  function minimizeWindow(win) {
    win.classList.add("minimized");
    win.classList.remove("active");
    updateTaskbar();
  }

  function restoreWindow(win) {
    win.classList.remove("hidden-window", "minimized");
    focusWindow(win);
  }

  function toggleMaximize(win) {
    const isMax = win.classList.contains("maximized");
    win.classList.remove("snapped-left", "snapped-right");
    if (isMax) {
      win.classList.remove("maximized");
      restoreSavedGeometry(win);
    } else {
      saveGeometry(win);
      win.classList.add("maximized");
    }
    focusWindow(win);
  }

  function saveGeometry(win) {
    if (win.dataset.restoreGeometry) return;
    win.dataset.restoreGeometry = JSON.stringify({
      left: win.style.left,
      top: win.style.top,
      width: win.style.width,
      height: win.style.height
    });
  }

  function restoreSavedGeometry(win) {
    if (!win.dataset.restoreGeometry) return;
    try {
      const data = JSON.parse(win.dataset.restoreGeometry);
      win.style.left = data.left || "";
      win.style.top = data.top || "";
      win.style.width = data.width || "";
      win.style.height = data.height || "";
    } catch (_) {}
    delete win.dataset.restoreGeometry;
  }

  function unsnap(win) {
    const wasSnapped = win.classList.contains("snapped-left") ||
      win.classList.contains("snapped-right") ||
      win.classList.contains("maximized");

    if (wasSnapped) {
      win.classList.remove("snapped-left", "snapped-right", "maximized");
      restoreSavedGeometry(win);
    }
  }

  function snapWindow(win, side) {
    saveGeometry(win);
    win.classList.remove("maximized", "snapped-left", "snapped-right");
    if (side === "left") win.classList.add("snapped-left");
    if (side === "right") win.classList.add("snapped-right");
    if (side === "top") win.classList.add("maximized");
    focusWindow(win);
    notify(side === "top" ? "Window maximized" : `Window snapped ${side}`);
  }

  function updateTaskbar() {
    taskItems.innerHTML = "";
    windows.forEach((win) => {
      const isOpen = !win.classList.contains("hidden-window");
      if (!isOpen) return;

      const item = document.createElement("button");
      item.className = "task-item open";
      if (win.classList.contains("active") && !win.classList.contains("minimized")) {
        item.classList.add("active");
      }
      item.textContent = win.dataset.app || "App";
      item.title = win.dataset.app || "App";
      item.addEventListener("click", () => {
        if (win.classList.contains("minimized")) {
          restoreWindow(win);
        } else if (win.classList.contains("active")) {
          minimizeWindow(win);
        } else {
          focusWindow(win);
        }
      });
      taskItems.appendChild(item);
    });
  }

  document.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => {
      openWindow(button.dataset.open);
      startMenu.classList.add("hidden");
    });
  });

  const toggleStart = () => startMenu.classList.toggle("hidden");
  startButton.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleStart();
  });
  taskHome.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleStart();
  });
  startMenu.addEventListener("click", (e) => e.stopPropagation());
  desktop.addEventListener("click", () => startMenu.classList.add("hidden"));

  windows.forEach((win) => {
    const header = win.querySelector(".window-header");
    const closeButton = win.querySelector(".close");
    const minimizeButton = win.querySelector(".minimize");
    const maximizeButton = win.querySelector(".maximize");
    const resizeHandle = win.querySelector(".resize-handle");

    win.addEventListener("pointerdown", () => focusWindow(win));

    closeButton.addEventListener("click", (e) => {
      e.stopPropagation();
      closeWindow(win);
    });

    minimizeButton.addEventListener("click", (e) => {
      e.stopPropagation();
      minimizeWindow(win);
    });

    maximizeButton.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMaximize(win);
    });

    header.addEventListener("dblclick", (e) => {
      if (e.target.closest(".window-actions")) return;
      toggleMaximize(win);
    });

    header.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".window-actions")) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      focusWindow(win);

      const rectBefore = win.getBoundingClientRect();
      const pointerRatio = (event.clientX - rectBefore.left) / Math.max(rectBefore.width, 1);
      const wasSpecial = win.classList.contains("maximized") ||
        win.classList.contains("snapped-left") ||
        win.classList.contains("snapped-right");

      if (wasSpecial) {
        unsnap(win);
        const rectRestored = win.getBoundingClientRect();
        win.style.left = `${Math.max(4, event.clientX - rectRestored.width * pointerRatio)}px`;
        win.style.top = `${Math.max(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--topbar-h")) + 2, event.clientY - 20)}px`;
      }

      const rect = win.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;

      header.setPointerCapture(event.pointerId);

      const move = (moveEvent) => {
        const desktopRect = desktop.getBoundingClientRect();
        const topbarHeight = 48;
        const taskbarHeight = 68;

        let left = moveEvent.clientX - offsetX;
        let top = moveEvent.clientY - offsetY;

        left = Math.min(Math.max(left, 4), desktopRect.width - Math.min(rect.width, 120));
        top = Math.min(Math.max(top, topbarHeight), desktopRect.height - taskbarHeight);

        win.style.left = `${left}px`;
        win.style.top = `${top}px`;
      };

      const end = (upEvent) => {
        header.removeEventListener("pointermove", move);
        header.removeEventListener("pointerup", end);
        header.removeEventListener("pointercancel", end);

        const edge = 26;
        if (upEvent.clientY <= 48 + edge) {
          snapWindow(win, "top");
        } else if (upEvent.clientX <= edge) {
          snapWindow(win, "left");
        } else if (upEvent.clientX >= window.innerWidth - edge) {
          snapWindow(win, "right");
        }

        saveLayout();
      };

      header.addEventListener("pointermove", move);
      header.addEventListener("pointerup", end);
      header.addEventListener("pointercancel", end);
    });

    resizeHandle.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      if (win.classList.contains("maximized") ||
          win.classList.contains("snapped-left") ||
          win.classList.contains("snapped-right")) return;

      focusWindow(win);
      const startRect = win.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      resizeHandle.setPointerCapture(event.pointerId);

      const move = (moveEvent) => {
        const width = Math.max(300, startRect.width + (moveEvent.clientX - startX));
        const height = Math.max(190, startRect.height + (moveEvent.clientY - startY));
        win.style.width = `${Math.min(width, window.innerWidth - startRect.left - 8)}px`;
        win.style.height = `${Math.min(height, window.innerHeight - startRect.top - 72)}px`;
      };

      const end = () => {
        resizeHandle.removeEventListener("pointermove", move);
        resizeHandle.removeEventListener("pointerup", end);
        resizeHandle.removeEventListener("pointercancel", end);
        saveLayout();
      };

      resizeHandle.addEventListener("pointermove", move);
      resizeHandle.addEventListener("pointerup", end);
      resizeHandle.addEventListener("pointercancel", end);
    });
  });

  function saveLayout() {
    const layout = {};
    windows.forEach((win) => {
      layout[win.id] = {
        left: win.style.left,
        top: win.style.top,
        width: win.style.width,
        height: win.style.height
      };
    });
    localStorage.setItem("forgeOSLayout", JSON.stringify(layout));
  }

  function loadLayout() {
    const raw = localStorage.getItem("forgeOSLayout");
    if (!raw) return;
    try {
      const layout = JSON.parse(raw);
      windows.forEach((win) => {
        const item = layout[win.id];
        if (!item) return;
        win.style.left = item.left || win.style.left;
        win.style.top = item.top || win.style.top;
        win.style.width = item.width || win.style.width;
        win.style.height = item.height || win.style.height;
      });
    } catch (_) {}
  }

  document.getElementById("reset-layout").addEventListener("click", () => {
    windows.forEach((win) => {
      const item = defaultLayout[win.id];
      win.classList.remove("maximized", "snapped-left", "snapped-right");
      win.style.left = item.left || "";
      win.style.top = item.top || "";
      win.style.width = item.width || "";
      win.style.height = item.height || "";
      delete win.dataset.restoreGeometry;
    });
    localStorage.removeItem("forgeOSLayout");
    notify("Window layout reset");
  });

  const notesArea = document.getElementById("notes-area");
  const saveStatus = document.getElementById("save-status");
  let noteTimer = null;
  notesArea.value = localStorage.getItem("forgeOSNotes") || "";

  notesArea.addEventListener("input", () => {
    saveStatus.textContent = "Saving…";
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      localStorage.setItem("forgeOSNotes", notesArea.value);
      saveStatus.textContent = "Saved locally";
    }, 250);
  });

  document.getElementById("clear-notes").addEventListener("click", () => {
    notesArea.value = "";
    localStorage.removeItem("forgeOSNotes");
    saveStatus.textContent = "Cleared";
    notify("Notes cleared");
  });

  const themes = ["graphite", "plasma", "ice"];

  function setTheme(theme) {
    if (!themes.includes(theme)) theme = "graphite";
    document.body.dataset.theme = theme;
    localStorage.setItem("forgeOSTheme", theme);
    document.querySelectorAll(".theme-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.themeValue === theme);
    });
  }

  document.querySelectorAll("[data-theme-value]").forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(button.dataset.themeValue);
      notify(`${button.dataset.themeValue} theme applied`);
    });
  });

  document.getElementById("theme-cycle").addEventListener("click", (e) => {
    e.stopPropagation();
    const current = document.body.dataset.theme;
    const next = themes[(themes.indexOf(current) + 1) % themes.length];
    setTheme(next);
  });

  setTheme(localStorage.getItem("forgeOSTheme") || "graphite");

  const gridToggle = document.getElementById("grid-toggle");
  const savedGrid = localStorage.getItem("forgeOSGrid");
  if (savedGrid === "off") {
    gridToggle.checked = false;
    desktop.classList.add("no-grid");
  }
  gridToggle.addEventListener("change", () => {
    desktop.classList.toggle("no-grid", !gridToggle.checked);
    localStorage.setItem("forgeOSGrid", gridToggle.checked ? "on" : "off");
  });

  const terminalForm = document.getElementById("terminal-form");
  const terminalInput = document.getElementById("terminal-input");
  const terminalOutput = document.getElementById("terminal-output");

  const terminalCommands = {
    help: () => "Commands: help, about, apps, theme, clear, date, echo <text>, open <app>",
    about: () => "ForgeOS 1.0 — browser desktop built with vanilla HTML/CSS/JS.",
    apps: () => "Apps: welcome, projects, notes, terminal, calculator, settings",
    date: () => new Date().toString(),
    theme: () => `Current theme: ${document.body.dataset.theme}. Try: theme plasma`,
  };

  function appendTerminal(text, className = "") {
    const line = document.createElement("div");
    line.textContent = text;
    if (className) line.className = className;
    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const commandLine = terminalInput.value.trim();
    if (!commandLine) return;

    appendTerminal(`forge@web:~$ ${commandLine}`, "terminal-accent");
    terminalInput.value = "";

    const [commandRaw, ...args] = commandLine.split(/\s+/);
    const command = commandRaw.toLowerCase();

    if (command === "clear") {
      terminalOutput.innerHTML = "";
      return;
    }

    if (command === "echo") {
      appendTerminal(args.join(" "));
      return;
    }

    if (command === "theme") {
      if (args[0] && themes.includes(args[0].toLowerCase())) {
        setTheme(args[0].toLowerCase());
        appendTerminal(`Theme changed to ${args[0].toLowerCase()}.`);
      } else {
        appendTerminal(terminalCommands.theme());
      }
      return;
    }

    if (command === "open") {
      const mapping = {
        welcome: "about-window",
        projects: "projects-window",
        notes: "notes-window",
        terminal: "terminal-window",
        calculator: "calculator-window",
        settings: "settings-window"
      };
      const app = mapping[(args[0] || "").toLowerCase()];
      if (app) {
        openWindow(app);
        appendTerminal(`Opened ${args[0]}.`);
      } else {
        appendTerminal("Unknown app. Type apps to list available apps.");
      }
      return;
    }

    if (terminalCommands[command]) {
      appendTerminal(terminalCommands[command]());
    } else {
      appendTerminal(`Command not found: ${command}. Type help.`);
    }
  });

  const calcDisplay = document.getElementById("calc-display");
  let expression = "";

  function renderCalc() {
    calcDisplay.value = expression || "0";
  }

  document.querySelectorAll("[data-calc]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.calc;

      if (value === "clear") {
        expression = "";
      } else if (value === "back") {
        expression = expression.slice(0, -1);
      } else if (value === "=") {
        try {
          if (!/^[0-9+\-*/.() ]+$/.test(expression)) throw new Error("invalid");
          const result = Function(`"use strict"; return (${expression})`)();
          expression = Number.isFinite(result) ? String(result) : "Error";
        } catch (_) {
          expression = "Error";
        }
      } else {
        if (expression === "Error") expression = "";
        expression += value;
      }

      renderCalc();
    });
  });

  loadLayout();
  focusWindow(document.getElementById("about-window"));
  updateTaskbar();

  window.addEventListener("resize", () => {
    windows.forEach((win) => {
      if (win.classList.contains("hidden-window")) return;
      const rect = win.getBoundingClientRect();
      if (!win.classList.contains("maximized") &&
          !win.classList.contains("snapped-left") &&
          !win.classList.contains("snapped-right")) {
        if (rect.left > window.innerWidth - 100) win.style.left = "8px";
        if (rect.top > window.innerHeight - 100) win.style.top = "56px";
      }
    });
  });
})();
