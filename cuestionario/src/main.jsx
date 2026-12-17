import React from "react";
import { createRoot } from "react-dom/client";
import Participant from "./Participant.jsx";
import Admin from "./Admin.jsx";
import { Lights, Snow } from "./Effects.jsx";
import "./styles.css";

const isAdmin = window.location.pathname.startsWith("/admin");

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Lights />
    <Snow />
    {isAdmin ? <Admin /> : <Participant />}
  </React.StrictMode>
);
