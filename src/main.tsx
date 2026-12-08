import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { StudentProfileProvider } from "./contexts/StudentProfileContext";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <StudentProfileProvider>
      <App />
    </StudentProfileProvider>
  </React.StrictMode>,
);
