import keycloak from "./keycloak";

let refreshTimer: number | null = null;

export async function initAuth(): Promise<boolean> {
  // silent SSO check requires a check-sso iframe page; to keep MVP simple we use login-required in App flow.
  const authenticated = await keycloak.init({
    onLoad: "check-sso",
    pkceMethod: "S256",
    checkLoginIframe: false,
  });

  if (authenticated) startAutoRefresh();
  return authenticated;
}

export function login() {
  return keycloak.login({
    redirectUri: window.location.origin,
  });
}

export function register() {
  return keycloak.register({
    redirectUri: window.location.origin,
  });
}

export function logout() {
  stopAutoRefresh();
  return keycloak.logout({
    redirectUri: window.location.origin,
  });
}

export function getToken(): string | null {
  return keycloak.token ?? null;
}

export function getUsername(): string | null {
  // preferred_username is usually present
  return (
    (keycloak.tokenParsed?.preferred_username as string | undefined) ??
    (keycloak.tokenParsed?.email as string | undefined) ??
    null
  );
}

function startAutoRefresh() {
  stopAutoRefresh();

  // refresh every 30s; Keycloak will only refresh if needed
  refreshTimer = window.setInterval(async () => {
    try {
      if (!keycloak.authenticated) return;

      // refresh if token expires in < 60s
      await keycloak.updateToken(60);
    } catch (e) {
      // if refresh fails, log out to avoid using an expired token
      console.warn("Token refresh failed", e);
      stopAutoRefresh();
    }
  }, 30_000);
}

function stopAutoRefresh() {
  if (refreshTimer) {
    window.clearInterval(refreshTimer);
    refreshTimer = null;
  }
}
