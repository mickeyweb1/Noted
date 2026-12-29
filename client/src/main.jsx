import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/outfit";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { UserContextProvider } from "./context/userContext.jsx";
import { BrowserRouter } from "react-router-dom";
import { SEOProvider } from "./components/SEO.jsx";

const app = (
  <StrictMode>
    <BrowserRouter>
      <SEOProvider>
        <UserContextProvider>
          <App />
        </UserContextProvider>
      </SEOProvider>
    </BrowserRouter>
  </StrictMode>
);
const rootElement = document.getElementById("root");

if (rootElement.dataset.notedPrerendered === "true") {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}

// Register the Service Worker in production.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const registerServiceWorker = () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => {
        console.error(
          "Noted Service Worker registration failed:",
          error
        );
      });
  };

  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker, {
      once: true,
    });
  }
}