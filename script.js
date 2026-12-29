const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   Confeti
   ========================================================= */
const cv = $("confetti"), ctx = cv.getContext("2d");
let parts = [], raf = null;
function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio }
addEventListener("resize", resize); resize();

function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 120, cols = palette, spread = 1) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = (3 + Math.random() * 9) * spread;
        parts.push({
            x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6 * spread,
            w: 6 + Math.random() * 8, h: 4 + Math.random() * 6,
            r: Math.random() * 6, vr: (Math.random() - .5) * .4,
            c: cols[i % cols.length], life: 120 + Math.random() * 60,
            round: Math.random() < .3
        });
    }
    if (!raf) loop();
}
function loop() {
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life-- > 0 && p.y < innerHeight + 40);
    for (const p of parts) {
        p.vy += .25; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.globalAlpha = Math.min(1, p.life / 40); ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill() }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.cos(p.r * 2));
        ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(loop) : (ctx.clearRect(0, 0, innerWidth, innerHeight), null);
}

/* Salpicadura de pintura al tocar el fondo */
document.addEventListener("pointerdown", e => {
    if (reduced || e.target.closest("button,a,input,dialog,.gallery,.balloon,.colores,.step,.roulette,.big-heart")) return;
    const s = document.createElement("span");
    s.className = "splat";
    s.style.left = e.pageX + "px";
    s.style.top = e.pageY + "px";
    s.style.setProperty("--c", palette[Math.floor(Math.random() * palette.length)]);
    s.style.setProperty("--r", Math.random() * 360 + "deg");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1700);
});

/* =========================================================
   Hero: letras, globos, gotitas
   ========================================================= */
const word = "COLORES", wordCols = ["#ff2d8a", "#ff8a1f", "#ffc400", "#6cc829", "#12b5c9", "#9b3ce0", "#e81c8f"];
[...word].forEach((ch, i) => {
    const s = document.createElement("span");
    s.textContent = ch;
    s.style.setProperty("--c", wordCols[i]);
    s.style.setProperty("--i", i);
    s.addEventListener("click", e => {
        const r = s.getBoundingClientRect();
        confetti(r.left + r.width / 2, r.top + r.height / 2, 40, [wordCols[i]], .7);
    });
    $("colores").appendChild(s);
});

function balloonSVG(c) {
    return `<svg viewBox="0 0 100 220"><defs><radialGradient id="g${c.slice(1)}" cx=".35" cy=".3" r=".8">
<stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".95"/></radialGradient></defs>
<path d="M50 118c4 30-8 45 2 70s-6 30 0 30" fill="none" stroke="#1d1a24" stroke-width="2"/>
<ellipse cx="50" cy="58" rx="44" ry="54" fill="url(#g${c.slice(1)})"/>
<path d="M44 110h12l-6 10Z" fill="${c}"/>
<ellipse cx="34" cy="32" rx="9" ry="15" fill="#fff" opacity=".55" transform="rotate(-25 34 32)"/></svg>`;
}
const sets = {
    "balloons-left": [["#ff2d8a", 6, 0, 5.2], ["#ffd21f", -6, 26, 4.6], ["#12b5c9", 40, 34, 5.8]],
    "balloons-right": [["#9b3ce0", 26, 0, 5.4], ["#ff8a1f", 52, 22, 4.8], ["#6cc829", 18, 36, 6]]
};
for (const [id, list] of Object.entries(sets)) {
    list.forEach(([c, left, top, d]) => {
        const b = document.createElement("div");
        b.className = "balloon";
        b.style.left = left + "%";
        b.style.top = top + "%";
        b.style.setProperty("--d", d + "s");
        b.innerHTML = balloonSVG(c);
        b.addEventListener("click", () => {
            if (b.classList.contains("popped")) return;
            const r = b.getBoundingClientRect();
            confetti(r.left + r.width / 2, r.top + r.width / 2, 60, [c, "#fff", "#1d1a24"], .8);
            b.classList.add("popped");
            setTimeout(() => b.classList.remove("popped"), 3500);
        });
        $(id).appendChild(b);
    });
}

const drops = [[8, 22, "#12b5c9", -30], [16, 8, "#ffd21f", 40], [86, 30, "#ff2d8a", 20], [92, 46, "#6cc829", -50],
[10, 55, "#9b3ce0", 60], [88, 62, "#ff8a1f", -20], [22, 78, "#ff2d8a", 15], [78, 80, "#12b5c9", -35], [4, 40, "#ff8a1f", 80], [96, 14, "#9b3ce0", 10]];
drops.forEach(([x, y, c, r]) => {
    const d = document.createElement("span");
    d.className = "drop";
    d.style.cssText = `left:${x}%;top:${y}%;--c:${c};--r:${r}deg`;
    $("drops").appendChild(d);
});

/* =========================================================
   Cuenta regresiva
   ========================================================= */
