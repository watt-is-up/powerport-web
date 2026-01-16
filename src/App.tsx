import React, { useEffect, useMemo, useState } from "react";
import { initAuth, login, logout, register, getUsername, getToken } from "./auth/auth";
import { makeGqlClient } from "./api/graphql";
import { QUERY_PROVIDER_SESSIONS, QUERY_PROVIDER_STATIONS } from "./api/queries";
import { Button } from "./components/Button";
import { Card } from "./components/Card";

type Provider = {
  id: number;
  price: number;
  power: number;
  groupId: number;
  locationXCoord: number;
  locationYCoord: number;
};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [sessions, setSessions] = useState<any | null>(null);

  const [loadingProviders, setLoadingProviders] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gql = useMemo(() => makeGqlClient(), []);

  useEffect(() => {
    (async () => {
      try {
        const ok = await initAuth();
        setAuthenticated(ok);
      } finally {
        setAuthReady(true);
      }
    })();
  }, []);

  async function loadProviders() {
    setError(null);
    setLoadingProviders(true);
    try {
      const data = await gql.request<{ providerStations: Provider[] }>(QUERY_PROVIDER_STATIONS);
      setProviders(data.providerStations);
    } catch (e: any) {
      setError(explainErr(e));
    } finally {
      setLoadingProviders(false);
    }
  }

  async function loadSessions() {
    setError(null);
    setLoadingSessions(true);
    try {
      const data = await gql.request<{ providerSessions: any }>(QUERY_PROVIDER_SESSIONS, { limit: 10 });
      setSessions(data.providerSessions);
    } catch (e: any) {
      setError(explainErr(e));
    } finally {
      setLoadingSessions(false);
    }
  }

  const username = getUsername();
  const token = getToken();

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <div className="logo" />
          <div>
            <div className="brand-title">Powerport BFF Demo</div>
            <div className="brand-sub">React → Keycloak → GraphQL BFF</div>
          </div>
        </div>

        <div className="topbar-actions">
          {authReady && authenticated ? (
            <>
              <div className="whoami">
                <div className="whoami-name">{username ?? "Signed in"}</div>
                <div className="whoami-sub">
                  Token: {token ? `${token.slice(0, 16)}…` : "none"}
                </div>
              </div>
              <Button variant="ghost" onClick={() => logout()}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => register()}>
                Register
              </Button>
              <Button onClick={() => login()}>Login</Button>
            </>
          )}
        </div>
      </header>

      <main className="content">
        {!authReady ? (
          <div className="hint">Initializing auth…</div>
        ) : !authenticated ? (
          <Card title="Login required">
            <p className="text">
              This demo requires Keycloak login. Click <b>Login</b> (or <b>Register</b>) to continue.
            </p>
          </Card>
        ) : (
          <>
            <div className="grid">
              <Card
                title="Provider stations (typed query)"
                right={
                  <Button onClick={loadProviders} disabled={loadingProviders}>
                    {loadingProviders ? "Loading…" : "Fetch"}
                  </Button>
                }
              >
                {providers === null ? (
                  <div className="hint">Click “Fetch” to call GraphQL: <code>providerStations</code></div>
                ) : providers.length === 0 ? (
                  <div className="hint">No stations returned.</div>
                ) : (
                  <div className="table">
                    <div className="row head">
                      <div>ID</div>
                      <div>Price</div>
                      <div>Power</div>
                      <div>Group</div>
                    </div>
                    {providers.map((p) => (
                      <div className="row" key={p.id}>
                        <div>{p.id}</div>
                        <div>{p.price}</div>
                        <div>{p.power}</div>
                        <div>{p.groupId}</div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card
                title="Provider sessions (JSON passthrough)"
                right={
                  <Button onClick={loadSessions} disabled={loadingSessions}>
                    {loadingSessions ? "Loading…" : "Fetch"}
                  </Button>
                }
              >
                {sessions === null ? (
                  <div className="hint">
                    Click “Fetch” to call GraphQL: <code>providerSessions(limit: 10)</code>
                  </div>
                ) : (
                  <pre className="code">{JSON.stringify(sessions, null, 2)}</pre>
                )}
              </Card>
            </div>

            {error && (
              <Card title="Error">
                <pre className="code">{error}</pre>
              </Card>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <span>
          BFF GraphQL: <code>{import.meta.env.VITE_BFF_GRAPHQL_URL}</code>
        </span>
        <span>
          Keycloak: <code>{import.meta.env.VITE_KEYCLOAK_URL}</code> / realm{" "}
          <code>{import.meta.env.VITE_KEYCLOAK_REALM}</code>
        </span>
      </footer>
    </div>
  );
}

function explainErr(e: any): string {
  // graphql-request throws a rich error; this keeps it simple.
  if (e?.response?.errors) return JSON.stringify(e.response.errors, null, 2);
  if (e?.response) return JSON.stringify(e.response, null, 2);
  return e?.message ?? String(e);
}
