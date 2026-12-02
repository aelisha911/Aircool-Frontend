import { createRoot } from "react-dom/client";
import App from "./App";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

if (window.location.pathname !== "/") {
  root.replaceChildren();
  document.documentElement.classList.remove("non-home-route");
}

const startApp = async () => {
  if (window.location.pathname !== "/") {
    await import("./index.css");
  }
  createRoot(root).render(<App />);
};

void startApp();