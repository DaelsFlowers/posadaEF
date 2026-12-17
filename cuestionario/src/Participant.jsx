import { useEffect, useState } from "react";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";
import {
  collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc,
} from "firebase/firestore";
import { auth, db, QID } from "./firebase";
import { Confetti } from "./Effects.jsx";

// Convierte el nombre en un ID estable: un envío por nombre
const nameToId = (n) =>
  n.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function Participant() {
  const [ready, setReady] = useState(false);
  const [qn, setQn] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) { await signInAnonymously(auth).catch((e) => setError(e.message)); return; }
      try {
        const snap = await getDoc(doc(db, "questionnaires", QID));
        if (!snap.exists()) { setError("Cuestionario no encontrado."); return; }
        setQn(snap.data());
        const qs = await getDocs(query(collection(db, "questionnaires", QID, "questions"), orderBy("order")));
        setQuestions(qs.docs.map((d) => ({ id: d.id, ...d.data() })));
        setReady(true);
      } catch (e) { setError("No se pudo cargar el cuestionario."); }
    });
    return unsub;
  }, []);

  const finish = async () => {
    setError("");
    setSending(true);
    try {
      await setDoc(doc(db, "questionnaires", QID, "responses", nameToId(name)), {
        participantName: name.trim(),
        answers,
        submittedAt: serverTimestamp(),
      });
      setDone(true);
    } catch (e) {
      setError(
        e.code === "permission-denied"
          ? "Ya existe un envío con ese nombre o el cuestionario está cerrado."
          : "Error al enviar: " + e.message
      );
    }
    setSending(false);
  };

  if (error && !ready) return <div className="wrap"><div className="card error">{error}</div></div>;
  if (!ready) return <div className="wrap"><p className="muted">Cargando…</p></div>;
  if (qn.status !== "active")
    return <div className="wrap"><div className="card"><h1>{qn.title}</h1><p>Este cuestionario está cerrado.</p></div></div>;
  if (done)
    return <div className="wrap"><Confetti /><div className="card"><div className="big-emoji">🎅</div><h1>¡Gracias, {name.trim()}!</h1><p style={{textAlign:"center"}}>Tus respuestas fueron enviadas. ¡Felices fiestas! 🎄✨</p></div></div>;

  if (!started)
    return (
      <div className="wrap">
        <div className="card">
          <div className="big-emoji">🎄</div>
          <h1>{qn.title}</h1>
          <p className="muted" style={{color:"#2b1b17"}}>Posada de fin de año 🎉</p>
          <label>Tu nombre
            <input type="text" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
          </label>
          <p><button className="primary-block" disabled={!nameToId(name)} onClick={() => setStarted(true)}>🎁 Comenzar</button></p>
        </div>
      </div>
    );

  return (
    <div className="wrap">
      <h1>{qn.title}</h1>
      <p className="muted">🎅 {name.trim()}</p>
      <div className="progress"><div style={{ width: `${questions.length ? (questions.filter((q) => answers[q.id]).length / questions.length) * 100 : 0}%` }} /></div>
      {questions.map((q, i) => (
        <div className="card" key={q.id}>
          <h2>{i + 1}. {q.text}</h2>
          {q.type === "select" ? (
            (q.options || []).map((o) => (
              <label className="opt" key={o}>
                <input type="radio" name={q.id} checked={answers[q.id] === o}
                  onChange={() => setAnswers({ ...answers, [q.id]: o })} />
                {o}
              </label>
            ))
          ) : (
            <textarea value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
          )}
        </div>
      ))}
      {error && <p className="error">{error}</p>}
      <button className="primary-block" disabled={sending} onClick={finish}>{sending ? "Enviando…" : "🎉 Finalizar cuestionario"}</button>
    </div>
  );
}
