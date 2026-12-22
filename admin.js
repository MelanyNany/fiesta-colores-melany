function renderChips() {
    $("chips").innerHTML = "";
    colors.forEach(c => {
        const el = document.createElement("span");
        el.className = "chip" + (isFull(c[0]) ? " taken" : "");
        el.innerHTML = `<i style="--c:${cssColor(c)}"></i>`;
        el.append(`${c[0]} (${MAX_PER_COLOR - uses(c[0])})`);
        $("chips").appendChild(el);
    });
}

/* =========================================================
   Panel privado
   ========================================================= */
$("login").addEventListener("submit", e => {
    e.preventDefault();
    if ($("pin").value === PIN) {
        $("login").hidden = true; $("private").hidden = false; renderChips(); renderList();
    } else {
        $("pin-msg").textContent = "Clave incorrecta 🙈";
        $("pin").select();
    }
});

function renderList() {
    const list = $("list");
    list.innerHTML = "";
    $("count").textContent = `${data.length} de ${colors.length * MAX_PER_COLOR} lugares asignados`;
    if (!data.length) { list.textContent = "Todavía no hay sorteos."; return }
    const cell = (tag, text) => { const el = document.createElement(tag); el.textContent = text; return el };
    const table = document.createElement("table");
    table.className = "guests";
    const head = document.createElement("tr");
    head.append(cell("th", "Nombre"), cell("th", "Color"), cell("th", "Intento"));
    if (user) head.append(cell("th", ""));
    table.append(head);
    data.forEach(x => {
        const c = colors.find(z => z[0] === x.color);
        const row = document.createElement("tr");
        const color = cell("td", x.color);
        const dot = document.createElement("i");
        dot.style.background = c ? cssColor(c) : "#ccc";
        color.prepend(dot);
        row.append(cell("td", x.name), color, cell("td", x.spins === 2 ? "2º" : "1º"));
        if (user) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "del";
            del.textContent = "×";
            del.title = del.ariaLabel = "Borrar a " + x.name;
            del.onclick = () => borrarUno(x);
            const td = document.createElement("td");
            td.append(del);
            row.append(td);
        }
        table.append(row);
    });
    list.append(table);
}

$("csv").onclick = () => {
    const csv = "Nombre,Color,Intento,Fecha\n" + data.map(x => '"' + x.name.replaceAll('"', '""') + '","' + x.color + '",' + (x.spins || 1) + ',"' + (x.at ? x.at.toLocaleString("es-MX") : "") + '"').join("\n");
    download(csv, "invitados-melany-colores.csv", "text/csv");
};
let user = null;
const adminMsg = t => { $("admin-msg").textContent = t };
const fallo = err => adminMsg(err?.code === "permission-denied"
    ? "⛔ Esta cuenta de Google no tiene permiso para borrar."
    : "⚠️ No se pudo borrar. Revisa tu internet e intenta de nuevo.");

function borrarUno(x) {
    if (!confirm(`¿Borrar a ${x.name} (${x.color})?`)) return;
    window.nube.borrar(x.id).then(() => adminMsg(`Se borró a ${x.name}.`), fallo);
}

$("clear-all").onclick = () => {
    if (!data.length) return;
    if (!confirm(`¿Seguro que quieres borrar los ${data.length} giros? No se puede deshacer.`)) return;
    window.nube.borrarTodos().then(() => adminMsg("Se borraron todos los giros."), fallo);
};
$("google").onclick = () => window.nube.entrar().catch(err => {
    if (err?.code !== "auth/popup-closed-by-user") adminMsg("⚠️ No se pudo iniciar sesión: " + (err?.code || err));
});
$("logout").onclick = () => window.nube.salir();

alConectar(() => window.nube.usuario(u => {
    user = u;
    $("google").hidden = !!u;
    $("logout").hidden = $("clear-all").hidden = !u;
    $("who").textContent = u ? u.email : "";
    adminMsg("");
    renderList();
}));

alConectar(() => window.nube.escuchar(lista => {
    data = lista;
    if (!$("private").hidden) { renderChips(); renderList() }
}, () => { $("count").textContent = "⚠️ No se pudo conectar con Firebase." }));

$("pin").focus();
