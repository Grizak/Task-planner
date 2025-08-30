import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Conditionally define the lazy component based on build mode
const AppComponent = window.electronAPI
  ? lazy(() => import("./ElectronApp.tsx"))
  : lazy(() => import("./WebApp.tsx"));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<div>Loading...</div>}>
      <AppComponent />
    </Suspense>
  </StrictMode>
);
