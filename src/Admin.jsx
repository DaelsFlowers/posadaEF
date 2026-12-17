import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db, QID, ADMIN_PIN } from "./firebase";
import { TITLE, QUESTIONS } from "./questionnaire.js";
import { TreeIcon } from "./Effects.jsx";

const PIN_KEY = "efawards_admin";
const fmt = (ts) => (ts?.toDate ? ts.toDate().toLocaleString("es-MX") : "");
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");

function downloadCSV(rows, filename) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  // BOM para que Excel respete acentos y la Ñ
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Conteo de votos por candidato, de mayor a menor (solo opciones válidas)
function tally(q, responses) {
  const counts = Object.fromEntries(q.options.map((o) => [o, 0]));
  let total = 0;
  responses.forEach((r) => {
    const v = r.answers?.[q.id];
    if (Object.prototype.hasOwnProperty.call(counts, v)) { counts[v]++; total++; }
  });
  const ranking = q.options.map((o) => [o, counts[o]]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const top = ranking[0]?.[1] || 0;
  return { ranking, total, top, winners: top ? ranking.filter(([, n]) => n === top).map(([o]) => o) : [] };
}

function Login({ onOk }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const go = (e) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_PIN) {
      try { sessionStorage.setItem(PIN_KEY, "1"); } catch { /* sin almacenamiento */ }
      onOk();
    } else setErr("PIN incorrecto.");
  };
  return (
    <div className="wrap">
      <form className="card center" onSubmit={go}>
        <TreeIcon />
        <h1>Administrador</h1>
        <p className="sub">{TITLE} · resultados</p>
        <label className="field">PIN
          <input type="password" value={pin} autoFocus onChange={(e) => { setPin(e.target.value); setErr(""); }} />
        </label>
        {err && <p className="error">{err}</p>}
        <button className="primary-block" disabled={!pin}>Entrar</button>
        <p><a className="link" href="/">← Volver a la votación</a></p>
      </form>
    </div>
  );
}

