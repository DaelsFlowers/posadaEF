import React from "react";
import { createRoot } from "react-dom/client";
import Participant from "./Participant.jsx";
import Admin from "./Admin.jsx";
import { Lights, Snow, Forest, Sky, Ornaments } from "./Effects.jsx";
import "./styles.css";

const isAdmin = window.location.pathname.startsWith("/admin");

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Sky />
    <Forest />
    <Lights />
    <Ornaments />
    <Snow />
    {isAdmin ? <Admin /> : <><a href="/admin" className="secret" aria-label="Admin" /><Participant /></>}
  </React.StrictMode>
);
