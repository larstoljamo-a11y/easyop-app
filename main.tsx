import { spaceQueryClient } from "@hatch/space-sdk/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

// If you edit this file: keep `<QueryClientProvider client={spaceQueryClient}>`
// wrapping the app (every space shares the SDK's QueryClient), and keep
// BOTH the `hatch-space-root` class AND the `data-hatch-space-root`
// attribute on the outer div. The SDK styles select on
// `.hatch-space-root[data-hatch-space-root]` to apply mobile safe-area
// insets (notches, gesture bars, etc.), correct viewport sizing, and the
// hosting header/chrome offsets — dropping either breaks layout silently.
// PWA: koppla manifestet + hemskärmsikonen och registrera service
// workern, så appen kan installeras på hemskärmen och öppnas i
// helskärm. Länkarna läggs in här i stället för statiskt i
// index.html, eftersom byggverktyget försöker baka in varje statisk
// länk där och vägrar filer i public/. Bara när appen körs
// fristående (egen flik/hemskärm) — inbäddad i en iframe ska inget
// av det laddas, så värdappens laddning lämnas helt orörd.
if (window.self === window.top) {
  const manifest = document.createElement("link");
  manifest.rel = "manifest";
  manifest.href = new URL("manifest.json", document.baseURI).href;
  document.head.appendChild(manifest);

  const touchIcon = document.createElement("link");
  touchIcon.rel = "apple-touch-icon";
  touchIcon.href = new URL(
    "icons/apple-touch-icon.png",
    document.baseURI,
  ).href;
  document.head.appendChild(touchIcon);

  // Service workern kräver https eller localhost; misslyckas
  // registreringen kör appen vidare som vanligt.
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register(new URL("service-worker.js", document.baseURI))
        .catch(() => {
          // Ingen service worker = ingen installation, men appen
          // fungerar ändå i webbläsaren. Inget att visa användaren.
        });
    });
  }
}

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={spaceQueryClient}>
      <div className="hatch-space-root" data-hatch-space-root>
        <App />
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
