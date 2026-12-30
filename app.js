/**
 * Midnight Wish — Free, zero-backend New Year 2027 greeting app.
 * Encodes all greeting data into the URL hash (#w=...) for instant free sharing.
 */
(function () {
  const SCENES = ["switch", "surprise", "spark", "tree", "balloons", "notes", "squad", "finale"];

  const VIBE_PRESETS = {
    friend: {
      msg: "Here's to brighter mornings, louder laughs, and zero bad days in 2027. So glad to have you in my corner.",
      notes: [
        "May your snacks always be crunchy & your Wi-Fi always fast.",
        "More unhinged plans and unforgettable memories in 2027.",
        "Thank you for always showing up. Happy New Year!",
      ],
    },
    crush: {
      msg: "Honestly, talking to you made 2026 way better than it had any right to be. Hoping 2027 brings us more smiles.",
      notes: [
        "You have a way of making ordinary days feel lighter.",
        "Hoping this new year gives us more excuses to hang out.",
        "Keep smiling like that — it really suits you.",
      ],
    },
    partner: {
      msg: "Every favorite memory from this past year has you in it. I can't wait to see what 2027 holds for us.",
      notes: [
        "More late-night talks and cozy weekends together.",
        "You're still my favorite person to laugh with.",
        "Here's to another year of growing side by side.",
      ],
    },
    family: {
      msg: "Wishing you peace, good health, and a whole lot of joy in 2027. Grateful for you every single day.",
      notes: [
        "May this year be gentle, bright, and full of good news.",
        "Sending you the biggest New Year hug from afar.",
        "Here's to more meals, stories, and laughs together.",
      ],
    },
  };

  const FOIL_COLORS = [
    ["#a855f7", "#6d28d9"], // violet
    ["#f472b6", "#be185d"], // rose
    ["#38bdf8", "#0369a1"], // sky
    ["#fbbf24", "#b45309"], // gold
    ["#34d399", "#047857"], // mint
    ["#fb7185", "#be123c"], // coral
  ];

  const BALLOON_COLORS = [
    "linear-gradient(145deg, #c084fc 0%, #7c3aed 100%)",
    "linear-gradient(145deg, #fb7185 0%, #e11d48 100%)",
    "linear-gradient(145deg, #fcd34d 0%, #d97706 100%)",
  ];

  const VIDEOS = {
    naka_mukka: "./public/videos/naka_mukka.mp4",
    kha_k_murga: "./public/videos/kha_k_murga.mp4",
    are_kas_k: "./public/videos/are_kas_k.mp4",
    aayi_musibat: "./public/videos/aayi_musibat.mp4",
  };

  function getSmartDefaultYear() {
    const now = new Date();
    // Jan 1–31: celebrate current year; Feb 1 onward: default to next year
    return String(now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1);
  }

  const DEFAULT_YEAR = getSmartDefaultYear();

  // State
  let currentSceneIndex = 0;
  let currentVibe = "friend";
  let currentVid = "naka_mukka";
  let poppedCount = 0;
  let isRecipientMode = false;
  let wishData = {
    to: "",
    from: "",
    year: DEFAULT_YEAR,
    vibe: "friend",
    vid: "naka_mukka",
    msg: VIBE_PRESETS.friend.msg,
    notes: [...VIBE_PRESETS.friend.notes],
  };

  // DOM refs
  const occasionView = document.getElementById("occasion-view");
  const occasionToast = document.getElementById("occasion-toast");
  const btnBackOccasions = document.getElementById("btn-back-occasions");
  const setupView = document.getElementById("setup-view");
  const experienceView = document.getElementById("experience-view");
  const setupForm = document.getElementById("setup-form");
  const inputTo = document.getElementById("recipient-name");
  const inputFrom = document.getElementById("sender-name");
  const inputYear = document.getElementById("wish-year");
  const inputMsg = document.getElementById("main-message");
  const surpriseYearDigits = document.getElementById("surprise-year-digits");
  const noteInputs = [
    document.getElementById("note-1"),
    document.getElementById("note-2"),
    document.getElementById("note-3"),
  ];
  const previewPillTitle = document.getElementById("preview-pill-title");
  const previewPillSub = document.getElementById("preview-pill-sub");
  const setupToast = document.getElementById("setup-toast");
  const finaleToast = document.getElementById("finale-toast");
  const progressDots = document.getElementById("progress-dots");
  const soundBtn = document.getElementById("btn-sound");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");

  const lightSwitch = document.getElementById("light-switch");
  const sparkTarget = document.getElementById("spark-target");
  const sparkReveal = document.getElementById("spark-reveal");
  const btnLaunchSpark = document.getElementById("btn-launch-spark");
  const typedWishNote = document.getElementById("typed-wish-note");
  const interactiveTree = document.getElementById("interactive-tree");
  const treeWishesWrap = document.getElementById("tree-wishes");
  const treeCounter = document.getElementById("tree-counter");
  const btnCheers = document.getElementById("btn-cheers");
  const cheersSub = document.getElementById("cheers-sub");
  const btnReplayCat = document.getElementById("btn-replay-cat");
  const catHeroImg = document.getElementById("cat-hero-img");
  const bestfriendVideo = document.getElementById("bestfriend-video");
  const memeBadgeTop = document.querySelector(".meme-badge-top");
  let typeTimer = null;
  let treeWishIdx = 0;

  const TREE_WISHES = [
    { text: "✨ Good health", top: "18%", left: "12%" },
    { text: "🌟 Big wins", top: "14%", right: "10%" },
    { text: "💛 Warm laughs", top: "40%", left: "4%" },
    { text: "🎉 Adventures", top: "38%", right: "4%" },
    { text: "💫 Peace & joy", top: "58%", left: "50%" },
  ];
  const foilCluster = document.getElementById("foil-balloon-cluster");
  const wishBalloons = document.getElementById("wish-balloons");
  const notesCounter = document.getElementById("notes-counter");

  // Init canvas FX
  const fx = window.initFX(document.getElementById("fx-canvas"));

  const VIBE_KEYS = ["friend", "crush", "partner", "family"];
  const VID_KEYS = ["naka_mukka", "kha_k_murga", "are_kas_k", "aayi_musibat"];

  // Compact URL encoding (~8x shorter than full base64 JSON!)
  function encodeWish(data) {
    const params = new URLSearchParams();
    if (data.to && data.to !== "friend") params.set("t", data.to);
    if (data.from && data.from !== "Someone special") params.set("f", data.from);
    if (data.year && data.year !== DEFAULT_YEAR) params.set("y", data.year);

    const vIdx = Math.max(0, VIBE_KEYS.indexOf(data.vibe));
    if (vIdx > 0) params.set("v", String(vIdx));

    const kIdx = Math.max(0, VID_KEYS.indexOf(data.vid));
    if (kIdx > 0) params.set("k", String(kIdx));

    const preset = VIBE_PRESETS[data.vibe] || VIBE_PRESETS.friend;
    if (data.msg && data.msg !== preset.msg) params.set("m", data.msg);
    if (Array.isArray(data.notes)) {
      data.notes.forEach((n, i) => {
        if (n && n !== preset.notes[i]) params.set(`n${i + 1}`, n);
      });
    }
    return params.toString();
  }

  function decodeCompact(qs) {
    try {
      const p = new URLSearchParams(qs);
      const vIdx = Number(p.get("v") || 0);
      const vibe = VIBE_KEYS[vIdx] || "friend";
      const kIdx = Number(p.get("k") || 0);
      const vid = VID_KEYS[kIdx] || "naka_mukka";
      const preset = VIBE_PRESETS[vibe] || VIBE_PRESETS.friend;
      const rawYear = (p.get("y") || DEFAULT_YEAR).replace(/\D/g, "").slice(0, 4);
      const year = rawYear.length === 4 ? rawYear : DEFAULT_YEAR;
      return {
        to: (p.get("t") || "friend").trim().slice(0, 24) || "friend",
        from: (p.get("f") || "Someone special").trim().slice(0, 24) || "Someone special",
        year,
        vibe,
        vid,
        msg: (p.get("m") || preset.msg).trim().slice(0, 220),
        notes: [
          (p.get("n1") || preset.notes[0]).trim().slice(0, 70),
          (p.get("n2") || preset.notes[1]).trim().slice(0, 70),
          (p.get("n3") || preset.notes[2]).trim().slice(0, 70),
        ],
      };
    } catch {
      return null;
    }
  }

  // Legacy base64 UTF-8 decoder so old #w= links keep working
  function decodeWish(hashStr) {
    try {
      const padded = hashStr.replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed.to !== "string") return null;
      return {
        to: parsed.to.trim().slice(0, 24) || "Friend",
        from: (parsed.from || "Someone special").trim().slice(0, 24),
        vibe: VIBE_PRESETS[parsed.vibe] ? parsed.vibe : "friend",
        vid: VIDEOS[parsed.vid] ? parsed.vid : "naka_mukka",
        msg: (parsed.msg || VIBE_PRESETS.friend.msg).trim().slice(0, 220),
        notes: Array.isArray(parsed.notes) && parsed.notes.length === 3
          ? parsed.notes.map((n, i) => String(n || VIBE_PRESETS.friend.notes[i]).slice(0, 70))
          : [...VIBE_PRESETS.friend.notes],
      };
    } catch {
      return null;
    }
  }

  function buildShareUrl(data) {
    const url = new URL(window.location.href);
    const shortQuery = encodeWish(data);
    url.hash = shortQuery || "go";
    return url.toString();
  }

  function showToast(el, text) {
    el.textContent = text;
    el.classList.add("is-visible");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  async function copyShareLink(toastEl) {
    const url = buildShareUrl(wishData);
    try {
      await navigator.clipboard.writeText(url);
      showToast(toastEl, "Link copied! Send it on WhatsApp or DM 🎁");
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(toastEl, "Link copied! Ready to share 🎁");
    }
    window.SoundFX.playChime();
  }

  function applyVibeDefaults(vibe, overwriteMsg = false) {
    const preset = VIBE_PRESETS[vibe] || VIBE_PRESETS.friend;
    if (overwriteMsg || !inputMsg.value.trim()) {
      inputMsg.value = preset.msg;
    }
    noteInputs.forEach((inp, i) => {
      if (overwriteMsg || !inp.value.trim()) {
        inp.value = preset.notes[i];
      }
    });
  }

  function sanitizeYear(val) {
    const digits = String(val || "").replace(/\D/g, "").slice(0, 4);
    return digits.length === 4 ? digits : DEFAULT_YEAR;
  }

  function syncFormToData() {
    const to = inputTo.value.trim();
    const from = inputFrom.value.trim();
    const year = sanitizeYear(inputYear ? inputYear.value : DEFAULT_YEAR);
    const preset = VIBE_PRESETS[currentVibe] || VIBE_PRESETS.friend;
    wishData = {
      to: to || "friend",
      from: from || "Someone special",
      year,
      vibe: currentVibe,
      vid: currentVid,
      msg: inputMsg.value.trim() || preset.msg,
      notes: noteInputs.map((inp, i) => inp.value.trim() || preset.notes[i]),
    };
    document.querySelectorAll("[data-bind='year']").forEach((el) => {
      el.textContent = year;
    });
    previewPillTitle.textContent = to ? `Happy New Year, ${to}!` : "Happy New Year!";
    previewPillSub.textContent = from
      ? `From ${from} · ${year} surprise`
      : `Interactive ${year} animations + fireworks`;
  }

  function bindDataToDOM() {
    const year = wishData.year || DEFAULT_YEAR;
    document.querySelectorAll("[data-bind='to']").forEach((el) => {
      el.textContent = wishData.to;
    });
    document.querySelectorAll("[data-bind='from']").forEach((el) => {
      el.textContent = wishData.from;
    });
    document.querySelectorAll("[data-bind='year']").forEach((el) => {
      el.textContent = year;
    });
    document.querySelectorAll("[data-bind='msg']").forEach((el) => {
      el.textContent = wishData.msg;
    });
    if (surpriseYearDigits) {
      surpriseYearDigits.innerHTML = year
        .split("")
        .map((d) => `<span>${d}</span>`)
        .join("");
    }
  }

  function buildProgressDots() {
    progressDots.innerHTML = "";
    SCENES.forEach((name, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "progress-dot";
      btn.setAttribute("aria-label", `Go to step ${idx + 1}`);
      btn.addEventListener("click", () => {
        window.SoundFX.playClick();
        goToScene(name);
      });
      progressDots.appendChild(btn);
    });
  }

  function updateProgressDots() {
    const dots = progressDots.querySelectorAll(".progress-dot");
    dots.forEach((d, idx) => {
      d.classList.toggle("is-active", idx === currentSceneIndex);
      d.classList.toggle("is-done", idx < currentSceneIndex);
    });
  }

  function buildFoilBalloons() {
    foilCluster.innerHTML = "";
    const chars = wishData.to.toUpperCase().slice(0, 14).split("");
    chars.forEach((ch, idx) => {
      if (ch === " ") {
        const gap = document.createElement("span");
        gap.className = "foil-gap";
        foilCluster.appendChild(gap);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "foil-balloon";
      const [c1, c2] = FOIL_COLORS[idx % FOIL_COLORS.length];
      btn.style.setProperty("--b-light", c1);
      btn.style.setProperty("--b-dark", c2);
      btn.style.setProperty("--delay", `${(idx * 0.14).toFixed(2)}s`);
      btn.innerHTML = `<span class="foil-letter">${ch}</span><span class="foil-string"></span>`;
      btn.addEventListener("click", () => {
        window.SoundFX.playBop();
        btn.classList.remove("is-bopped");
        void btn.offsetWidth;
        btn.classList.add("is-bopped");
        const r = btn.getBoundingClientRect();
        fx.burstSparkles(r.left + r.width / 2, r.top + r.height / 2, 16);
      });
      foilCluster.appendChild(btn);
    });
  }

  function buildWishBalloons() {
    wishBalloons.innerHTML = "";
    poppedCount = 0;
    notesCounter.textContent = "Tap a balloon to reveal what's inside (0/3)";
    wishData.notes.forEach((note, idx) => {
      const slot = document.createElement("div");
      slot.className = "wish-slot";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wish-balloon";
      btn.style.background = BALLOON_COLORS[idx % BALLOON_COLORS.length];
      btn.style.setProperty("--delay", `${idx * 0.25}s`);
      btn.setAttribute("aria-label", `Pop balloon ${idx + 1}`);
      btn.innerHTML = `<span class="wish-balloon-num">${idx + 1}</span><span class="wish-string"></span>`;

      const card = document.createElement("div");
      card.className = "wish-card is-hidden";
      card.innerHTML = `<p>${note}</p>`;

      btn.addEventListener("click", () => {
        if (btn.classList.contains("is-popped")) return;
        const r = btn.getBoundingClientRect();
        btn.classList.add("is-popped");
        card.classList.remove("is-hidden");
        poppedCount++;
        notesCounter.textContent =
          poppedCount === 3
            ? "All 3 wishes revealed! Ready for the finale?"
            : `Tap a balloon to reveal what's inside (${poppedCount}/3)`;
        window.SoundFX.playPop();
        fx.burstConfetti(r.left + r.width / 2, r.top + r.height / 2, 34);
      });

      slot.appendChild(btn);
      slot.appendChild(card);
      wishBalloons.appendChild(slot);
    });
  }

  function resetInteractiveScenes() {
    // Switch
    lightSwitch.setAttribute("aria-pressed", "false");
    lightSwitch.classList.remove("is-on");

    // Envelope wish card
    clearInterval(typeTimer);
    if (typedWishNote) typedWishNote.textContent = "";
    sparkTarget.classList.remove("is-opening", "is-hidden");
    sparkReveal.classList.add("is-hidden");
    btnLaunchSpark.classList.remove("is-hidden");

    // Interactive tree reset
    treeWishIdx = 0;
    if (treeWishesWrap) treeWishesWrap.innerHTML = "";
    if (treeCounter) treeCounter.textContent = "Tap the tree to shake sparkles & light up wishes (0/5)";
    if (cheersSub) cheersSub.textContent = "Tap to clink & send good vibes ✨";

    // Balloons & notes
    buildFoilBalloons();
    buildWishBalloons();
  }

  function goToScene(name) {
    const idx = SCENES.indexOf(name);
    if (idx === -1) return;
    currentSceneIndex = idx;

    document.querySelectorAll(".scene").forEach((sec) => {
      sec.classList.toggle("is-active", sec.dataset.scene === name);
    });

    // Update theme background class on stage
    const isDark = name === "switch" || name === "tree" || name === "squad" || name === "finale";
    experienceView.classList.toggle("is-dark", isDark);
    experienceView.dataset.current = name;

    updateProgressDots();

    if (name !== "squad") {
      window.SoundFX.stopCatSinging(name !== "switch" && name !== "finale");
    }

    if (name !== "finale" && bestfriendVideo) {
      bestfriendVideo.pause();
      bestfriendVideo.currentTime = 0;
    }

    if (name === "surprise") {
      fx.setMode("idle");
      fx.burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 90);
      window.SoundFX.playChime();
    } else if (name === "tree") {
      fx.setMode("stars");
      window.SoundFX.playChime();
    } else if (name === "spark") {
      fx.setMode("idle");
    } else if (name === "balloons") {
      fx.setMode("idle");
    } else if (name === "notes") {
      fx.setMode("idle");
    } else if (name === "squad") {
      fx.setMode("stars");
      window.SoundFX.playCatSinging();
    } else if (name === "finale") {
      fx.setMode("fireworks", wishData.to);
      if (bestfriendVideo) {
        const chosenSrc = VIDEOS[wishData.vid] || VIDEOS.naka_mukka;
        if (bestfriendVideo.getAttribute("src") !== chosenSrc) {
          bestfriendVideo.setAttribute("src", chosenSrc);
          bestfriendVideo.load();
        }
        window.SoundFX.pauseMusicForVideo();
        bestfriendVideo.muted = !window.SoundFX.enabled;
        bestfriendVideo.currentTime = 0;
        bestfriendVideo.play().catch(() => {});
      }
    } else {
      fx.setMode("idle");
    }
  }

  function enterExperience(startScene = "switch", recipientMode = false) {
    isRecipientMode = recipientMode;
    const shareBtn = document.getElementById("btn-share-finale");
    if (shareBtn) {
      shareBtn.classList.toggle("is-hidden", isRecipientMode);
    }
    bindDataToDOM();
    resetInteractiveScenes();
    buildProgressDots();
    if (occasionView) occasionView.classList.add("is-hidden");
    setupView.classList.add("is-hidden");
    experienceView.classList.remove("is-hidden");
    goToScene(startScene);
  }

  function enterOccasions() {
    fx.setMode("idle");
    window.SoundFX.stopMusic();
    experienceView.classList.add("is-hidden");
    setupView.classList.add("is-hidden");
    if (occasionView) occasionView.classList.remove("is-hidden");
  }

  function enterSetup() {
    fx.setMode("idle");
    window.SoundFX.stopMusic();
    if (occasionView) occasionView.classList.add("is-hidden");
    experienceView.classList.add("is-hidden");
    setupView.classList.remove("is-hidden");
    inputTo.value = wishData.to === "friend" ? "" : wishData.to;
    inputFrom.value = wishData.from === "Someone special" ? "" : wishData.from;
    if (inputYear) inputYear.value = wishData.year || DEFAULT_YEAR;
    inputMsg.value = wishData.msg;
    noteInputs.forEach((inp, i) => (inp.value = wishData.notes[i] || ""));
    if (inputYear && !inputYear.value) inputYear.value = DEFAULT_YEAR;
    syncFormToData();
  }

  // Event listeners — Occasion picker
  document.querySelectorAll(".occasion-card").forEach((card) => {
    card.addEventListener("click", () => {
      const occ = card.dataset.occasion;
      if (occ === "newyear") {
        window.SoundFX.playClick();
        enterSetup();
      } else {
        const labels = {
          birthday: "Birthday",
          anniversary: "Anniversary",
          proposal: "Proposal",
        };
        const label = labels[occ] || "This";
        showToast(occasionToast, `${label} template is coming soon! Try New Year ✨`);
      }
    });
  });

  if (btnBackOccasions) {
    btnBackOccasions.addEventListener("click", () => {
      window.SoundFX.playClick();
      enterOccasions();
    });
  }

  // Event listeners — Setup
  document.querySelectorAll(".vibe-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".vibe-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      currentVibe = chip.dataset.vibe;
      applyVibeDefaults(currentVibe, true);
      syncFormToData();
    });
  });

  document.querySelectorAll(".video-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      document.querySelectorAll(".video-option").forEach((o) => o.classList.remove("is-active"));
      opt.classList.add("is-active");
      currentVid = opt.dataset.vid;
      syncFormToData();
    });
  });

  [inputTo, inputFrom, inputYear, inputMsg, ...noteInputs].filter(Boolean).forEach((el) => {
    el.addEventListener("input", syncFormToData);
  });

  setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    syncFormToData();
    window.SoundFX.unlock();
    window.SoundFX.playClick();
    // Keep creator URL clean so refreshing always returns to the Setup page!
    enterExperience("switch", false);
  });

  document.getElementById("btn-copy-setup").addEventListener("click", () => {
    syncFormToData();
    copyShareLink(setupToast);
  });

  // Event listeners — Experience (Edit button intentionally removed during preview)
  soundBtn.addEventListener("click", () => {
    const on = window.SoundFX.toggle();
    soundBtn.setAttribute("aria-pressed", String(on));
    soundIcon.textContent = on ? "🔊" : "🔇";
    soundLabel.textContent = on ? "Music On" : "Muted";
    if (bestfriendVideo) {
      bestfriendVideo.muted = !on;
    }
  });

  lightSwitch.addEventListener("click", () => {
    if (lightSwitch.classList.contains("is-on")) return;
    lightSwitch.classList.add("is-on");
    lightSwitch.setAttribute("aria-pressed", "true");
    window.SoundFX.playClick();
    window.SoundFX.startMusic();
    setTimeout(() => goToScene("surprise"), 420);
  });

  function typeOutMessage(el, text) {
    clearInterval(typeTimer);
    el.textContent = "";
    let i = 0;
    typeTimer = setInterval(() => {
      el.textContent += text.charAt(i);
      i++;
      if (i >= text.length) clearInterval(typeTimer);
    }, 26);
  }

  function triggerSparkBurst() {
    if (sparkTarget.classList.contains("is-opening")) return;
    sparkTarget.classList.add("is-opening");
    btnLaunchSpark.classList.add("is-hidden");
    const r = sparkTarget.getBoundingClientRect();
    window.SoundFX.playChime();
    fx.burstSparkles(r.left + r.width / 2, r.top + r.height * 0.4, 48);
    setTimeout(() => {
      sparkTarget.classList.add("is-hidden");
      sparkReveal.classList.remove("is-hidden");
      typeOutMessage(typedWishNote, wishData.msg);
    }, 680);
  }

  sparkTarget.addEventListener("click", triggerSparkBurst);
  btnLaunchSpark.addEventListener("click", triggerSparkBurst);

  if (interactiveTree) {
    interactiveTree.addEventListener("click", () => {
      interactiveTree.classList.remove("is-shaking");
      void interactiveTree.offsetWidth;
      interactiveTree.classList.add("is-shaking");
      const r = interactiveTree.getBoundingClientRect();
      window.SoundFX.playChime();
      fx.burstSparkles(r.left + r.width / 2, r.top + r.height * 0.36, 36);
      if (treeWishIdx < TREE_WISHES.length) {
        const w = TREE_WISHES[treeWishIdx];
        const tag = document.createElement("span");
        tag.className = "tree-wish-pill";
        tag.textContent = w.text;
        tag.style.top = w.top;
        if (w.left) tag.style.left = w.left;
        if (w.right) tag.style.right = w.right;
        if (w.left === "50%") tag.style.transform = "translateX(-50%)";
        treeWishesWrap.appendChild(tag);
        treeWishIdx++;
        treeCounter.textContent =
          treeWishIdx === TREE_WISHES.length
            ? "All 5 wishes lit up! May they all come true ✨"
            : `Tap the tree to shake sparkles & light up wishes (${treeWishIdx}/5)`;
      } else {
        fx.burstConfetti(r.left + r.width / 2, r.top + r.height * 0.3, 28);
      }
    });
  }

  if (btnCheers) {
    btnCheers.addEventListener("click", () => {
      btnCheers.classList.remove("is-clinking");
      void btnCheers.offsetWidth;
      btnCheers.classList.add("is-clinking");
      const r = btnCheers.getBoundingClientRect();
      window.SoundFX.playChime();
      fx.burstSparkles(r.left + 44, r.top + r.height / 2, 34);
      fx.burstConfetti(r.left + r.width / 2, r.top, 38);
      if (cheersSub) {
        cheersSub.textContent = "Here's to the best year yet! 🥂";
      }
    });
  }

  if (btnReplayCat) {
    btnReplayCat.addEventListener("click", () => {
      window.SoundFX.playCatSinging();
    });
  }

  document.querySelectorAll(".next-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.SoundFX.playClick();
      goToScene(btn.dataset.next);
    });
  });

  document.getElementById("btn-share-finale").addEventListener("click", () => {
    copyShareLink(finaleToast);
  });

  document.getElementById("btn-replay").addEventListener("click", () => {
    window.SoundFX.playClick();
    resetInteractiveScenes();
    goToScene("switch");
  });

  // Boot: support compact share links (#t=...&f=...&k=1), #go, and legacy #w=... links
  function boot() {
    applyVibeDefaults("friend", true);
    const hash = window.location.hash.slice(1);
    if (hash) {
      let decoded = null;
      if (hash.startsWith("w=")) {
        decoded = decodeWish(hash.slice(2));
      } else if (hash === "go") {
        decoded = decodeCompact("");
      } else if (/^(t|f|y|v|k|m|n1|n2|n3)=/.test(hash)) {
        decoded = decodeCompact(hash);
      }
      if (decoded) {
        wishData = decoded;
        currentVibe = decoded.vibe;
        currentVid = decoded.vid;
        enterExperience("switch", true);
        return;
      }
    }
    if (inputYear && !inputYear.value) inputYear.value = DEFAULT_YEAR;
    syncFormToData();
  }

  boot();
})();
