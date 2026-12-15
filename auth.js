import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ERRORES = {
  "auth/email-already-in-use": "Ese correo ya tiene una cuenta. Prueba a iniciar sesión.",
  "auth/invalid-email": "El correo no es válido.",
  "auth/weak-password": "La contraseña es muy débil. Usa al menos 8 caracteres.",
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/user-not-found": "Correo o contraseña incorrectos.",
  "auth/wrong-password": "Correo o contraseña incorrectos.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos.",
  "auth/network-request-failed": "No hay conexión a internet.",
  "permission-denied": "No se pudieron guardar los datos (revisa las reglas de Firestore)."
};
const texto = e => ERRORES[e.code] || "Algo salió mal. Inténtalo otra vez.";

function aviso(form, mensaje, ok = false) {
  let p = form.querySelector(".msg");
  if (!p) { p = document.createElement("p"); p.className = "msg"; p.setAttribute("role", "status"); form.appendChild(p); }
  p.textContent = mensaje;
  p.classList.toggle("ok", ok);
}

async function enviar(form, accion) {
  const boton = form.querySelector("button[type=submit]");
  boton.disabled = true;
  try { await accion(); } catch (e) { console.error(e); aviso(form, texto(e)); }
  boton.disabled = false;
}

// Registro
document.getElementById("registro")?.addEventListener("submit", ev => {
  ev.preventDefault();
  const f = ev.target;
  enviar(f, async () => {
    const nombre = f.nombre.value.trim();
    if (f.clave.value !== f.clave2.value) return aviso(f, "Las contraseñas no coinciden.");
    const cred = await createUserWithEmailAndPassword(auth, f.correo.value.trim(), f.clave.value);
    await updateProfile(cred.user, { displayName: nombre });
    // La contraseña NO se guarda aquí: Firebase Authentication la guarda cifrada por su cuenta.
    await setDoc(doc(db, "usuarios", cred.user.uid), {
      nombre,
      correo: cred.user.email,
      grado: f.grado.value,
      xp: 0,
      creado: serverTimestamp()
    });
    aviso(f, "¡Cuenta creada! Entrando…", true);
    location.href = "panel.html";
  });
});

// Iniciar sesión
document.getElementById("login-f")?.addEventListener("submit", ev => {
  ev.preventDefault();
  const f = ev.target;
  enviar(f, async () => {
    await signInWithEmailAndPassword(auth, f.correo.value.trim(), f.clave.value);
    location.href = "panel.html";
  });
});

// Recuperar contraseña
document.getElementById("recuperar")?.addEventListener("submit", ev => {
  ev.preventDefault();
  const f = ev.target;
  enviar(f, async () => {
    await sendPasswordResetEmail(auth, f.correo.value.trim());
    aviso(f, "Si el correo existe, te enviamos un enlace para cambiar la contraseña.", true);
  });
});

// Salir
document.querySelectorAll("[data-salir]").forEach(a => a.addEventListener("click", async ev => {
  ev.preventDefault();
  await signOut(auth);
  location.href = "acceso.html";
}));

// Páginas que requieren sesión + datos del usuario
onAuthStateChanged(auth, async user => {
  const protegida = document.body.hasAttribute("data-protegida");
  if (!user) { if (protegida) location.replace("acceso.html"); return; }
  if (!protegida) return;
  let datos = {};
  try { const s = await getDoc(doc(db, "usuarios", user.uid)); if (s.exists()) datos = s.data(); } catch (e) { console.error(e); }
  const nombre = datos.nombre || user.displayName || "estudiante";
  document.querySelectorAll("[data-nombre]").forEach(el => el.textContent = nombre.split(" ")[0]);
  document.querySelectorAll("[data-nombre-completo]").forEach(el => el.textContent = nombre);
  document.querySelectorAll("[data-grado]").forEach(el => el.textContent = datos.grado ? datos.grado + " grado" : "");
});