export default function Admin() {
  const [pinOk, setPinOk] = useState(() => {
    try { return sessionStorage.getItem(PIN_KEY) === "1"; } catch { return false; }
  });
  const [responses, setResponses] = useState(null);
  const [sel, setSel] = useState(QUESTIONS[0].id);
  const [msg, setMsg] = useState("");

  // Resultados en vivo: se actualiza solo cuando alguien vota
  useEffect(() => {
    if (!pinOk) return;
    return onSnapshot(
      collection(db, "questionnaires", QID, "responses"),
      (snap) => {
        setMsg("");
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.submittedAt?.toMillis?.() ?? Infinity) - (a.submittedAt?.toMillis?.() ?? Infinity));
        setResponses(list);
      },
      (e) => setMsg("No se pudieron leer los resultados: " + (e.code || e.message))
    );
  }, [pinOk]);

  const results = useMemo(
    () => (responses ? Object.fromEntries(QUESTIONS.map((q) => [q.id, tally(q, responses)])) : {}),
    [responses]
  );

  if (!pinOk) return <Login onOk={() => setPinOk(true)} />;

  const logout = () => {
    try { sessionStorage.removeItem(PIN_KEY); } catch { /* nada */ }
    setPinOk(false);
  };

  const q = QUESTIONS.find((x) => x.id === sel);
  const r = results[sel];
  const voters = (responses || []).filter((x) => x.answers?.[sel]);

  const exportAll = () =>
    downloadCSV(
      [["Nombre", "Fecha", ...QUESTIONS.map((x) => x.text)],
       ...responses.map((x) => [x.participantName, fmt(x.submittedAt), ...QUESTIONS.map((c) => x.answers?.[c.id] ?? "")])],
      "ef-awards-votos.csv"
    );
  const exportSummary = () =>
    downloadCSV(
      [["Categoría", "Lugar", "Empleado", "Votos"],
       ...QUESTIONS.flatMap((c) => results[c.id].ranking.map(([o, n], i) => [c.text, i + 1, o, n]))],
      "ef-awards-conteo.csv"
    );
  const exportQ = () =>
    downloadCSV([["Votante", "Fecha", "Votó por"], ...voters.map((x) => [x.participantName, fmt(x.submittedAt), x.answers[sel]])],
      `ef-awards-${slug(q.text)}.csv`);

  return (
    <div className="wrap wide">
      <div className="admin-head">
        <h1>Panel de resultados</h1>
        <button className="secondary small" onClick={logout}>Salir</button>
      </div>
      {msg && <p className="error">{msg}</p>}
      {!responses && !msg && <p className="muted">Cargando resultados…</p>}

      {responses && (
        <>
          <div className="card stats">
            <div>
              <h2>{TITLE}</h2>
              <span className="big">{responses.length}</span> {responses.length === 1 ? "persona ha votado" : "personas han votado"}
              <span className="live">● en vivo</span>
            </div>
            <div className="row">
              <button className="small" disabled={!responses.length} onClick={exportSummary}>Exportar conteo</button>
              <button className="small" disabled={!responses.length} onClick={exportAll}>Exportar votos</button>
            </div>
          </div>

          <div className="card">
            <h2>Ganadores por categoría</h2>
            <div className="tscroll"><table>
              <thead><tr><th>Categoría</th><th>Ganador</th><th>Votos</th></tr></thead>
              <tbody>
                {QUESTIONS.map((c) => {
                  const t = results[c.id];
                  return (
                    <tr key={c.id} className="clickable" onClick={() => setSel(c.id)}>
                      <td><b>{c.text}</b>{c.desc && <div className="desc small">{c.desc}</div>}</td>
                      <td>{t.winners.length ? t.winners.join(" / ") + (t.winners.length > 1 ? " (empate)" : "") : "—"}</td>
                      <td>{t.top}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
          </div>

          <div className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h2 style={{ margin: 0 }}>Votos por categoría</h2>
              <button className="secondary small" disabled={!voters.length} onClick={exportQ}>Exportar categoría</button>
            </div>
            <select value={sel} onChange={(e) => setSel(e.target.value)}>
              {QUESTIONS.map((x, i) => <option key={x.id} value={x.id}>{i + 1}. {x.text}</option>)}
            </select>

            {q.desc && <p className="desc">{q.desc}</p>}
            <div style={{ margin: "16px 0" }}>
              {r.ranking.map(([o, n]) => (
                <div key={o} className={"rank" + (n && n === r.top ? " win" : "")}>
                  <div className="rank-row">
                    <span>{n && n === r.top ? "🏆 " : ""}{o}</span>
                    <b>{n} {n === 1 ? "voto" : "votos"}</b>
                  </div>
                  <div className="bar"><div style={{ width: `${r.total ? (n / r.total) * 100 : 0}%` }} /></div>
                </div>
              ))}
            </div>

            <div className="tscroll"><table>
              <thead><tr><th>Votante</th><th>Votó por</th><th>Fecha</th></tr></thead>
              <tbody>
                {voters.map((x) => (
                  <tr key={x.id}><td>{x.participantName}</td><td>{x.answers[sel]}</td><td>{fmt(x.submittedAt)}</td></tr>
                ))}
                {!voters.length && <tr><td colSpan={3} className="empty">Aún no hay votos.</td></tr>}
              </tbody>
            </table></div>
          </div>

          <div className="card">
            <h2>Quién votó</h2>
            <div className="tscroll"><table>
              <thead><tr><th>#</th><th>Nombre</th><th>Fecha de envío</th></tr></thead>
              <tbody>
                {responses.map((x, i) => (
                  <tr key={x.id}><td>{responses.length - i}</td><td>{x.participantName}</td><td>{fmt(x.submittedAt)}</td></tr>
                ))}
                {!responses.length && <tr><td colSpan={3} className="empty">Aún no hay votos.</td></tr>}
              </tbody>
            </table></div>
          </div>
        </>
      )}
    </div>
  );
}
