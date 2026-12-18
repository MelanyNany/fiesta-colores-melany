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
    data.forEach(x => {
        const c = colors.find(z => z[0] === x.color);
        const row = document.createElement("div");
        row.className = "guest";
        const dot = document.createElement("i");
        dot.style.background = c ? cssColor(c) : "#ccc";
        const name = document.createElement("span");
        name.textContent = x.name;
        const color = document.createElement("small");
        color.textContent = x.color;
        row.append(dot, name, color);
        list.append(row);
    });
}

$("csv").onclick = () => {
    const csv = "Nombre,Color,Giros,Fecha\n" + data.map(x => '"' + x.name.replaceAll('"', '""') + '","' + x.color + '",' + (x.spins || 1) + ',"' + (x.at ? x.at.toLocaleString("es-MX") : "") + '"').join("\n");
    download(csv, "invitados-melany-colores.csv", "text/csv");
};
alConectar(() => window.nube.escuchar(lista => {
    data = lista;
    if (!$("private").hidden) { renderChips(); renderList() }
}, () => { $("count").textContent = "⚠️ No se pudo conectar con Firebase." }));

$("pin").focus();
