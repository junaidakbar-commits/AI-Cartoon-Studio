(() => {
  const $ = (sel) => document.querySelector(sel);
  const canvas = $("#stage");
  const ctx = canvas.getContext("2d");

  const OPTIONS = {
    face: [
      { id: "round", label: "Round" },
      { id: "oval", label: "Oval" },
      { id: "heart", label: "Heart" },
      { id: "square", label: "Square" },
    ],
    hair: [
      { id: "short", label: "Short" },
      { id: "bob", label: "Bob" },
      { id: "long", label: "Long" },
      { id: "spiky", label: "Spiky" },
      { id: "bun", label: "Bun" },
      { id: "curly", label: "Curly" },
    ],
    eyes: [
      { id: "big", label: "Big" },
      { id: "narrow", label: "Narrow" },
      { id: "spark", label: "Sparkly" },
      { id: "cool", label: "Cool" },
    ],
    outfit: [
      { id: "hoodie", label: "Hoodie" },
      { id: "dress", label: "Dress" },
      { id: "armor", label: "Hero" },
      { id: "jacket", label: "Jacket" },
      { id: "kimono", label: "Kimono" },
    ],
    mood: [
      { id: "happy", label: "Happy" },
      { id: "shy", label: "Shy" },
      { id: "fierce", label: "Fierce" },
      { id: "sleepy", label: "Sleepy" },
      { id: "wink", label: "Wink" },
    ],
    bg: [
      { id: "sunset", label: "Sunset" },
      { id: "city", label: "City" },
      { id: "forest", label: "Forest" },
      { id: "space", label: "Space" },
      { id: "studio", label: "Studio" },
    ],
    skin: ["#ffe0bd", "#f6d5c6", "#efc3a4", "#d4a574", "#a67c52", "#8d5524"],
    accent: ["#7c6cff", "#ff6bb5", "#3dd68c", "#ffb020", "#4ecdc4", "#ff6b6b", "#f7f7ff"],
  };

  const STYLES = [
    { id: "anime", label: "Anime", desc: "Clean lines, big eyes" },
    { id: "chibi", label: "Chibi", desc: "Super cute, big head" },
    { id: "comic", label: "Comic", desc: "Bold outlines" },
    { id: "pastel", label: "Pastel", desc: "Soft dreamy colors" },
    { id: "pixel", label: "Pixel", desc: "Retro game vibe" },
    { id: "3dtoy", label: "Toy 3D", desc: "Rounded toy look" },
  ];

  const state = {
    name: "Luna",
    face: "round",
    hair: "long",
    eyes: "big",
    outfit: "hoodie",
    mood: "happy",
    bg: "sunset",
    skin: "#f6d5c6",
    accent: "#7c6cff",
    style: "anime",
  };

  let deferredPrompt = null;

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function buildChips(containerId, items, key, isColor) {
    const root = document.getElementById(containerId);
    root.innerHTML = "";
    items.forEach((item) => {
      const id = typeof item === "string" ? item : item.id;
      const label = typeof item === "string" ? "" : item.label;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (isColor ? " color" : "") + (state[key] === id ? " active" : "");
      if (isColor) {
        btn.style.background = id;
        btn.setAttribute("aria-label", id);
      } else {
        btn.textContent = label;
      }
      btn.addEventListener("click", () => {
        state[key] = id;
        [...root.children].forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        render();
        updatePrompt();
      });
      root.appendChild(btn);
    });
  }

  function buildStyles() {
    const root = $("#opt-style");
    root.innerHTML = "";
    STYLES.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "style-card" + (state.style === s.id ? " active" : "");
      btn.innerHTML = `<strong>${s.label}</strong><span>${s.desc}</span>`;
      btn.addEventListener("click", () => {
        state.style = s.id;
        [...root.children].forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        render();
        updatePrompt();
      });
      root.appendChild(btn);
    });
  }

  function fillBackground(w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (state.bg === "sunset") {
      g.addColorStop(0, "#2b1b4e");
      g.addColorStop(0.45, "#c45c3e");
      g.addColorStop(1, "#f0b35a");
    } else if (state.bg === "city") {
      g.addColorStop(0, "#141a33");
      g.addColorStop(1, "#2a355f");
    } else if (state.bg === "forest") {
      g.addColorStop(0, "#17352a");
      g.addColorStop(1, "#2f6b45");
    } else if (state.bg === "space") {
      g.addColorStop(0, "#070814");
      g.addColorStop(1, "#1a1440");
    } else {
      g.addColorStop(0, "#1b1f33");
      g.addColorStop(1, "#2a2448");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (state.bg === "city") {
      ctx.fillStyle = "rgba(10,12,24,0.55)";
      for (let i = 0; i < 8; i++) {
        const bw = 40 + (i % 3) * 18;
        const bh = 120 + ((i * 47) % 180);
        ctx.fillRect(30 + i * 85, h - bh, bw, bh);
      }
      ctx.fillStyle = "rgba(255,220,120,0.35)";
      for (let i = 0; i < 30; i++) {
        ctx.fillRect(40 + (i * 53) % 640, h - 40 - ((i * 37) % 200), 6, 8);
      }
    }
    if (state.bg === "space") {
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 60; i++) {
        const x = (i * 97) % w;
        const y = (i * 53) % (h * 0.7);
        ctx.globalAlpha = 0.3 + (i % 5) * 0.12;
        ctx.beginPath();
        ctx.arc(x, y, 1.2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (state.bg === "forest") {
      ctx.fillStyle = "rgba(20,60,35,0.55)";
      for (let i = 0; i < 6; i++) {
        const x = 40 + i * 120;
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + 50, h - 220 - (i % 3) * 30);
        ctx.lineTo(x + 100, h);
        ctx.fill();
      }
    }
  }

  function headScale() {
    if (state.style === "chibi") return 1.22;
    if (state.style === "pixel") return 1.05;
    return 1;
  }

  function lineWidth() {
    if (state.style === "comic") return 7;
    if (state.style === "pixel") return 4;
    if (state.style === "pastel") return 3;
    return 5;
  }

  function drawCharacter(w, h) {
    const cx = w / 2;
    const baseY = h * 0.62;
    const hs = headScale();
    const lw = lineWidth();
    const skin = state.skin;
    const accent = state.accent;
    const hairColor =
      state.style === "pastel"
        ? accent
        : state.hair === "spiky"
          ? "#2d2438"
          : state.hair === "bun"
            ? "#5a3d2b"
            : "#2b1d18";

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = state.style === "pastel" ? "rgba(40,30,60,0.35)" : "#1a1428";
    ctx.lineWidth = lw;

    // body / outfit
    ctx.fillStyle = accent;
    if (state.outfit === "dress") {
      ctx.beginPath();
      ctx.moveTo(cx - 70, baseY - 20);
      ctx.quadraticCurveTo(cx - 120, baseY + 160, cx - 90, baseY + 210);
      ctx.lineTo(cx + 90, baseY + 210);
      ctx.quadraticCurveTo(cx + 120, baseY + 160, cx + 70, baseY - 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (state.outfit === "armor") {
      ctx.fillStyle = "#d9dee8";
      roundedRect(cx - 78, baseY - 10, 156, 180, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      roundedRect(cx - 40, baseY + 20, 80, 70, 14);
      ctx.fill();
    } else if (state.outfit === "kimono") {
      ctx.fillStyle = accent;
      roundedRect(cx - 85, baseY - 15, 170, 200, 18);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#1a1428";
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 10);
      ctx.lineTo(cx, baseY + 180);
      ctx.stroke();
    } else if (state.outfit === "jacket") {
      ctx.fillStyle = "#2c334d";
      roundedRect(cx - 82, baseY - 8, 164, 190, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      roundedRect(cx - 50, baseY + 10, 100, 90, 16);
      ctx.fill();
    } else {
      // hoodie
      roundedRect(cx - 80, baseY - 8, 160, 185, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colorMix(accent, "#ffffff", 0.18);
      roundedRect(cx - 48, baseY + 18, 96, 70, 18);
      ctx.fill();
    }

    const hr = 92 * hs;
    const headY = baseY - 110 * hs;
    ctx.strokeStyle = state.style === "pastel" ? "rgba(40,30,60,0.35)" : "#1a1428";
    ctx.lineWidth = lw;

    // hair back (behind head)
    ctx.fillStyle = hairColor;
    if (state.hair === "long") {
      ctx.beginPath();
      ctx.moveTo(cx - hr * 0.95, headY);
      ctx.quadraticCurveTo(cx - hr * 1.25, baseY + 30, cx - hr * 0.8, baseY + 95);
      ctx.lineTo(cx + hr * 0.8, baseY + 95);
      ctx.quadraticCurveTo(cx + hr * 1.25, baseY + 30, cx + hr * 0.95, headY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (state.hair === "bob") {
      ctx.beginPath();
      ctx.moveTo(cx - hr * 1.0, headY - 10);
      ctx.quadraticCurveTo(cx - hr * 1.15, baseY - 20, cx - hr * 0.75, baseY - 15);
      ctx.lineTo(cx + hr * 0.75, baseY - 15);
      ctx.quadraticCurveTo(cx + hr * 1.15, baseY - 20, cx + hr * 1.0, headY - 10);
      ctx.closePath();
      ctx.fill();
    }

    // neck
    ctx.fillStyle = skin;
    ctx.fillRect(cx - 18, baseY - 40, 36, 42);

    // head
    ctx.fillStyle = skin;
    ctx.beginPath();
    if (state.face === "oval") {
      ctx.ellipse(cx, headY, hr * 0.88, hr * 1.05, 0, 0, Math.PI * 2);
    } else if (state.face === "heart") {
      ctx.moveTo(cx, baseY - 40 * hs);
      ctx.quadraticCurveTo(cx - hr, baseY - 40 * hs, cx - hr, headY);
      ctx.quadraticCurveTo(cx - hr, baseY - 180 * hs, cx, baseY - 165 * hs);
      ctx.quadraticCurveTo(cx + hr, baseY - 180 * hs, cx + hr, headY);
      ctx.quadraticCurveTo(cx + hr, baseY - 40 * hs, cx, baseY - 40 * hs);
    } else if (state.face === "square") {
      roundedRect(cx - hr * 0.9, baseY - 185 * hs, hr * 1.8, hr * 1.55, 28);
    } else {
      ctx.arc(cx, headY, hr, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // ears
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(cx - hr * 0.95, headY + 5, 14, 22, 0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + hr * 0.95, headY + 5, 14, 22, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // hair top / fringe
    ctx.fillStyle = hairColor;
    if (state.hair === "short") {
      ctx.beginPath();
      ctx.ellipse(cx, headY - 35 * hs, hr * 0.95, hr * 0.55, 0, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    } else if (state.hair === "bob" || state.hair === "long") {
      ctx.beginPath();
      ctx.ellipse(cx, headY - 40 * hs, hr * 1.02, hr * 0.62, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - hr * 0.9, headY - 20);
      ctx.quadraticCurveTo(cx - hr * 0.7, headY + 25, cx - hr * 0.55, headY + 35);
      ctx.quadraticCurveTo(cx - hr * 0.85, headY + 10, cx - hr * 0.9, headY - 20);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + hr * 0.9, headY - 20);
      ctx.quadraticCurveTo(cx + hr * 0.7, headY + 25, cx + hr * 0.55, headY + 35);
      ctx.quadraticCurveTo(cx + hr * 0.85, headY + 10, cx + hr * 0.9, headY - 20);
      ctx.fill();
    } else if (state.hair === "spiky") {
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        const r1 = hr * 0.85;
        const r2 = hr * (1.12 + (i % 2) * 0.22);
        const x1 = cx + Math.cos(a) * r1;
        const y1 = headY + Math.sin(a) * r1 * 0.55;
        const x2 = cx + Math.cos(a) * r2;
        const y2 = headY + Math.sin(a) * r2 * 0.75;
        if (i === 0) ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (state.hair === "bun") {
      ctx.beginPath();
      ctx.arc(cx, headY - 78 * hs, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, headY - 38 * hs, hr * 0.95, hr * 0.48, 0, Math.PI, 0);
      ctx.fill();
    } else {
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx + i * 26, headY - 42 * hs + Math.abs(i) * 5, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // eyes
    drawEyes(cx, baseY - 115 * hs, hs, accent);

    // mouth / mood
    ctx.strokeStyle = "#1a1428";
    ctx.lineWidth = Math.max(3, lw - 1);
    ctx.beginPath();
    const my = baseY - 70 * hs;
    if (state.mood === "happy") {
      ctx.arc(cx, my - 6, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (state.mood === "shy") {
      ctx.moveTo(cx - 12, my);
      ctx.quadraticCurveTo(cx, my + 10, cx + 12, my);
      // blush
      ctx.fillStyle = "rgba(255,120,140,0.35)";
      ctx.beginPath();
      ctx.ellipse(cx - 48, my - 8, 16, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 48, my - 8, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 12, my);
      ctx.quadraticCurveTo(cx, my + 10, cx + 12, my);
    } else if (state.mood === "fierce") {
      ctx.moveTo(cx - 14, my + 4);
      ctx.lineTo(cx + 14, my + 4);
    } else if (state.mood === "sleepy") {
      ctx.moveTo(cx - 10, my);
      ctx.quadraticCurveTo(cx, my + 4, cx + 10, my);
    } else {
      // wink smile
      ctx.arc(cx, my - 4, 14, 0.2 * Math.PI, 0.8 * Math.PI);
    }
    ctx.stroke();

    // name plate
    ctx.fillStyle = "rgba(10,12,24,0.45)";
    roundedRect(24, h - 78, w - 48, 52, 16);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${state.style === "pixel" ? 22 : 26}px system-ui,sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(state.name || "Cartoon", w / 2, h - 45);
  }

  function drawEyes(cx, cy, hs, accent) {
    const eyeY = cy;
    const spread = state.eyes === "narrow" ? 34 : 40;
    const rx = state.eyes === "narrow" ? 16 : state.eyes === "big" ? 24 : 20;
    const ry = state.eyes === "narrow" ? 10 : state.eyes === "big" ? 28 : 18;

    const drawOne = (x, open) => {
      if (!open) {
        ctx.strokeStyle = "#1a1428";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - rx, eyeY);
        ctx.quadraticCurveTo(x, eyeY + 8, x + rx, eyeY);
        ctx.stroke();
        return;
      }
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.ellipse(x, eyeY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1a1428";
      ctx.lineWidth = 3;
      ctx.stroke();

      const pupil = state.eyes === "cool" ? "#1b2438" : accent;
      ctx.fillStyle = pupil;
      ctx.beginPath();
      ctx.ellipse(x, eyeY + 2, rx * 0.45, ry * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      if (state.eyes === "spark" || state.style === "anime" || state.style === "chibi") {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x - 5, eyeY - 6, 4, 0, Math.PI * 2);
        ctx.arc(x + 6, eyeY + 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const leftOpen = state.mood !== "wink";
    drawOne(cx - spread * hs, true);
    drawOne(cx + spread * hs, leftOpen ? true : false);

    // brows for fierce
    if (state.mood === "fierce") {
      ctx.strokeStyle = "#1a1428";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - spread - 18, eyeY - ry - 10);
      ctx.lineTo(cx - spread + 16, eyeY - ry - 2);
      ctx.moveTo(cx + spread + 18, eyeY - ry - 10);
      ctx.lineTo(cx + spread - 16, eyeY - ry - 2);
      ctx.stroke();
    }
  }

  function roundedRect(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function colorMix(a, b, t) {
    // simple lighten helper using canvas
    return a;
  }

  function applyStyleFilter() {
    if (state.style === "pixel") {
      // soft pixel feel via slight posterization already from shapes
    }
    if (state.style === "pastel") {
      ctx.globalAlpha = 0.97;
    }
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    fillBackground(w, h);
    applyStyleFilter();
    drawCharacter(w, h);
    ctx.globalAlpha = 1;

    // style badge
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    roundedRect(20, 20, 160, 36, 12);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "600 16px system-ui,sans-serif";
    ctx.textAlign = "left";
    const styleLabel = STYLES.find((s) => s.id === state.style)?.label || state.style;
    ctx.fillText(styleLabel + " style", 36, 44);
  }

  function updatePrompt() {
    const styleLabel = STYLES.find((s) => s.id === state.style)?.label || state.style;
    const prompt = [
      `Cute ${styleLabel.toLowerCase()} cartoon character portrait of "${state.name}".`,
      `Face shape: ${state.face}. Hair: ${state.hair}. Eyes: ${state.eyes}.`,
      `Outfit: ${state.outfit}. Mood: ${state.mood}.`,
      `Skin tone hex ${state.skin}, accent color ${state.accent}.`,
      `Background: ${state.bg} scene.`,
      `High quality character design, clean shapes, mobile wallpaper friendly, centered composition, no text watermark.`,
    ].join(" ");
    $("#ai-prompt").value = prompt;
  }

  function randomize() {
    state.face = pick(OPTIONS.face).id;
    state.hair = pick(OPTIONS.hair).id;
    state.eyes = pick(OPTIONS.eyes).id;
    state.outfit = pick(OPTIONS.outfit).id;
    state.mood = pick(OPTIONS.mood).id;
    state.bg = pick(OPTIONS.bg).id;
    state.skin = pick(OPTIONS.skin);
    state.accent = pick(OPTIONS.accent);
    state.style = pick(STYLES).id;
    const names = ["Luna", "Ava", "Kai", "Mira", "Zen", "Noor", "Ryo", "Aya", "Leo", "Sana"];
    state.name = pick(names);
    $("#char-name").value = state.name;
    refreshChips();
    render();
    updatePrompt();
    toast("Naya random cartoon ready");
  }

  function refreshChips() {
    buildChips("opt-face", OPTIONS.face, "face");
    buildChips("opt-hair", OPTIONS.hair, "hair");
    buildChips("opt-eyes", OPTIONS.eyes, "eyes");
    buildChips("opt-outfit", OPTIONS.outfit, "outfit");
    buildChips("opt-mood", OPTIONS.mood, "mood");
    buildChips("opt-bg", OPTIONS.bg, "bg");
    buildChips("opt-skin", OPTIONS.skin, "skin", true);
    buildChips("opt-accent", OPTIONS.accent, "accent", true);
    buildStyles();
  }

  function downloadPng() {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${(state.name || "cartoon").replace(/\s+/g, "-").toLowerCase()}-cartoon.png`;
    a.click();
    toast("PNG download ho gaya");
  }

  function loadGallery() {
    try {
      return JSON.parse(localStorage.getItem("acs-gallery") || "[]");
    } catch {
      return [];
    }
  }

  function saveGallery(items) {
    localStorage.setItem("acs-gallery", JSON.stringify(items.slice(0, 24)));
  }

  function saveCurrent() {
    const items = loadGallery();
    items.unshift({
      id: Date.now().toString(36),
      name: state.name || "Cartoon",
      style: state.style,
      data: canvas.toDataURL("image/jpeg", 0.85),
      at: new Date().toISOString(),
    });
    saveGallery(items);
    renderGallery();
    toast("Gallery me save ho gaya");
  }

  function renderGallery() {
    const items = loadGallery();
    const root = $("#gallery");
    const empty = $("#gallery-empty");
    root.innerHTML = "";
    empty.hidden = items.length > 0;
    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "gallery-item";
      card.innerHTML = `
        <img src="${item.data}" alt="${item.name}" />
        <button type="button" class="del" aria-label="Delete">×</button>
        <div class="meta">${item.name} · ${item.style}</div>
      `;
      card.querySelector(".del").addEventListener("click", () => {
        saveGallery(items.filter((x) => x.id !== item.id));
        renderGallery();
        toast("Delete ho gaya");
      });
      root.appendChild(card);
    });
  }

  // Tabs
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.hidden = p.id !== `panel-${tab.dataset.tab}`;
        p.classList.toggle("active", !p.hidden);
      });
      if (tab.dataset.tab === "gallery") renderGallery();
      if (tab.dataset.tab === "prompt") updatePrompt();
    });
  });

  $("#char-name").addEventListener("input", (e) => {
    state.name = e.target.value.slice(0, 24);
    render();
    updatePrompt();
  });

  $("#btn-random").addEventListener("click", randomize);
  $("#btn-download").addEventListener("click", downloadPng);
  $("#btn-save").addEventListener("click", saveCurrent);
  $("#btn-copy").addEventListener("click", async () => {
    updatePrompt();
    try {
      await navigator.clipboard.writeText($("#ai-prompt").value);
      toast("Prompt copy ho gaya");
    } catch {
      $("#ai-prompt").select();
      toast("Prompt select kar ke copy kar lo");
    }
  });
  $("#btn-regen-prompt").addEventListener("click", () => {
    updatePrompt();
    toast("Prompt refresh");
  });

  // PWA install
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    $("#btn-install").classList.remove("hide");
  });
  $("#btn-install").addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $("#btn-install").classList.add("hide");
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  refreshChips();
  render();
  updatePrompt();
  renderGallery();
})();
