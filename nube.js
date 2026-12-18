import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, onSnapshot, runTransaction, serverTimestamp, deleteDoc, getDocs, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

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
const auth = getAuth(app);
// El prefijo evita ids inválidos como "." o ".."
const idDe = name => "g_" + encodeURIComponent(name.toLowerCase());

window.nube = {
    escuchar(onData, onError) {
        return onSnapshot(giros, snap => {
            const lista = snap.docs.map(d => {
                const x = d.data();
                return { id: d.id, name: x.name, color: x.color, spins: x.spins, at: x.at?.toDate?.() || null };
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
    },
    usuario: cb => onAuthStateChanged(auth, cb),
    entrar: () => signInWithPopup(auth, new GoogleAuthProvider()),
    salir: () => signOut(auth),
    borrar: id => deleteDoc(doc(giros, id)),
    async borrarTodos() {
        const snap = await getDocs(giros);
        const batch = writeBatch(db);
        snap.forEach(d => batch.delete(d.ref));
        await batch.commit();
    }
};
window.dispatchEvent(new Event("nube-lista"));
