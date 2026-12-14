import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { api, supabase } from "./api";
import "./theme.css";

const KEY_MAP: Record<string, string> = {
  "trim-entries": "entries",
  "nox-readings": "readings",
  shifts: "shifts",
  "drift-notices": "notices",
  "lockout-sheets": "sheets",
};

const wrap = (key: string, d: any) =>
  Array.isArray(d) ? { [key]: d } : d && Array.isArray(d[key]) ? d : { [key]: [] };

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
    },
  },
});

queryClient.getQueryCache().subscribe((event) => {
  if (event.type === "updated" && event.action.type === "success") {
    const qKey = String(event.query.queryKey[0] ?? "");
    const prop = KEY_MAP[qKey];
    const data = event.query.state.data as any;
    if (prop && (Array.isArray(data) || !Array.isArray(data?.[prop]))) {
      event.query.setData(wrap(prop, data));
    }
  }
});

const rootEl =
  document.querySelector<HTMLElement>("[data-generated-space-root]") ??
  document.getElementById("root");

if (!rootEl) {
  throw new Error("missing root element");
}

function BootApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      api.listEntries().then((d) => queryClient.setQueryData(["trim-entries"], wrap("entries", d))),
      api.listReadings().then((d) => queryClient.setQueryData(["nox-readings"], wrap("readings", d))),
      api.listShifts().then((d) => queryClient.setQueryData(["shifts"], wrap("shifts", d))),
      api.getSettings().then((d) => queryClient.setQueryData(["settings"], d)),
      api.listDriftNotices().then((d) => queryClient.setQueryData(["drift-notices"], wrap("notices", d))),
      api.listLockoutSheets().then((d) => queryClient.setQueryData(["lockout-sheets"], wrap("sheets", d))),
      api.getQuiz().then((d) => queryClient.setQueryData(["quiz"], d)),
    ])
      .catch(() => {})
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)]">
        Laddar driftdata…
      </div>
    );
  }

  return (
    <div className="hatch-space-root" data-hatch-space-root>
      <App />
    </div>
  );
}

function AuthGate() {
  const [session, setSession] = useState<unknown>(undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setSession(s),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--text)]">
        Laddar EasyOp…
      </div>
    );
  }

  if (!session) {
    async function handleSubmit(e: React.FormEvent) {
      e.preventDefault();
      setError("");
      setLoading(true);
      const res = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (res.error) setError(res.error.message);
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 text-[var(--text)]">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow"
        >
          <h1 className="text-2xl font-bold">EasyOp</h1>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {isSignUp
              ? "Skapa testkonto (använd privat mejl + valfritt lösenord)"
              : "Logga in för att dela NOx-kurva och driftnotiser live"}
          </p>
          <input
            type="email"
            required
            placeholder="E-postadress"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-4 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Lösenord (minst 6 tecken)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
          />
          {error && (
            <p className="mt-2 text-sm font-medium text-[var(--bad)]">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2.5 font-semibold text-[var(--on-accent)] disabled:opacity-50"
          >
            {loading ? "Vänta…" : isSignUp ? "Skapa konto" : "Logga in"}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
            }}
            className="mt-3 w-full text-center text-sm text-[var(--dim)] underline"
          >
            {isSignUp
              ? "Har du redan konto? Logga in"
              : "Första gången? Skapa konto här"}
          </button>
        </form>
      </div>
    );
  }

  return <BootApp />;
}

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthGate />
    </QueryClientProvider>
  </StrictMode>,
);
