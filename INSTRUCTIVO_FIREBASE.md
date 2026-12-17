# EF AWARDS — Instructivo

Votación de fin de año: cada persona escribe su nombre y vota por un empleado en cada categoría.

## 1. Instalar y correr
```
npm install
npm run dev
```
- Votación: `http://localhost:5173/`
- Resultados: `http://localhost:5173/admin` (o toca la esquina superior izquierda de la votación). PIN: el de `ADMIN_PIN` en `src/firebase.js`.

## 2. Firebase (proyecto `posadaef-9ac19`)
La configuración ya está en `src/firebase.js`. No se usa Authentication.

1. **Firestore Database** debe estar creada.
2. Firestore → **Reglas** → pega `firestore.rules` → **Publicar**.
   Estas reglas permiten crear votos y leerlos, pero no editarlos ni borrarlos desde la página.
   (Las reglas abiertas `allow read, write: if true` también funcionan, pero permiten sobrescribir votos.)

## 3. Personalizar
Todo está en `src/questionnaire.js`:
- `TITLE`: nombre principal.
- `EMPLEADOS`: candidatos.
- `CATEGORIAS`: categorías a votar.
El PIN de admin está en `src/firebase.js` (`ADMIN_PIN`).

## 4. Antes del evento
- Borra los votos de prueba en la consola de Firestore: `questionnaires/principal/responses`.
- Si probaste desde tu celular, ese navegador quedó marcado como "ya votó": abre en incógnito o borra datos del sitio.

## 5. Cómo se evita el voto doble
- **Por nombre**: "María Pérez" y "maria  perez" cuentan igual. Se avisa al pulsar Comenzar y se revisa de nuevo al enviar.
- **Por navegador**: tras votar, ese navegador muestra "¡Ya votaste!".
- Límite: alguien podría votar dos veces usando otro nombre y otro dispositivo o modo incógnito.

## 6. Panel de resultados
- Se actualiza en vivo al llegar votos.
- Tabla de ganadores por categoría (marca empates).
- Conteo por categoría con barras y quién votó por quién.
- Exportar CSV (abre en Excel): conteo, todos los votos, o una categoría.

## 7. Publicar en Vercel
Sube a GitHub → importa en vercel.com → Deploy. No requiere variables de entorno. `vercel.json` ya hace que `/admin` funcione.