function tick() {
    let ms = EVENT - Date.now();
    if (ms <= 0) {
        $("countdown").innerHTML = `<span class="brush" style="--c:var(--orange);font-family:var(--display);font-size:clamp(30px,6vw,48px);font-weight:800">${ms > -10 * 3600e3 ? "¡Es hoy! ¡A celebrar! 🎉" : "¡Gracias por venir! 💖"}</span>`;
        return;
    }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    $("cd-d").textContent = d;
    $("cd-h").textContent = String(h).padStart(2, "0");
    $("cd-m").textContent = String(m).padStart(2, "0");
    $("cd-s").textContent = String(s).padStart(2, "0");
    setTimeout(tick, 1000 - (Date.now() % 1000));
}
tick();

/* =========================================================
   Ruleta
   ========================================================= */
const N = colors.length, SEG = 360 / N, R = 140, C = 150;
const pt = (a, r) => [C + r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)];
const lum = hex => {
    const n = parseInt(hex.slice(1), 16);
    return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255;
};
function buildWheel() {
    let s = `<defs><linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="1">
${["#ef4444", "#f97316", "#facc15", "#22a447", "#2588df", "#8b5cf6"].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join("")}
</linearGradient></defs>
<circle cx="${C}" cy="${C}" r="${R + 8}" fill="#1d1a24"/>`;
    colors.forEach((c, i) => {
        const a0 = i * SEG, a1 = a0 + SEG, mid = a0 + SEG / 2;
        const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R);
        const taken = isFull(c[0]);
        const txt = c[1].startsWith("url") ? "#fff" : (lum(c[1]) > .62 ? "#1d1a24" : "#fff");
        s += `<g class="seg" data-i="${i}" opacity="${taken ? .35 : 1}">
  <path d="M${C} ${C}L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z" fill="${c[1]}" stroke="#fff" stroke-width="1.5"/>
  <text x="${C}" y="${C - R * .6}" fill="${txt}" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11.5"
    text-anchor="middle" dominant-baseline="middle"
    transform="rotate(${mid} ${C} ${C}) rotate(-90 ${C} ${C - R * .6})">${c[0]}</text></g>`;
    });
    for (let i = 0; i < N; i++) {
        const [x, y] = pt(i * SEG, R + 3.5);
        s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffd21f"/>`;
    }
    $("wheel").innerHTML = s;
}

const MAX_SPINS = 2;
const findGuest = name => data.find(x => x.name.toLowerCase() === name.toLowerCase());
const spinsLeft = name => { const g = findGuest(name); return g ? MAX_SPINS - (g.spins || 1) : MAX_SPINS };
let currentName = "";

