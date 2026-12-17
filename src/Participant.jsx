import { useEffect, useRef, useState } from "react";
import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { db, QID } from "./firebase";
import { TITLE, QUESTIONS } from "./questionnaire.js";
import { Confetti, TreeIcon } from "./Effects.jsx";

const DONE_KEY = "efawards_votado";

// Nombre limpio para mostrar/guardar: sin espacios repetidos
const cleanName = (n) => n.trim().replace(/\s+/g, " ");

// Un ID estable por nombre: "María  Pérez" y "maria perez" son la misma persona
const nameToId = (n) =>
  n.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const errorText = (e) =>
  e?.code === "unavailable" || !navigator.onLine
    ? "Sin conexión a internet. Revisa tu red e intenta de nuevo."
    : e?.code === "permission-denied"
    ? "La base de datos rechazó el envío. Avisa al organizador."
    : "No se pudo enviar, intenta de nuevo.";

const readDone = () => {
  try { return localStorage.getItem(DONE_KEY); } catch { return null; }
};

function Screen({ children }) {
  return <div className="wrap"><div className="card center">{children}</div></div>;
}

export default function Participant() {
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState(false);
  const [sending, setSending] = useState(false);
  const [previous] = useState(readDone); // este navegador ya votó antes
  const cards = useRef([]);

  // Cada cambio de pantalla empieza arriba
  useEffect(() => { window.scrollTo({ top: 0 }); }, [started, done]);

  const answeredCount = QUESTIONS.filter((q) => answers[q.id]).length;
  const allAnswered = answeredCount === QUESTIONS.length;
  const id = nameToId(name);

  const start = async (e) => {
    e.preventDefault();
    if (!id || checking) return;
    setError("");
    setDuplicate(false);
    setChecking(true);
    try {
      // Avisar antes de llenar todo si ese nombre ya votó
      const snap = await getDoc(doc(db, "questionnaires", QID, "responses", id));
      if (snap.exists()) {
        setDuplicate(true);
        setError("Ese nombre ya votó. Si eres otra persona, escribe también tu apellido.");
      } else {
        setName(cleanName(name));
        setStarted(true);
      }
    } catch (err) {
      setError(errorText(err));
    }
    setChecking(false);
  };

  const choose = (q, i, o) => {
    const first = !answers[q.id];
    setAnswers((a) => ({ ...a, [q.id]: o }));
    // En la primera elección, pasar a la siguiente categoría
    const next = cards.current[i + 1];
    if (first && next) setTimeout(() => next.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
  };

  const finish = async () => {
    if (!allAnswered || sending) return;
    setError("");
    setDuplicate(false);
    setSending(true);
    try {
      const ref = doc(db, "questionnaires", QID, "responses", id);
      await runTransaction(db, async (tx) => {
        if ((await tx.get(ref)).exists()) throw new Error("DUPLICADO");
        tx.set(ref, { participantName: cleanName(name), answers, submittedAt: serverTimestamp() });
      });
      try { localStorage.setItem(DONE_KEY, cleanName(name)); } catch { /* modo privado */ }
      setDone(true);
    } catch (e) {
      if (e.message === "DUPLICADO") {
        setDuplicate(true);
        setError("Ese nombre ya votó. Si eres otra persona, cambia el nombre agregando tu apellido.");
      } else setError(errorText(e));
    }
    setSending(false);
  };

  if (done)
    return (
      <div className="wrap"><Confetti />
        <div className="card center">
          <TreeIcon />
          <h1>¡Gracias, {name}!</h1>
          <p>Tus votos fueron registrados.<br />¡Felices fiestas! 🎉</p>
        </div>
      </div>
    );

  if (previous)
    return (
      <Screen>
        <TreeIcon />
        <h1>¡Ya votaste!</h1>
        <p>Gracias, <b>{previous}</b>. Solo se permite un voto por persona.</p>
      </Screen>
    );

  if (!started)
    return (
      <Screen>
        <TreeIcon />
        <h1>{TITLE}</h1>
        <p className="sub">Vota por un compañero en cada categoría</p>
        <form onSubmit={start}>
          <label className="field">Tu nombre
            <input type="text" value={name} maxLength={60} placeholder="Nombre y apellido" autoComplete="off"
              enterKeyHint="go" onChange={(e) => { setName(e.target.value); setError(""); }} />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary-block" disabled={!id || checking}>{checking ? "Verificando…" : "Comenzar"}</button>
        </form>
      </Screen>
    );

  return (
    <div className="wrap">
      <h1>{TITLE}</h1>
      <p className="who">{name}</p>
      <div className="progress-wrap">
        <div className="progress"><div style={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }} /></div>
        <span>{answeredCount}/{QUESTIONS.length}</span>
      </div>
      {QUESTIONS.map((q, i) => (
        <div className="card" key={q.id} ref={(el) => (cards.current[i] = el)}>
          <h2><span className={"num" + (answers[q.id] ? " ok" : "")}>{answers[q.id] ? "✓" : i + 1}</span>{q.text}</h2>
          {q.desc && <p className="desc">{q.desc}</p>}
          {q.options.map((o) => (
            <label className={"opt" + (answers[q.id] === o ? " selected" : "")} key={o}>
              <input type="radio" name={q.id} value={o} checked={answers[q.id] === o} onChange={() => choose(q, i, o)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      ))}
      {error && <p className="error">{error}</p>}
      {duplicate && (
        <button className="secondary block" onClick={() => { setStarted(false); setError(""); setDuplicate(false); }}>
          Cambiar nombre
        </button>
      )}
      <button className="primary-block" disabled={sending || !allAnswered} onClick={finish}>
        {sending ? "Enviando…" : allAnswered ? "Enviar mis votos" : `Faltan ${QUESTIONS.length - answeredCount} de ${QUESTIONS.length} categorías`}
      </button>
    </div>
  );
}
