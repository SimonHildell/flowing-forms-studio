import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "./App.tsx";
import ProjectPage from "./pages/ProjectPage.tsx";
import { startFingerHover } from "./lib/fingerHover";
import "./index.css";

startFingerHover();

// Links shared before projects had real addresses looked like /#/project/zephyr.
// Send them to /project/zephyr/ so none of them break.
const old = window.location.hash.match(/^#(\/project\/[^?]+)/);
if (old) window.history.replaceState(null, "", old[1]);

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/project/:slug" element={<ProjectPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>,
);
