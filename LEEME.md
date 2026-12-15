# Aula Digital: guardar registros con Firebase (gratis)

GitHub Pages solo muestra páginas; no puede guardar datos. Por eso el registro
se guarda en Firebase (de Google), y el sitio sigue alojado en GitHub.

## Paso 1. Crear el proyecto
1. Entra a https://console.firebase.google.com con tu cuenta de Google → "Crear proyecto".
2. En el menú **Compilación → Authentication** → "Comenzar" → activa **Correo electrónico/contraseña**.
3. En **Compilación → Firestore Database** → "Crear base de datos" (modo producción, elige una región).

## Paso 2. Conectar el sitio
1. En Firebase: ⚙️ Configuración del proyecto → "Tus apps" → icono `</>` (Web) → registra la app.
2. Copia los valores de `firebaseConfig` y pégalos en el archivo `firebase-config.js`.

## Paso 3. Reglas de seguridad (importante)
En Firestore → pestaña **Reglas** → pega el contenido de `firestore.rules` → Publicar.
Así cada persona solo puede leer y escribir su propio registro.

## Paso 4. Subir a GitHub
1. Sube TODA la carpeta a un repositorio y activa Settings → Pages.
2. En Firebase → Authentication → Configuración → **Dominios autorizados** → agrega
   `TUUSUARIO.github.io`. Sin esto, el registro no funciona en la web publicada.

## Dónde ver los registros
Firebase → Firestore Database → colección `usuarios` (nombre, correo, grado, fecha).
Las contraseñas las guarda Authentication, cifradas; nadie (ni tú) puede verlas.