function showResult(name, c, fresh, left = spinsLeft(name)) {
    const box = $("result");
    box.hidden = false;
    currentName = name;
    $("respin").hidden = left <= 0;
    if (matchMedia("(max-width: 860px)").matches)
        box.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    box.style.setProperty("--mine", solid(c));
    box.style.animation = "none"; box.offsetHeight; box.style.animation = "";
    $("swatch").style.background = cssColor(c);
    $("color-name").textContent = c[0];
    $("tip").textContent = "Ideas para tu tributo: " + c[2];
    const text = `¡Hola Melany! Soy ${name} y confirmo mi asistencia a tu Fiesta de Colores 🎉 Mi color es ${c[0].toUpperCase()} 🎨`;
    $("share").href = `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(text);
    if (fresh) {
        const r = $("wheel-box").getBoundingClientRect();
        const cols = c[1].startsWith("url") ? palette : [c[1], c[1], "#fff", solid(c)];
        confetti(r.left + r.width / 2, r.top + r.height / 3, 160, cols);
    }
}

let rotation = 0, busy = false, cargado = false;
function setMsg(t) { $("msg").textContent = t }

function spin(e) {
    e && e.preventDefault();
    if (busy) return;
    if (!$("rules").hidden) { setMsg("📋 Primero lee las instrucciones y toca \"De acuerdo\"."); return }
    const name = $("guest").value.trim().replace(/\s+/g, " ");
    if (!name) { setMsg("✏️ Primero escribe tu nombre."); $("guest").focus(); return }
    if (!cargado) { setMsg("⏳ Cargando la ruleta, intenta en un momento…"); return }

    const existing = findGuest(name);
    if (existing) {
        const c = colors.find(z => z[0] === existing.color);
        const left = spinsLeft(existing.name);
        setMsg(left > 0
            ? `📝 "${existing.name}" ya está registrado. Este es su color; si no le gusta, puede girar una vez más 👇`
            : `📝 "${existing.name}" ya está registrado y este es su color final 👇`);
        if (c) showResult(existing.name, c, false);
        $("guest").value = "";
        return;
    }
    runSpin(name, null);
}

function respin() {
    if (busy) return;
    const existing = findGuest(currentName);
    if (!existing || spinsLeft(existing.name) <= 0) return;
    runSpin(existing.name, existing);
}

function runSpin(name, existing) {
    const available = colors.filter(c => !isFull(c[0]) && c[0] !== existing?.color);
    if (!available.length) { setMsg("😮 Ya no hay otros colores disponibles."); return }

    busy = true; setMsg("Girando… 🤞");
    $("spin").disabled = $("hub").disabled = $("respin").disabled = true;
    $("result").hidden = true;
    $("wheel-box").classList.add("spinning");

    const chosen = available[Math.floor(Math.random() * available.length)];
    const idx = colors.indexOf(chosen);
    const target = -(idx * SEG + SEG / 2) + (Math.random() - .5) * SEG * .6;
    const cur = ((rotation % 360) + 360) % 360;
    let delta = ((target - cur) % 360 + 360) % 360;
    rotation += 360 * 6 + delta;
    $("wheel").style.transform = `rotate(${rotation}deg)`;

    const saved = window.nube.guardar(name, chosen[0]).then(() => null, err => err);
    const spun = new Promise(r => setTimeout(r, reduced ? 50 : 5100));

    Promise.all([saved, spun]).then(([err]) => {
        $("wheel-box").classList.remove("spinning");
        busy = false;
        $("spin").disabled = $("hub").disabled = $("respin").disabled = false;
        if (err) {
            setMsg(err.message === "sin-giros"
                ? "Ya usaste tus 2 giros 🙈"
                : "⚠️ No se pudo guardar tu color. Revisa tu internet e intenta de nuevo.");
            return;
        }
        const left = existing ? 0 : MAX_SPINS - 1;
        setMsg(left > 0 ? `¡Listo, ${name}! 🎉 Si no te gusta, puedes girar una vez más.` : `¡${name}, este es tu color final! 🎉`);
        showResult(name, chosen, true, left);
        $("guest").value = "";
    });
}
$("agree").onclick = () => {
    $("rules").hidden = true;
    $("spin-form").hidden = false;
    setMsg("");
    $("guest").focus();
};
$("spin-form").addEventListener("submit", spin);
$("hub").addEventListener("click", spin);
$("respin").addEventListener("click", respin);

buildWheel();

alConectar(() => window.nube.escuchar(lista => {
    data = lista;
    buildWheel();
    cargado = true;
}, () => setMsg("⚠️ No se pudo conectar con la ruleta. Revisa tu internet y recarga la página.")));

/* =========================================================
   Calendario y mapa
   ========================================================= */
const title = "Fiesta de Colores · Cumpleaños de Melany 🌈";
const details = "¡Ven vestido del color que te tocó y trae tu tributo de ese color! También trae tu bebida.";
$("gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(title) +
    "&dates=20270123T210000Z/20270124T030000Z" +
    "&details=" + encodeURIComponent(details) +
    "&location=" + encodeURIComponent(ADDRESS);
$("maps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ADDRESS);
$("ics").addEventListener("click", () => {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Melany29//ES", "BEGIN:VEVENT",
        "UID:melany29-fiesta-colores@invitacion", "DTSTAMP:20261215T000000Z",
        "DTSTART:20270123T210000Z", "DTEND:20270124T030000Z",
        "SUMMARY:" + title, "DESCRIPTION:" + details, "LOCATION:" + ADDRESS.replace(/,/g, "\\,"),
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    download(ics, "fiesta-de-colores-melany.ics", "text/calendar");
});

/* =========================================================
   Corazón final
   ========================================================= */
function heartBurst() {
    const r = $("big-heart").getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top, 140);
}
$("big-heart").addEventListener("click", heartBurst);
$("big-heart").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); heartBurst() } });

/* =========================================================
   Inspiración
   ========================================================= */
document.querySelectorAll(".ideas").forEach(a => {
    a.hidden = !INSPIRACION.length;
    a.addEventListener("click", e => {
        e.preventDefault();
        $("inspiracion").hidden = false;
        $("inspiracion").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
});
$("hide-ideas").onclick = () => {
    $("inspiracion").hidden = true;
    document.querySelector(".steps").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
};
if (INSPIRACION.length) {
    INSPIRACION.forEach(([src, caption = ""], i) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "shot";
        card.style.setProperty("--r", (i % 2 ? 2 : -2) + "deg");
        const img = new Image();
        img.src = src;
        img.alt = caption || "Idea de inspiración";
        img.loading = "lazy";
        img.onerror = () => card.remove();
        card.append(img);
        if (caption) {
            const cap = document.createElement("span");
            cap.textContent = caption;
            card.append(cap);
        }
        card.onclick = () => {
            $("photo-img").src = src;
            $("photo-img").alt = img.alt;
            $("photo-cap").textContent = caption;
            $("photo").showModal();
        };
        $("gallery").append(card);
    });
}
$("photo").addEventListener("click", () => $("photo").close());

/* =========================================================
   Animación al hacer scroll
   ========================================================= */
const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target) } });
}, { threshold: .15 });
document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (el.classList.contains("step") || el.classList.contains("detail") ? (i % 4) * 90 : 0) + "ms";
    io.observe(el);
});

/* Bienvenida */
addEventListener("load", () => setTimeout(() => confetti(innerWidth / 2, innerHeight * .25, 90), 500));
