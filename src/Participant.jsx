import { useState } from "react";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { db, QID } from "./firebase";
import { TITLE, QUESTIONS } from "./questionnaire.js";
import { Confetti, TreeIcon } from "./Effects.jsx";

const DONE_KEY = "posada_respondido";

// Un ID estable por nombre: "María  Pérez" y "maria perez" son la misma persona
const nameToId = (n) =>
  n.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Screen({ children }) {
  return <div className="wrap"><div className="card center">{children}</div></div>;
}

export default function Participant() {
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  // Esta persona (este navegador) ya envió antes
  const [previous] = useState(() => localStorage.getItem(DONE_KEY));

  const answeredCount = QUESTIONS.filter((q) => (answers[q.id] || "").trim()).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  const finish = async () => {
    setError("");
    setSending(true);
    try {
      const ref = doc(db, "questionnaires", QID, "responses", nameToId(name));
      await runTransaction(db, async (tx) => {
        if ((await tx.get(ref)).exists()) throw new Error("DUPLICADO");
        tx.set(ref, { participantName: name.trim(), answers, submittedAt: serverTimestamp() });
      });
      localStorage.setItem(DONE_KEY, name.trim());
      setDone(true);
    } catch (e) {
      setError(
        e.message === "DUPLICADO"
          ? "Ese nombre ya envió sus votos. Si es otra persona, agrega tu apellido."
          : "No se pudo enviar, intenta de nuevo. (" + (e.code || e.message) + ")"
      );
    }
    setSending(false);
  };

  if (done)
    return (
      <div className="wrap"><Confetti />
        <div className="card center">
          <TreeIcon />
          <h1>¡Gracias, {name.trim()}!</h1>
          <p>Tus votos fueron enviados.<br />¡Felices fiestas! 🎉</p>
        </div>
      </div>
    );

  if (previous)
    return (
      <Screen>
        <TreeIcon />
        <h1>¡Ya respondiste!</h1>
        <p>Gracias, <b>{previous}</b>. Solo se permite un voto por persona.</p>
      </Screen>
    );

  if (!started)
    return (
      <Screen>
        <TreeIcon />
        <h1>{TITLE}</h1>
        <p className="sub">Vota por los mejores empleados en cada categoría</p>
        <label className="field">Tu nombre
          <input type="text" value={name} maxLength={60} placeholder="Nombre y apellido" autoComplete="off"
            onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="primary-block" disabled={!nameToId(name)} onClick={() => setStarted(true)}>Comenzar</button>
      </Screen>
    );

  return (
    <div className="wrap">
      <h1>{TITLE}</h1>
      <p className="who">{name.trim()}</p>
      <div className="progress"><div style={{ width: `${(answeredCount / QUESTIONS.length) * 100}%` }} /></div>
      {QUESTIONS.map((q, i) => (
        <div className="card" key={q.id}>
          <h2><span className="num">{i + 1}</span>{q.text}</h2>
          {q.type === "select" ? (
            q.options.map((o) => (
              <label className="opt" key={o}>
                <input type="radio" name={q.id} checked={answers[q.id] === o}
                  onChange={() => setAnswers({ ...answers, [q.id]: o })} />
                <span>{o}</span>
              </label>
            ))
          ) : (
            <textarea value={answers[q.id] || ""} placeholder="Escribe tu respuesta…"
              onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
          )}
        </div>
      ))}
      {error && <p className="error">{error}</p>}
      <button className="primary-block" disabled={sending || !allAnswered} onClick={finish}>
        {sending ? "Enviando…" : allAnswered ? "Enviar mis votos" : `Faltan ${QUESTIONS.length - answeredCount} categorías por votar`}
      </button>
    </div>
  );
}
