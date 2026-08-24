import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { APP_CSS } from "./styles.js";

// Inject the app's CSS from a JS string — no external .css files are used.
const styleTag = document.createElement("style");
styleTag.setAttribute("data-app-styles", "decidely");
styleTag.textContent = APP_CSS;
document.head.appendChild(styleTag);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);