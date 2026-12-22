/* =========================================================
   Datos
   ========================================================= */
const WHATSAPP = "527223374426";
const PIN = "2901";
const EVENT = new Date("2027-01-23T15:00:00-06:00");
const ADDRESS = "Av. San Isidro 121, Santa María Atarasquillo, Lerma, Estado de México";

const colors = [
    ["Rojo", "#ef4444", "Fresas, sandía, gomitas o papas con chile."],
    ["Naranja", "#f97316", "Mandarinas, zanahorias, Cheetos o dulces naranjas."],
    ["Amarillo", "#facc15", "Piña, plátano, palomitas o papitas."],
    ["Verde", "#22a447", "Pepino, uvas verdes, guacamole o kiwi."],
    ["Azul", "#2588df", "Moras azules, dulces o bebidas azules."],
    ["Morado", "#8b5cf6", "Uvas, ciruelas o gelatina morada."],
    ["Rosa", "#ec4899", "Fresas con crema, donas o malvaviscos."],
    ["Turquesa", "#20b8b0", "Dulces o bebidas turquesa."],
    ["Blanco", "#f5f5f4", "Palomitas, bombones, coco o merengues."],
    ["Negro", "#242424", "Brownies, Oreos o galletas de chocolate."],
    ["Dorado", "#c99a18", "Chocolates dorados o botanas doradas."],
    ["Plateado", "#aeb6c2", "Chocolates o dulces en envoltura plateada."],
    ["Café", "#8b5a36", "Brownies, galletas o pan de chocolate."],
    ["Fucsia", "#d81b75", "Gomitas, pitaya o dulces fucsia."],
    ["Lila", "#b99ae8", "Dulces, cupcakes o postres lilas."],
    ["Coral", "#ff796c", "Fruta, salmón o bebidas coral."],
    ["Azul marino", "#1e3a8a", "Arándanos, uvas o dulces azul oscuro."],
    ["Vino", "#7f1d3f", "Cerezas, frambuesas o bebidas de jamaica."],
    ["Verde limón", "#a3e635", "Limones, uvas verdes o gomitas verdes."],
    ["Gris", "#6b7280", "Galletas, dulces o botanas en empaque gris."],
    ["Beige", "#e8d5b0", "Pan, galletas de vainilla o cacahuates."],
    ["Arcoíris", "url(#rainbow)", "¡Algo con muchos colores! Skittles, fruta picada, confeti…"]
];
const RAINBOW_CSS = "conic-gradient(#ef4444,#f97316,#facc15,#22a447,#2588df,#8b5cf6,#ec4899,#ef4444)";
const cssColor = c => c[1].startsWith("url") ? RAINBOW_CSS : c[1];
const solid = c => c[1].startsWith("url") ? "#ff2d8a" : c[1];
const palette = ["#ff2d8a", "#ff8a1f", "#ffd21f", "#6cc829", "#12b5c9", "#2f7ff0", "#9b3ce0"];

const $ = id => document.getElementById(id);
let data = [];

function alConectar(fn) {
    if (window.nube) fn();
    else addEventListener("nube-lista", fn, { once: true });
}

// Fotos de la sección "Inspiración": ["img/archivo.jpg", "texto opcional debajo de la foto"]
const INSPIRACION = [
    ["img/images.jpeg", "Outfit y tributo del mismo color"],
    ["img/images-2.jpeg", "¡Así se ve cuando todos llegan de su color!"],
    ["img/images-3.jpeg", "La mesa llena de tributos de colores"],
    ["img/images-4.jpeg", "Botanas, dulces y bebidas de cada color"],
];

const MAX_PER_COLOR = 4;
const uses = name => data.filter(x => x.color === name).length;
const isFull = name => uses(name) >= MAX_PER_COLOR;

function download(text, name, type) {
    const url = URL.createObjectURL(new Blob(["﻿" + text], { type: type + ";charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
