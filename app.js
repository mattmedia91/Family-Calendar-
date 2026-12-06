(() => {
  // PASTE YOUR FIREBASE REALTIME DATABASE URL BELOW (or set to "" for local-only mode):
  const FIREBASE_DB_URL = "https://family-calendar-c6bd7-default-rtdb.firebaseio.com";
  const FIREBASE_NODE = "family_reset_sync";

  const STORAGE_KEY = "family_reset_calendar_pwa_v1";
  const SAFETY_BACKUP_KEY = "family_reset_calendar_pwa_v1_backup";
  const DEVICE_ID = `dev-${Math.random().toString(36).slice(2, 10)}`;

  const FALLBACK_DAILY_TASKS = [
    "Make bed & tidy bedroom",
    "Brush teeth & get dressed",
    "Complete homework / reading (20 mins)",
    "Clear dishes & help with kitchen cleanup",
    "Pack backpack & water bottle for tomorrow"
  ];

  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const ALL_DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  function getTodayISO() {
    const d = new Date();
    return formatDateISO(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function formatDateISO(year, monthIndex, day) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  }

  function parseISO(iso) {
    const [y, m, d] = String(iso || getTodayISO()).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function defaultState() {
    const today = new Date();
    const initialTasks = typeof DEFAULT_DAILY_TASKS !== "undefined" && Array.isArray(DEFAULT_DAILY_TASKS)
      ? [...DEFAULT_DAILY_TASKS]
      : [...FALLBACK_DAILY_TASKS];
    const initialRecipes = typeof INITIAL_RECIPES !== "undefined" && Array.isArray(INITIAL_RECIPES)
      ? [...INITIAL_RECIPES]
      : [];

    return {
      viewYear: today.getFullYear(),
      viewMonth: today.getMonth(),
      selectedDate: getTodayISO(),
      dailyTaskTemplates: initialTasks,
      days: {},
      menu: {
        lunches: { Mon: "", Tue: "", Wed: "", Thu: "", Fri: "" },
        dinners: { Mon: "", Tue: "", Wed: "", Thu: "", Fri: "", Sat: "", Sun: "" }
      },
      shopping: [
        { id: "sh-1", name: "Organic unbleached flour", category: "Organic Grains & Pantry", checked: false },
        { id: "sh-2", name: "Certified organic rolled oats", category: "Organic Grains & Pantry", checked: false },
        { id: "sh-3", name: "Grass-fed butter (Kerrygold)", category: "Grass-Fed Dairy", checked: false },
        { id: "sh-4", name: "Sharp cheddar cheese block", category: "Grass-Fed Dairy", checked: false },
        { id: "sh-5", name: "Pasture-raised eggs (1 dozen)", category: "Pastured Meats & Eggs", checked: false },
        { id: "sh-6", name: "Raw local honey", category: "Natural Sweeteners & Fats", checked: false },
        { id: "sh-7", name: "Organic Honeycrisp apples & berries", category: "Produce", checked: false }
      ],
      recipes: initialRecipes,
      memos: [
        {
          id: "memo-sunday-prep",
          title: "⏱️ Sunday 90-Minute Batch Prep Routine",
          body: "1. Bake 1 batch Homemade Cheddar Goldfish Crackers\n2. Press 1 pan No-Bake Chocolate Chip Granola Bars\n3. Hard-boil 1 dozen pasture-raised eggs for school lunches\n4. Brew 1 pitcher Raw Honey Sweet Tea\n5. Slice cucumbers, celery & apples for grab-and-go boxes"
        },
        {
          id: "memo-house-rules",
          title: "🏠 Daily Rhythm & Screen Rules",
          body: "• Amelia completes all 5 daily tasks on the Calendar before unlocking 1 hour of screen time.\n• 7:30 PM: All screens off.\n• 9:10 PM: Lights out for restorative sleep."
        }
      ],
      symptomLogs: [],
      _updatedAt: 0,
      _lastDevice: ""
    };
  }

  function normalizeState(rawObj, preserveView = false) {
    const base = defaultState();
    const src = rawObj && typeof rawObj === "object" ? rawObj : {};

    const normalizedDays = {};
    if (src.days && typeof src.days === "object") {
      for (const [iso, rec] of Object.entries(src.days)) {
        if (!rec || typeof rec !== "object") continue;
        const tasks = Array.isArray(rec.tasks) ? rec.tasks.slice(0, 5).map(Boolean) : [];
        while (tasks.length < 5) tasks.push(false);
        normalizedDays[iso] = {
          tasks,
          events: Array.isArray(rec.events) ? rec.events.filter(Boolean) : [],
          sleep: rec.sleep && typeof rec.sleep === "object"
            ? { screensOff: Boolean(rec.sleep.screensOff), lightsOut: Boolean(rec.sleep.lightsOut) }
            : { screensOff: false, lightsOut: false }
        };
      }
    }

    const srcMenu = src.menu && typeof src.menu === "object" ? src.menu : {};
    const srcLunches = srcMenu.lunches && typeof srcMenu.lunches === "object" ? srcMenu.lunches : {};
    const srcDinners = srcMenu.dinners && typeof srcMenu.dinners === "object" ? srcMenu.dinners : {};

    return {
      viewYear: preserveView && state ? state.viewYear : (Number.isInteger(src.viewYear) ? src.viewYear : base.viewYear),
      viewMonth: preserveView && state ? state.viewMonth : (Number.isInteger(src.viewMonth) ? src.viewMonth : base.viewMonth),
      selectedDate: preserveView && state ? state.selectedDate : (typeof src.selectedDate === "string" ? src.selectedDate : base.selectedDate),
      dailyTaskTemplates: Array.isArray(src.dailyTaskTemplates) && src.dailyTaskTemplates.length === 5
        ? src.dailyTaskTemplates.map((t, i) => String(t || base.dailyTaskTemplates[i]))
        : base.dailyTaskTemplates,
      days: normalizedDays,
      menu: {
        lunches: { ...base.menu.lunches, ...srcLunches },
        dinners: { ...base.menu.dinners, ...srcDinners }
      },
      shopping: Array.isArray(src.shopping) ? src.shopping.filter(Boolean) : base.shopping,
      recipes: Array.isArray(src.recipes) && src.recipes.length > 0 ? src.recipes.filter(Boolean) : base.recipes,
      memos: Array.isArray(src.memos) ? src.memos.filter(Boolean) : base.memos,
      symptomLogs: Array.isArray(src.symptomLogs) ? src.symptomLogs.filter(Boolean) : [],
      _updatedAt: Number(src._updatedAt) || 0,
      _lastDevice: typeof src._lastDevice === "string" ? src._lastDevice : ""
    };
  }

  function hasUserEntries(st) {
    if (!st || typeof st !== "object") return false;
    if (st.days && Object.keys(st.days).length > 0) return true;
    if (st.symptomLogs && st.symptomLogs.length > 0) return true;
    if (st.menu) {
      const hasLunch = Object.values(st.menu.lunches || {}).some((v) => String(v || "").trim() !== "");
      const hasDinner = Object.values(st.menu.dinners || {}).some((v) => String(v || "").trim() !== "");
      if (hasLunch || hasDinner) return true;
    }
    return false;
  }

  let state = null;
  state = loadLocalState();

  let activeRecipeMode = "cookbook";
  let activeRecipeFilter = "All";
  let onlineResultsCache = [];
  let selectedLogTags = new Set();

  let timerSecondsLeft = 3600;
  let timerInterval = null;
  let syncPushTimeout = null;
  let syncPollInterval = null;
  let isPushing = false;

  function isCloudConfigured() {
    return (
      typeof FIREBASE_DB_URL === "string" &&
      FIREBASE_DB_URL.trim().startsWith("https://") &&
      !FIREBASE_DB_URL.includes("YOUR-PROJECT-ID")
    );
  }

  function getCloudEndpoint() {
    const base = FIREBASE_DB_URL.trim().replace(/\/+$/, "");
    return `${base}/${FIREBASE_NODE}.json`;
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      return res;
    } finally {
      clearTimeout(id);
    }
  }

  function injectSyncBadge() {
    const actions = document.querySelector(".header-actions");
    if (!actions || document.getElementById("syncStatusBadge")) return;
    const badge = document.createElement("div");
    badge.id = "syncStatusBadge";
    badge.className = "streak-pill";
    badge.textContent = isCloudConfigured() ? "🔄 Connecting..." : "💾 Local Only";
    actions.prepend(badge);
  }

  function setSyncBadge(text) {
    const badge = document.getElementById("syncStatusBadge");
    if (badge) badge.textContent = text;
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw), false);
    } catch {
      return defaultState();
    }
  }

  function saveState(skipCloudPush = false) {
    state._updatedAt = Date.now();
    state._lastDevice = DEVICE_ID;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}

    if (!skipCloudPush && isCloudConfigured()) {
      clearTimeout(syncPushTimeout);
      syncPushTimeout = setTimeout(() => {
        pushStateToCloud();
      }, 400);
    }
  }

  async function pushStateToCloud() {
    if (!isCloudConfigured()) return;
    isPushing = true;
    try {
      setSyncBadge("⬆️ Syncing...");
      const res = await fetchWithTimeout(getCloudEndpoint(), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state)
      });
      if (res.ok) {
        setSyncBadge("🟢 Live Sync");
      } else {
        setSyncBadge("⚠️ Sync Error");
      }
    } catch {
      setSyncBadge("📴 Offline");
    } finally {
      isPushing = false;
    }
  }

  function applyRemoteState(remoteData) {
    if (!remoteData || typeof remoteData !== "object") return;
    if (remoteData._lastDevice === DEVICE_ID) return;
    if (remoteData._updatedAt && state._updatedAt && remoteData._updatedAt <= state._updatedAt) return;

    try {
      if (hasUserEntries(state)) {
        localStorage.setItem(SAFETY_BACKUP_KEY, JSON.stringify(state));
      }
    } catch {}

    state = normalizeState(remoteData, true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    rerenderAllViews();
  }

  function rerenderAllViews() {
    try { renderCalendar(); } catch {}
    try { renderSelectedDay(); } catch {}
    try {
      if (!document.activeElement || !document.activeElement.classList.contains("meal-textarea")) {
        renderWeeklyMenu();
      }
    } catch {}
    try { renderShoppingList(); } catch {}
    try {
      if (activeRecipeMode === "cookbook") renderCookbookGrid();
    } catch {}
    try { renderMemos(); } catch {}
    try { renderSymptomLogs(); } catch {}
  }

  async function pullLatestFromCloud(isInitial = false) {
    if (!isCloudConfigured() || isPushing) return;
    try {
      const res = await fetchWithTimeout(getCloudEndpoint());
      if (!res.ok) {
        setSyncBadge("⚠️ Sync Error");
        return;
      }
      const cloudData = await res.json();
      if (cloudData === null) {
        await pushStateToCloud();
        return;
      }
      if (isInitial && hasUserEntries(state) && !hasUserEntries(cloudData)) {
        await pushStateToCloud();
        return;
      }
      applyRemoteState(cloudData);
      setSyncBadge("🟢 Live Sync");
    } catch {
      setSyncBadge("📴 Offline");
    }
  }

  async function initCloudSync() {
    injectSyncBadge();
    if (!isCloudConfigured()) return;

    await pullLatestFromCloud(true);

    clearInterval(syncPollInterval);
    syncPollInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        pullLatestFromCloud(false);
      }
    }, 4000);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        pullLatestFromCloud(false);
      }
    });
  }

  function getDayRecord(iso) {
    if (!state.days[iso]) {
      state.days[iso] = {
        tasks: [false, false, false, false, false],
        events: [],
        sleep: { screensOff: false, lightsOut: false }
      };
    }
    if (!Array.isArray(state.days[iso].tasks) || state.days[iso].tasks.length !== 5) {
      state.days[iso].tasks = [false, false, false, false, false];
    }
    if (!Array.isArray(state.days[iso].events)) {
      state.days[iso].events = [];
    }
    if (!state.days[iso].sleep) {
      state.days[iso].sleep = { screensOff: false, lightsOut: false };
    }
    return state.days[iso];
  }

  function showToast(msg) {
    const el = document.getElementById("toastBanner");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ==================== TAB NAVIGATION ==================== */
  function initTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        document.querySelectorAll(".tab-panel").forEach((panel) => {
          panel.classList.toggle("active", panel.id === `tab-${target}`);
        });
      });
    });
  }

  /* ==================== CALENDAR ENGINE ==================== */
  function populateMonthYearControls() {
    const monthSelect = document.getElementById("monthSelect");
    const yearSelect = document.getElementById("yearSelect");
    if (!monthSelect || !yearSelect) return;
    const currentYear = new Date().getFullYear();

    monthSelect.innerHTML = MONTHS.map((m, idx) => `<option value="${idx}">${m}</option>`).join("");
    const years = [];
    for (let y = currentYear - 1; y <= currentYear + 3; y++) years.push(y);
    yearSelect.innerHTML = years.map((y) => `<option value="${y}">${y}</option>`).join("");

    monthSelect.value = String(state.viewMonth);
    yearSelect.value = String(state.viewYear);

    monthSelect.addEventListener("change", () => {
      state.viewMonth = Number(monthSelect.value);
      saveState(true);
      renderCalendar();
    });

    yearSelect.addEventListener("change", () => {
      state.viewYear = Number(yearSelect.value);
      saveState(true);
      renderCalendar();
    });

    document.getElementById("prevMonthBtn")?.addEventListener("click", () => {
      if (state.viewMonth === 0) {
        state.viewMonth = 11;
        state.viewYear -= 1;
      } else {
        state.viewMonth -= 1;
      }
      monthSelect.value = String(state.viewMonth);
      yearSelect.value = String(state.viewYear);
      saveState(true);
      renderCalendar();
    });

    document.getElementById("nextMonthBtn")?.addEventListener("click", () => {
      if (state.viewMonth === 11) {
        state.viewMonth = 0;
        state.viewYear += 1;
      } else {
        state.viewMonth += 1;
      }
      monthSelect.value = String(state.viewMonth);
      yearSelect.value = String(state.viewYear);
      saveState(true);
      renderCalendar();
    });

    document.getElementById("todayBtn")?.addEventListener("click", () => {
      const now = new Date();
      state.viewYear = now.getFullYear();
      state.viewMonth = now.getMonth();
      state.selectedDate = getTodayISO();
      monthSelect.value = String(state.viewMonth);
      yearSelect.value = String(state.viewYear);
      saveState(true);
      renderCalendar();
      renderSelectedDay();
    });
  }

  function calculateStreaks() {
    let monthStars = 0;
    const prefix = `${state.viewYear}-${String(state.viewMonth + 1).padStart(2, "0")}-`;
    for (const [iso, rec] of Object.entries(state.days)) {
      if (iso.startsWith(prefix) && rec.tasks && rec.tasks.filter(Boolean).length === 5) {
        monthStars += 1;
      }
    }
    const monthStarEl = document.getElementById("monthStarCount");
    if (monthStarEl) monthStarEl.textContent = String(monthStars);

    let streak = 0;
    const cursor = new Date();
    const todayRec = state.days[getTodayISO()];
    if (!todayRec || todayRec.tasks.filter(Boolean).length < 5) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const iso = formatDateISO(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      const rec = state.days[iso];
      if (rec && rec.tasks && rec.tasks.filter(Boolean).length === 5) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    const streakEl = document.getElementById("streakCount");
    if (streakEl) streakEl.textContent = String(streak);
  }

  function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    if (!grid) return;
    const firstDayWeekday = new Date(state.viewYear, state.viewMonth, 1).getDay();
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
    const todayISO = getTodayISO();

    let html = "";
    for (let i = 0; i < firstDayWeekday; i++) {
      html += `<div class="cal-cell empty"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = formatDateISO(state.viewYear, state.viewMonth, day);
      const rec = state.days[iso];
      const doneCount = rec && rec.tasks ? rec.tasks.filter(Boolean).length : 0;
      const isComplete = doneCount === 5;
      const events = rec && Array.isArray(rec.events) ? rec.events : [];

      const classes = [
        "cal-cell",
        iso === todayISO ? "today" : "",
        iso === state.selectedDate ? "selected" : "",
        isComplete ? "completed-day" : ""
      ].filter(Boolean).join(" ");

      const eventsHtml = events.slice(0, 2).map((ev) =>
        `<div class="cal-event-pill">${escapeHtml(String(ev.type || "").split(" ")[0])} ${escapeHtml(ev.title)}</div>`
      ).join("");

      const moreHtml = events.length > 2 ? `<div class="cal-mini-progress">+${events.length - 2} more</div>` : "";

      html += `
        <button type="button" class="${classes}" data-date="${iso}">
          <div class="cal-cell-top">
            <span class="cal-day-num">${day}</span>
            <span class="cal-star-badge">${isComplete ? "⭐" : ""}</span>
          </div>
          <div class="cal-mini-progress">${doneCount}/5 tasks</div>
          <div class="cal-cell-events">
            ${eventsHtml}
            ${moreHtml}
          </div>
        </button>
      `;
    }

    grid.innerHTML = html;
    grid.querySelectorAll(".cal-cell[data-date]").forEach((cell) => {
      cell.addEventListener("click", () => {
        state.selectedDate = cell.dataset.date;
        saveState(true);
        renderCalendar();
        renderSelectedDay();
      });
    });

    calculateStreaks();
  }

  function renderSelectedDay() {
    const iso = state.selectedDate;
    const dateObj = parseISO(iso);
    const formatted = dateObj.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    const headingEl = document.getElementById("selectedDateHeading");
    if (headingEl) headingEl.textContent = formatted;

    const rec = getDayRecord(iso);

    const eventsEl = document.getElementById("dayEventsList");
    if (eventsEl) {
      if (rec.events.length === 0) {
        eventsEl.innerHTML = `<p class="muted small">No events added yet (tap <strong>+ Add Event</strong> for dance, movies, or outings).</p>`;
      } else {
        eventsEl.innerHTML = rec.events.map((ev) => `
          <div class="event-chip-item">
            <span>${escapeHtml(ev.type)} — ${escapeHtml(ev.title)} ${ev.time ? `(${escapeHtml(ev.time)})` : ""}</span>
            <button type="button" class="event-delete-btn" data-ev-id="${ev.id}" title="Remove event">✕</button>
          </div>
        `).join("");

        eventsEl.querySelectorAll(".event-delete-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            rec.events = rec.events.filter((e) => e.id !== btn.dataset.evId);
            saveState();
            renderSelectedDay();
            renderCalendar();
            showToast("Event removed");
          });
        });
      }
    }

    const tasksList = document.getElementById("dailyTasksList");
    if (tasksList) {
      tasksList.innerHTML = state.dailyTaskTemplates.map((label, idx) => {
        const checked = Boolean(rec.tasks[idx]);
        return `
          <li>
            <label class="task-item ${checked ? "done" : ""}">
              <input type="checkbox" data-task-idx="${idx}" ${checked ? "checked" : ""} />
              <span>${idx + 1}. ${escapeHtml(label)}</span>
            </label>
          </li>
        `;
      }).join("");

      tasksList.querySelectorAll("input[type='checkbox']").forEach((cb) => {
        cb.addEventListener("change", () => {
          const idx = Number(cb.dataset.taskIdx);
          rec.tasks[idx] = cb.checked;
          saveState();
          renderSelectedDay();
          renderCalendar();
          if (rec.tasks.filter(Boolean).length === 5) {
            showToast("⭐ All 5 tasks done! 1 Hour Screen Time Unlocked!");
          }
        });
      });
    }

    const doneCount = rec.tasks.filter(Boolean).length;
    const unlocked = doneCount === 5;
    const vaultCard = document.getElementById("screenVaultCard");
    if (vaultCard) {
      vaultCard.classList.toggle("unlocked", unlocked);
      vaultCard.classList.toggle("locked", !unlocked);
    }
    const vaultIcon = document.getElementById("vaultIcon");
    if (vaultIcon) vaultIcon.textContent = unlocked ? "🔓" : "🔒";
    const vaultTitle = document.getElementById("vaultStatusTitle");
    if (vaultTitle) vaultTitle.textContent = unlocked ? "1 HOUR SCREEN TIME UNLOCKED!" : "SCREEN TIME LOCKED";
    const vaultSub = document.getElementById("vaultStatusSub");
    if (vaultSub) {
      vaultSub.textContent = unlocked
        ? "Awesome job Amelia! All 5 daily responsibilities complete."
        : `Complete ${5 - doneCount} more task${5 - doneCount === 1 ? "" : "s"} to unlock 1 hour of screen time.`;
    }
    const progressFill = document.getElementById("dailyTaskProgressFill");
    if (progressFill) progressFill.style.width = `${(doneCount / 5) * 100}%`;
    const progressText = document.getElementById("dailyTaskProgressText");
    if (progressText) progressText.textContent = `${doneCount} / 5 Done`;
    const timerBox = document.getElementById("screenTimerBox");
    if (timerBox) timerBox.classList.toggle("hidden", !unlocked);

    const screensCb = document.getElementById("sleepScreensCheck");
    const bedCb = document.getElementById("sleepBedCheck");
    if (screensCb) {
      screensCb.checked = Boolean(rec.sleep.screensOff);
      screensCb.onchange = () => {
        rec.sleep.screensOff = screensCb.checked;
        saveState();
      };
    }
    if (bedCb) {
      bedCb.checked = Boolean(rec.sleep.lightsOut);
      bedCb.onchange = () => {
        rec.sleep.lightsOut = bedCb.checked;
        saveState();
      };
    }
  }

  function initScreenTimer() {
    const display = document.getElementById("timerDisplay");
    if (!display) return;
    function updateDisplay() {
      const m = String(Math.floor(timerSecondsLeft / 60)).padStart(2, "0");
      const s = String(timerSecondsLeft % 60).padStart(2, "0");
      display.textContent = `${m}:${s}`;
    }

    function playChime() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } catch {}
    }

    document.getElementById("startTimerBtn")?.addEventListener("click", () => {
      if (timerInterval) return;
      timerInterval = setInterval(() => {
        if (timerSecondsLeft > 0) {
          timerSecondsLeft -= 1;
          updateDisplay();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          playChime();
          showToast("⏰ 1 Hour Screen Time Finished!");
        }
      }, 1000);
    });

    document.getElementById("pauseTimerBtn")?.addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
    });

    document.getElementById("resetTimerBtn")?.addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerSecondsLeft = 3600;
      updateDisplay();
    });
  }

  function initCalendarModals() {
    document.getElementById("openAddEventBtn")?.addEventListener("click", () => {
      document.getElementById("addEventForm")?.reset();
      document.getElementById("eventModal")?.classList.remove("hidden");
    });

    document.getElementById("addEventForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("eventTitleInput").value.trim();
      const time = document.getElementById("eventTimeInput").value;
      const type = document.getElementById("eventCategoryInput").value;
      if (!title) return;

      const rec = getDayRecord(state.selectedDate);
      rec.events.push({
        id: `ev-${Date.now()}`,
        title,
        time,
        type
      });
      saveState();
      document.getElementById("eventModal")?.classList.add("hidden");
      renderSelectedDay();
      renderCalendar();
      showToast("Event added & synced!");
    });

    document.getElementById("editDailyTasksBtn")?.addEventListener("click", () => {
      document.querySelectorAll(".task-template-input").forEach((inp) => {
        const idx = Number(inp.dataset.index);
        inp.value = state.dailyTaskTemplates[idx] || "";
      });
      document.getElementById("editTasksModal")?.classList.remove("hidden");
    });

    document.getElementById("editTasksForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const updated = [];
      document.querySelectorAll(".task-template-input").forEach((inp) => {
        updated.push(inp.value.trim());
      });
      if (updated.length === 5 && updated.every(Boolean)) {
        state.dailyTaskTemplates = updated;
        saveState();
        document.getElementById("editTasksModal")?.classList.add("hidden");
        renderSelectedDay();
        showToast("Updated Amelia's 5 daily tasks!");
      }
    });
  }

  /* ==================== TAB 2: WEEKLY MENU ==================== */
  function renderWeeklyMenu() {
    const lunchGrid = document.getElementById("schoolLunchGrid");
    if (lunchGrid) {
      lunchGrid.innerHTML = WEEKDAYS_SHORT.map((day) => `
        <div class="meal-card">
          <span class="meal-day-badge">${day} School Lunch</span>
          <textarea class="meal-textarea" data-meal-type="lunches" data-day="${day}" placeholder="Pack clean protein, fruit, veggies or homemade crackers...">${escapeHtml(state.menu.lunches[day] || "")}</textarea>
        </div>
      `).join("");
    }

    const dinnerGrid = document.getElementById("familyDinnerGrid");
    if (dinnerGrid) {
      dinnerGrid.innerHTML = ALL_DAYS_SHORT.map((day) => `
        <div class="meal-card">
          <span class="meal-day-badge">${day} Dinner</span>
          <textarea class="meal-textarea" data-meal-type="dinners" data-day="${day}" placeholder="Whole meat, veggies, sourdough or jasmine rice...">${escapeHtml(state.menu.dinners[day] || "")}</textarea>
        </div>
      `).join("");
    }

    document.querySelectorAll(".meal-textarea").forEach((ta) => {
      ta.addEventListener("input", () => {
        state.menu[ta.dataset.mealType][ta.dataset.day] = ta.value;
        saveState();
      });
    });
  }

  function initWeeklyMenuActions() {
    document.getElementById("loadSampleMenuBtn")?.addEventListener("click", () => {
      if (typeof SAMPLE_CLEAN_WEEK === "undefined") return;
      state.menu.lunches = { ...SAMPLE_CLEAN_WEEK.lunches };
      state.menu.dinners = { ...SAMPLE_CLEAN_WEEK.dinners };
      saveState();
      renderWeeklyMenu();
      showToast("Loaded & synced sample whole-food week!");
    });

    document.getElementById("pushMenuToShopBtn")?.addEventListener("click", () => {
      if (typeof SAMPLE_CLEAN_WEEK === "undefined") return;
      let added = 0;
      (SAMPLE_CLEAN_WEEK.groceryItems || []).forEach((item) => {
        const exists = state.shopping.some((s) => s.name.toLowerCase() === item.name.toLowerCase());
        if (!exists) {
          state.shopping.push({
            id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: item.name,
            category: item.category,
            checked: false
          });
          added += 1;
        }
      });
      saveState();
      renderShoppingList();
      showToast(`Added ${added} clean weekly ingredients to Shopping List!`);
    });
  }

  /* ==================== TAB 3: SHOPPING LIST ==================== */
  function addIngredientsToShoppingList(ingredientsArray, defaultCat = "Organic Grains & Pantry") {
    let count = 0;
    (ingredientsArray || []).forEach((raw) => {
      const cleanName = String(raw || "").trim();
      if (!cleanName) return;
      const exists = state.shopping.some((s) => s.name.toLowerCase() === cleanName.toLowerCase());
      if (!exists) {
        state.shopping.push({
          id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          category: defaultCat,
          checked: false
        });
        count += 1;
      }
    });
    saveState();
    renderShoppingList();
    showToast(`Added ${count} item${count === 1 ? "" : "s"} to Shopping List!`);
  }

  function renderShoppingList() {
    const categories = [
      "Produce",
      "Pastured Meats & Eggs",
      "Grass-Fed Dairy",
      "Organic Grains & Pantry",
      "Natural Sweeteners & Fats"
    ];
    const container = document.getElementById("shoppingCategoriesContainer");
    if (!container) return;

    container.innerHTML = categories.map((cat) => {
      const items = state.shopping.filter((i) => i.category === cat);
      if (items.length === 0) return "";
      return `
        <div class="shop-cat-group">
          <h4>${escapeHtml(cat)} (${items.length})</h4>
          <ul class="shop-items-list">
            ${items.map((item) => `
              <li class="shop-item-row ${item.checked ? "checked" : ""}">
                <label>
                  <input type="checkbox" data-shop-id="${item.id}" ${item.checked ? "checked" : ""} />
                  <span>${escapeHtml(item.name)}</span>
                </label>
                <button type="button" class="btn btn-ghost btn-sm" data-del-shop="${item.id}" aria-label="Remove">✕</button>
              </li>
            `).join("")}
          </ul>
        </div>
      `;
    }).join("") || `<p class="muted">Your shopping list is empty. Add items above or import from Recipes!</p>`;

    container.querySelectorAll("input[data-shop-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const target = state.shopping.find((i) => i.id === cb.dataset.shopId);
        if (target) target.checked = cb.checked;
        saveState();
        renderShoppingList();
      });
    });

    container.querySelectorAll("button[data-del-shop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.shopping = state.shopping.filter((i) => i.id !== btn.dataset.delShop);
        saveState();
        renderShoppingList();
      });
    });

    const brandContainer = document.getElementById("cleanBrandGuideContainer");
    if (brandContainer && typeof CLEAN_BRAND_GUIDE !== "undefined" && Array.isArray(CLEAN_BRAND_GUIDE)) {
      brandContainer.innerHTML = CLEAN_BRAND_GUIDE.map((g) => `
        <div class="brand-card ${g.avoid ? "avoid" : ""}">
          <h4>${g.avoid ? "🚫" : "✅"} ${escapeHtml(g.title)}</h4>
          <p>${escapeHtml(g.text)}</p>
        </div>
      `).join("");
    }
  }

  function initShoppingActions() {
    document.getElementById("addShopItemForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("shopItemName");
      const cat = document.getElementById("shopItemCategory").value;
      const val = input.value.trim();
      if (!val) return;
      state.shopping.push({
        id: `sh-${Date.now()}`,
        name: val,
        category: cat,
        checked: false
      });
      input.value = "";
      saveState();
      renderShoppingList();
    });

    document.getElementById("clearCheckedShopBtn")?.addEventListener("click", () => {
      state.shopping = state.shopping.filter((i) => !i.checked);
      saveState();
      renderShoppingList();
      showToast("Cleared checked items");
    });
  }

  /* ==================== TAB 4: RECIPES & ONLINE SEARCH ==================== */
  function scanIngredientsForCleanSwaps(ingredientsList) {
    const warnings = new Set();
    if (typeof CLEAN_SWAP_RULES === "undefined" || !Array.isArray(CLEAN_SWAP_RULES)) return [];
    (ingredientsList || []).forEach((line) => {
      CLEAN_SWAP_RULES.forEach((rule) => {
        if (rule.pattern.test(line)) {
          warnings.add(rule.swap);
        }
      });
    });
    return Array.from(warnings);
  }

  function renderCookbookGrid() {
    const countEl = document.getElementById("cookbookCount");
    if (countEl) countEl.textContent = String(state.recipes.length);
    const searchInp = document.getElementById("cookbookSearchInput");
    const query = searchInp ? searchInp.value.trim().toLowerCase() : "";

    const filtered = state.recipes.filter((rec) => {
      const matchesFilter = activeRecipeFilter === "All" || (rec.tags && rec.tags.includes(activeRecipeFilter));
      if (!matchesFilter) return false;
      if (!query) return true;
      const haystack = `${rec.title} ${(rec.ingredients || []).join(" ")} ${(rec.tags || []).join(" ")}`.toLowerCase();
      return haystack.includes(query);
    });

    const grid = document.getElementById("recipesGrid");
    if (!grid) return;
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p class="muted">No matching recipes in your cookbook. Try clearing filters or switch to <strong>Search New Recipes Online</strong>!</p></div>`;
      return;
    }

    grid.innerHTML = filtered.map((rec) => `
      <article class="recipe-card">
        ${rec.thumb ? `<img class="recipe-thumb" src="${escapeHtml(rec.thumb)}" alt="${escapeHtml(rec.title)}" loading="lazy" />` : ""}
        <div class="recipe-card-body">
          <div class="recipe-tags">
            ${(rec.tags || []).map((t) => `<span class="rec-badge">${escapeHtml(t)}</span>`).join("")}
            <span class="rec-badge">⏱️ ${escapeHtml(rec.prepTime || "20 mins")}</span>
          </div>
          <h3>${escapeHtml(rec.title)}</h3>
          <p class="muted small">${(rec.ingredients || []).length} whole ingredients</p>
          ${rec.ameliaJob ? `<div class="amelia-job-box">👧 <strong>Amelia's Job:</strong> ${escapeHtml(rec.ameliaJob)}</div>` : ""}
        </div>
        <div class="recipe-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-open-rec="${rec.id}">View Recipe</button>
          <button type="button" class="btn btn-outline btn-sm" data-shop-rec="${rec.id}">+ Shop List</button>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll("button[data-open-rec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = state.recipes.find((r) => r.id === btn.dataset.openRec);
        if (rec) openRecipeDetailModal(rec, false);
      });
    });

    grid.querySelectorAll("button[data-shop-rec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = state.recipes.find((r) => r.id === btn.dataset.shopRec);
        if (rec) addIngredientsToShoppingList(rec.ingredients);
      });
    });
  }

  async function searchOnlineRecipes(query) {
    const grid = document.getElementById("recipesGrid");
    if (!grid) return;
    grid.innerHTML = `<div class="card"><p>Searching online recipes for "<strong>${escapeHtml(query)}</strong>"...</p></div>`;

    try {
      const res = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
      const data = await res.json();
      let meals = data.meals || [];

      if (meals.length === 0) {
        const byIng = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(query)}`);
        const ingData = await byIng.json();
        const stubMeals = (ingData.meals || []).slice(0, 8);
        const detailed = await Promise.all(
          stubMeals.map(async (m) => {
            const dRes = await fetchWithTimeout(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${m.idMeal}`);
            const dJson = await dRes.json();
            return dJson.meals ? dJson.meals[0] : null;
          })
        );
        meals = detailed.filter(Boolean);
      }

      onlineResultsCache = meals.slice(0, 12).map((m) => {
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
          const ing = m[`strIngredient${i}`];
          const meas = m[`strMeasure${i}`];
          if (ing && ing.trim()) {
            ingredients.push(`${meas ? meas.trim() + " " : ""}${ing.trim()}`);
          }
        }
        const steps = (m.strInstructions || "")
          .split(/\r?\n+/)
          .map((s) => s.trim())
          .filter(Boolean);

        return {
          id: `online-${m.idMeal}`,
          title: m.strMeal,
          tags: [m.strCategory || "Online Recipe", m.strArea || "Whole Food"].filter(Boolean),
          prepTime: "30 mins",
          thumb: m.strMealThumb,
          ameliaJob: "Help wash fresh produce, measure dry ingredients, and stir.",
          ingredients,
          instructions: steps.length ? steps : ["Follow standard preparation steps."]
        };
      });

      if (onlineResultsCache.length === 0) {
        grid.innerHTML = `<div class="card"><p class="muted">No online recipes found for "${escapeHtml(query)}". Try a simpler ingredient like <strong>chicken</strong>, <strong>beef</strong>, <strong>banana</strong>, or <strong>oats</strong>.</p></div>`;
        return;
      }

      grid.innerHTML = onlineResultsCache.map((rec) => {
        const swaps = scanIngredientsForCleanSwaps(rec.ingredients);
        return `
          <article class="recipe-card">
            ${rec.thumb ? `<img class="recipe-thumb" src="${escapeHtml(rec.thumb)}" alt="${escapeHtml(rec.title)}" loading="lazy" />` : ""}
            <div class="recipe-card-body">
              <div class="recipe-tags">
                ${rec.tags.map((t) => `<span class="rec-badge">${escapeHtml(t)}</span>`).join("")}
                <span class="rec-badge">${swaps.length === 0 ? "✅ Clean Ingredients" : `⚠️ ${swaps.length} Clean Swap${swaps.length > 1 ? "s" : ""}`}</span>
              </div>
              <h3>${escapeHtml(rec.title)}</h3>
              <p class="muted small">${rec.ingredients.length} ingredients • Tap to inspect &amp; save</p>
            </div>
            <div class="recipe-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-online="${rec.id}">Inspect &amp; Save</button>
              <button type="button" class="btn btn-outline btn-sm" data-shop-online="${rec.id}">+ Shop List</button>
            </div>
          </article>
        `;
      }).join("");

      grid.querySelectorAll("button[data-open-online]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rec = onlineResultsCache.find((r) => r.id === btn.dataset.openOnline);
          if (rec) openRecipeDetailModal(rec, true);
        });
      });

      grid.querySelectorAll("button[data-shop-online]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rec = onlineResultsCache.find((r) => r.id === btn.dataset.shopOnline);
          if (rec) addIngredientsToShoppingList(rec.ingredients);
        });
      });
    } catch {
      grid.innerHTML = `<div class="card"><p class="muted">Could not reach online recipe database (check internet connection). Your Family Cookbook works offline anytime!</p></div>`;
    }
  }

  function openRecipeDetailModal(rec, isOnline) {
    document.getElementById("detailRecipeTitle").textContent = rec.title;
    const swaps = scanIngredientsForCleanSwaps(rec.ingredients);

    const scanBanner = swaps.length === 0
      ? `<div class="clean-scan-box clean-pass"><strong>✅ Clean Kitchen Ingredient Check Passed:</strong> No seed oils, refined sugars, or artificial dyes detected.</div>`
      : `<div class="clean-scan-box clean-warn">
          <strong>⚠️ Clean Kitchen Ingredient Swaps Recommended:</strong>
          <ul>${swaps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        </div>`;

    const saveOnlineControls = isOnline
      ? `
        <div class="stack-form" style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border-soft);">
          <label class="field-label" for="customAmeliaJobInput">Customize Amelia's Prep Job before saving:</label>
          <input type="text" id="customAmeliaJobInput" class="input-control" value="${escapeHtml(rec.ameliaJob || "")}" />
          <div class="banner-actions">
            <button type="button" class="btn btn-secondary" id="saveOnlineToCookbookBtn">⭐ Save to Family Cookbook</button>
            <button type="button" class="btn btn-primary" id="modalAddShopBtn">+ Add Ingredients to Shopping List</button>
          </div>
        </div>
      `
      : `
        <div class="banner-actions" style="margin-top: 14px;">
          <button type="button" class="btn btn-primary" id="modalAddShopBtn">+ Add Ingredients to Shopping List</button>
        </div>
      `;

    document.getElementById("recipeDetailBody").innerHTML = `
      ${scanBanner}
      ${rec.ameliaJob && !isOnline ? `<div class="amelia-job-box">👧 <strong>Amelia's Kitchen Job:</strong> ${escapeHtml(rec.ameliaJob)}</div>` : ""}
      <h4>Ingredients</h4>
      <ul>${(rec.ingredients || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      <h4>Instructions</h4>
      <ol>${(rec.instructions || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
      ${saveOnlineControls}
    `;

    document.getElementById("modalAddShopBtn")?.addEventListener("click", () => {
      addIngredientsToShoppingList(rec.ingredients);
    });

    if (isOnline) {
      document.getElementById("saveOnlineToCookbookBtn")?.addEventListener("click", () => {
        const ameliaJob = document.getElementById("customAmeliaJobInput").value.trim();
        const savedCopy = {
          ...rec,
          id: `rec-saved-${Date.now()}`,
          tags: ["Kid Favorites", ...(rec.tags || [])],
          ameliaJob
        };
        state.recipes.unshift(savedCopy);
        saveState();
        document.getElementById("recipeDetailModal")?.classList.add("hidden");
        showToast("Saved & synced to Family Cookbook!");
        const countEl = document.getElementById("cookbookCount");
        if (countEl) countEl.textContent = String(state.recipes.length);
      });
    }

    document.getElementById("recipeDetailModal")?.classList.remove("hidden");
  }

  function initRecipeTab() {
    const showCookbookBtn = document.getElementById("showCookbookBtn");
    const showOnlineBtn = document.getElementById("showOnlineSearchBtn");
    const cookbookControls = document.getElementById("cookbookControls");
    const onlineControls = document.getElementById("onlineSearchControls");

    showCookbookBtn?.addEventListener("click", () => {
      activeRecipeMode = "cookbook";
      showCookbookBtn.classList.add("active");
      showOnlineBtn?.classList.remove("active");
      cookbookControls?.classList.remove("hidden");
      onlineControls?.classList.add("hidden");
      renderCookbookGrid();
    });

    showOnlineBtn?.addEventListener("click", () => {
      activeRecipeMode = "online";
      showOnlineBtn.classList.add("active");
      showCookbookBtn?.classList.remove("active");
      onlineControls?.classList.remove("hidden");
      cookbookControls?.classList.add("hidden");
      if (onlineResultsCache.length === 0) {
        searchOnlineRecipes("chicken");
      }
    });

    document.getElementById("cookbookSearchInput")?.addEventListener("input", renderCookbookGrid);

    document.querySelectorAll("#recipeFilterChips .filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#recipeFilterChips .filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        activeRecipeFilter = chip.dataset.filter;
        renderCookbookGrid();
      });
    });

    document.getElementById("onlineRecipeSearchForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("onlineRecipeQuery").value.trim();
      if (q) searchOnlineRecipes(q);
    });

    document.querySelectorAll(".quick-online-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.query;
        document.getElementById("onlineRecipeQuery").value = q;
        searchOnlineRecipes(q);
      });
    });

    document.getElementById("openNewRecipeModalBtn")?.addEventListener("click", () => {
      document.getElementById("newRecipeForm")?.reset();
      document.getElementById("newRecipeModal")?.classList.remove("hidden");
    });

    document.getElementById("newRecipeForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("newRecTitle").value.trim();
      const tag = document.getElementById("newRecTag").value;
      const prepTime = document.getElementById("newRecPrep").value.trim() || "20 mins";
      const ameliaJob = document.getElementById("newRecAmelia").value.trim();
      const ingredients = document.getElementById("newRecIngredients").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const instructions = document.getElementById("newRecSteps").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

      if (!title || ingredients.length === 0) return;

      state.recipes.unshift({
        id: `rec-custom-${Date.now()}`,
        title,
        tags: [tag],
        prepTime,
        ameliaJob,
        ingredients,
        instructions
      });
      saveState();
      document.getElementById("newRecipeModal")?.classList.add("hidden");
      renderCookbookGrid();
      showToast("Added custom recipe to Cookbook!");
    });
  }

  /* ==================== TAB 5: MEMOS & SYMPTOM LOG ==================== */
  function renderMemos() {
    const list = document.getElementById("memosList");
    if (!list) return;
    list.innerHTML = state.memos.map((m) => `
      <div class="memo-card">
        <div class="memo-card-top">
          <strong>${escapeHtml(m.title)}</strong>
          <button type="button" class="btn btn-ghost btn-sm" data-del-memo="${m.id}">Delete</button>
        </div>
        <div class="memo-body">${escapeHtml(m.body)}</div>
      </div>
    `).join("");

    list.querySelectorAll("button[data-del-memo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.memos = state.memos.filter((m) => m.id !== btn.dataset.delMemo);
        saveState();
        renderMemos();
      });
    });
  }

  function renderSymptomLogs() {
    const container = document.getElementById("symptomLogEntries");
    if (!container) return;
    if (state.symptomLogs.length === 0) {
      container.innerHTML = `<p class="muted small">No entries logged yet. Use the form above to document any outside processed food and physical, sleep, or behavioral reactions.</p>`;
      return;
    }

    container.innerHTML = state.symptomLogs.map((entry) => `
      <div class="log-entry-card">
        <div class="log-entry-header">
          <div>
            <strong>${escapeHtml(entry.date)}</strong> — <strong>${escapeHtml(entry.food)}</strong>
          </div>
          <div>
            <span class="rec-badge">${escapeHtml(entry.severity)} Reaction</span>
            <button type="button" class="btn btn-ghost btn-sm no-print" data-del-log="${entry.id}">✕</button>
          </div>
        </div>
        <div>${(entry.tags || []).map((t) => `<span class="additive-pill">${escapeHtml(t)}</span>`).join("")}</div>
        <p style="margin-top: 6px; font-size: 0.9rem;">${escapeHtml(entry.symptoms)}</p>
      </div>
    `).join("");

    container.querySelectorAll("button[data-del-log]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.symptomLogs = state.symptomLogs.filter((l) => l.id !== btn.dataset.delLog);
        saveState();
        renderSymptomLogs();
      });
    });
  }

  function initMemosAndLogs() {
    const logDateInp = document.getElementById("logDateInput");
    if (logDateInp) logDateInp.value = getTodayISO();

    document.getElementById("addMemoForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("memoTitleInput").value.trim();
      const body = document.getElementById("memoBodyInput").value.trim();
      if (!title || !body) return;
      state.memos.unshift({ id: `memo-${Date.now()}`, title, body });
      document.getElementById("addMemoForm")?.reset();
      saveState();
      renderMemos();
      showToast("Pinned & synced household memo!");
    });

    document.querySelectorAll("#additiveTagButtons .tag-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tag = btn.dataset.tag;
        if (selectedLogTags.has(tag)) {
          selectedLogTags.delete(tag);
          btn.classList.remove("selected");
        } else {
          selectedLogTags.add(tag);
          btn.classList.add("selected");
        }
      });
    });

    document.getElementById("symptomLogForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const date = document.getElementById("logDateInput").value || getTodayISO();
      const severity = document.getElementById("logSeverityInput").value;
      const food = document.getElementById("logFoodInput").value.trim();
      const symptoms = document.getElementById("logSymptomsInput").value.trim();
      if (!food || !symptoms) return;

      state.symptomLogs.unshift({
        id: `log-${Date.now()}`,
        date,
        severity,
        food,
        tags: Array.from(selectedLogTags),
        symptoms
      });
      saveState();

      document.getElementById("logFoodInput").value = "";
      document.getElementById("logSymptomsInput").value = "";
      selectedLogTags.clear();
      document.querySelectorAll("#additiveTagButtons .tag-toggle").forEach((b) => b.classList.remove("selected"));

      renderSymptomLogs();
      showToast("Saved & synced documentation entry");
    });

    document.getElementById("printLogBtn")?.addEventListener("click", () => {
      window.print();
    });

    document.getElementById("exportLogCsvBtn")?.addEventListener("click", () => {
      if (state.symptomLogs.length === 0) {
        showToast("No log entries to export yet");
        return;
      }
      const rows = [["Date", "Food/Snack", "Severity", "Suspected Additives", "Symptoms/Notes"]];
      state.symptomLogs.forEach((l) => {
        rows.push([
          l.date,
          l.food,
          l.severity,
          (l.tags || []).join("; "),
          l.symptoms
        ]);
      });
      const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ingredient-symptom-log-${getTodayISO()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  /* ==================== BACKUP / RESTORE & MODAL CLOSE ==================== */
  function initBackupAndModals() {
    document.querySelectorAll(".close-modal-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close)?.classList.add("hidden");
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    document.getElementById("exportBackupBtn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `family-reset-backup-${getTodayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup JSON downloaded!");
    });

    document.getElementById("importBackupInput")?.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          if (imported && typeof imported === "object") {
            state = normalizeState(imported, false);
            saveState();
            rerenderAllViews();
            showToast("Backup restored & synced to all devices!");
          }
        } catch {
          showToast("Invalid backup file");
        }
      };
      reader.readAsText(file);
    });
  }

  /* ==================== BOOT ==================== */
  try { initTabs(); } catch {}
  try { populateMonthYearControls(); } catch {}
  try { renderCalendar(); } catch {}
  try { renderSelectedDay(); } catch {}
  try { initScreenTimer(); } catch {}
  try { initCalendarModals(); } catch {}
  try { renderWeeklyMenu(); } catch {}
  try { initWeeklyMenuActions(); } catch {}
  try { renderShoppingList(); } catch {}
  try { initShoppingActions(); } catch {}
  try { initRecipeTab(); } catch {}
  try { renderCookbookGrid(); } catch {}
  try { renderMemos(); } catch {}
  try { renderSymptomLogs(); } catch {}
  try { initMemosAndLogs(); } catch {}
  try { initBackupAndModals(); } catch {}
  try { initCloudSync(); } catch {}
})();
