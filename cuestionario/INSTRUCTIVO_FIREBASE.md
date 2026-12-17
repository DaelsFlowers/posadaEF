# Instructivo rápido (versión broma)

Tu config de Firebase ya está en `src/firebase.js` (proyecto `posadaef-9ac19`).

## 1. Instalar
```
npm install
npm run dev
```
(`firebase` ya viene en el package.json; equivale a `npm install firebase`.)

## 2. En la consola de Firebase
1. **Authentication → Sign-in method → Anónimo → Habilitar** (obligatorio).
2. **Firestore Database → Crear base de datos** (cualquier región).
3. Firestore → pestaña **Reglas** → pega el contenido de `firestore.rules` → **Publicar**.

## 3. Usar
- Participantes: `http://localhost:5173/`
- Admin: `http://localhost:5173/admin`, PIN `posada2026` (cámbialo en `src/firebase.js`). Pulsa **Crear cuestionario de ejemplo** la primera vez.

## 4. Vercel
Sube a GitHub → importa en vercel.com → Deploy (no requiere variables). Luego agrega tu dominio `.vercel.app` en Authentication → Settings → Dominios autorizados.

## Notas
- Las reglas son abiertas a propósito: cualquiera con la página puede leer/escribir.
- Mismo nombre = se sobrescribe su respuesta anterior.
- Las preguntas se editan en Firestore: `questionnaires/principal/questions` (`text`, `type` = `text`|`select`, `options`, `order`).
