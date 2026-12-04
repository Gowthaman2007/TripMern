import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./style.css";
import "./overview-reference.css";
import "./dark-mode.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter><App /></BrowserRouter>
);
