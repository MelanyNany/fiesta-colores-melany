import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, onSnapshot, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
    apiKey: "AIzaSyBDBOcMPWfpJ80POo2Di1u1y8QCim1rZW0",
    authDomain: "proyectos-f9fa7.firebaseapp.com",
    projectId: "proyectos-f9fa7",
    storageBucket: "proyectos-f9fa7.firebasestorage.app",
    messagingSenderId: "155668142868",
    appId: "1:155668142868:web:ebc873c9be57ac0e700001"
});
const db = getFirestore(app);
const giros = collection(db, "giros");
// El prefijo evita ids inválidos como "." o ".."
const idDe = name => "g_" + encodeURIComponent(name.toLowerCase());

window.nube = {
    escuchar(onData, onError) {
        return onSnapshot(giros, snap => {
            const lista = snap.docs.map(d => {
                const x = d.data();
                return { name: x.name, color: x.color, spins: x.spins, at: x.at?.toDate?.() || null };
            });
            lista.sort((a, b) => (a.at || 0) - (b.at || 0));
            onData(lista);
        }, onError);
    },
    guardar(name, color) {
        const ref = doc(giros, idDe(name));
        return runTransaction(db, async tx => {
            const snap = await tx.get(ref);
            if (!snap.exists()) {
                tx.set(ref, { name, color, spins: 1, at: serverTimestamp() });
                return;
            }
            const x = snap.data();
            if (x.spins >= 2) throw new Error("sin-giros");
            tx.set(ref, { name: x.name, color, spins: 2, at: serverTimestamp() });
        });
    }
};
window.dispatchEvent(new Event("nube-lista"));
