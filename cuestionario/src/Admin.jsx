import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import {
  collection, doc, getDoc, getDocs, orderBy, query, setDoc, updateDoc, writeBatch,
} from "firebase/firestore";
import { auth, db, QID, ADMIN_PIN } from "./firebase";

// Preguntas de ejemplo: edítalas aquí o directamente en Firestore
const SAMPLE = [
  { text: "¿Qué esperas de este curso?", type: "text" },
  { text: "¿Cómo calificas tu experiencia?", type: "select", options: ["Excelente", "Buena", "Regular", "Mala"] },
  { text: "¿Lo recomendarías?", type: "select", options: ["Sí", "No", "Tal vez"] },
];

const fmt = (ts) => (ts?.toDate ? ts.toDate().toLocaleString() : "");

function downloadCSV(rows, filename) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = filename;
  a.click();
}

function Login({ onOk }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const go = (e) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) { sessionStorage.setItem("pin", "1"); onOk(); }
    else setErr("PIN incorrecto.");
  };
  return (
    <div className="wrap">
      <form className="card" onSubmit={go}>
        <div className="big-emoji">🔐</div>
        <h1>Administrador</h1>
        <label>PIN<input type="password" value={pin} onChange={(e) => setPin(e.target.value)} /></label>
        {err && <p className="error">{err}</p>}
        <p><button className="primary-block">Entrar</button></p>
      </form>
    </div>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [pinOk, setPinOk] = useState(sessionStorage.getItem("pin") === "1");
  const [qn, setQn] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState([]);
  const [sel, setSel] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => onAuthStateChanged(auth, (u) => { if (!u) signInAnonymously(auth); setUser(u); }), []);

  const load = async () => {
    setMsg("");
    try {
      const snap = await getDoc(doc(db, "questionnaires", QID));
      setQn(snap.exists() ? snap.data() : false);
      if (!snap.exists()) return;
      const qs = await getDocs(query(collection(db, "questionnaires", QID, "questions"), orderBy("order")));
      const list = qs.docs.map((d) => ({ id: d.id, ...d.data() }));
      setQuestions(list);
      setSel((s) => s || list[0]?.id || "");
      const rs = await getDocs(query(collection(db, "questionnaires", QID, "responses"), orderBy("submittedAt", "desc")));
      setResponses(rs.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) { setMsg("Error: " + e.message + ""); }
  };

  const isAdminUser = !!user && pinOk;
  useEffect(() => { if (isAdminUser) load(); }, [isAdminUser]);

  const seed = async () => {
    await setDoc(doc(db, "questionnaires", QID), { title: "Mi cuestionario", status: "active" });
    const b = writeBatch(db);
    SAMPLE.forEach((q, i) => b.set(doc(collection(db, "questionnaires", QID, "questions")), { ...q, order: i }));
    await b.commit();
    load();
  };

  const toggle = async () => {
    await updateDoc(doc(db, "questionnaires", QID), { status: qn.status === "active" ? "closed" : "active" });
    load();
  };

  if (user === undefined) return <div className="wrap"><p className="muted">Cargando…</p></div>;
  if (!pinOk) return <Login onOk={() => setPinOk(true)} />;

  const q = questions.find((x) => x.id === sel);
  const answered = responses.filter((r) => r.answers?.[sel] !== undefined && r.answers[sel] !== "");
  const groups = {};
  if (q?.type === "select") answered.forEach((r) => { groups[r.answers[sel]] = (groups[r.answers[sel]] || 0) + 1; });

  const exportAll = () =>
    downloadCSV(
      [["Nombre", "Fecha", ...questions.map((x) => x.text)],
       ...responses.map((r) => [r.participantName, fmt(r.submittedAt), ...questions.map((x) => r.answers?.[x.id] ?? "")])],
      "resultados.csv"
    );
  const exportQ = () =>
    downloadCSV([["Nombre", "Fecha", "Respuesta"], ...answered.map((r) => [r.participantName, fmt(r.submittedAt), r.answers[sel]])],
      "pregunta.csv");

  return (
    <div className="wrap wide">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1>Panel de resultados</h1>
        <button className="secondary" onClick={() => { sessionStorage.removeItem("pin"); setPinOk(false); }}>Salir</button>
      </div>
      {msg && <p className="error">{msg}</p>}
      {qn === false && (
        <div className="card">
          <p>Aún no existe el cuestionario «{QID}».</p>
          <button onClick={seed}>Crear cuestionario de ejemplo</button>
        </div>
      )}
      {qn && (
        <>
          <div className="card row" style={{ justifyContent: "space-between" }}>
            <div>
              <h2>{qn.title}</h2>
              <b>{responses.length}</b> personas han respondido · Estado: <b>{qn.status === "active" ? "Abierto" : "Cerrado"}</b>
            </div>
            <div className="row">
              <button className="secondary" onClick={toggle}>{qn.status === "active" ? "Cerrar" : "Abrir"}</button>
              <button onClick={exportAll}>Exportar todo (CSV/Excel)</button>
            </div>
          </div>

          <div className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h2>Respuestas por pregunta</h2>
              <button className="secondary" onClick={exportQ}>Exportar esta pregunta</button>
            </div>
            <select value={sel} onChange={(e) => setSel(e.target.value)}>
              {questions.map((x, i) => <option key={x.id} value={x.id}>{i + 1}. {x.text}</option>)}
            </select>

            {q?.type === "select" && (
              <div style={{ margin: "16px 0" }}>
                {(q.options || []).map((o) => (
                  <div key={o} style={{ marginBottom: 8 }}>
                    {o}: <b>{groups[o] || 0}</b>
                    <div className="bar"><div style={{ width: `${answered.length ? ((groups[o] || 0) / answered.length) * 100 : 0}%` }} /></div>
                  </div>
                ))}
              </div>
            )}

            <table>
              <thead><tr><th>Participante</th><th>Respuesta</th><th>Fecha</th></tr></thead>
              <tbody>
                {answered.map((r) => (
                  <tr key={r.id}><td>{r.participantName}</td><td>{r.answers[sel]}</td><td>{fmt(r.submittedAt)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h2>Quién respondió</h2>
            <table>
              <thead><tr><th>Nombre</th><th>Fecha de envío</th></tr></thead>
              <tbody>
                {responses.map((r) => <tr key={r.id}><td>{r.participantName}</td><td>{fmt(r.submittedAt)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
