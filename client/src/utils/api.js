
import axios from "axios";

const normalizeApiUrl = (value) =>
  String(value || "").trim().replace(/\/+$/, "");

const PRIMARY_API_URL = normalizeApiUrl(
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
);

const BACKUP_API_URL = normalizeApiUrl(
  import.meta.env.VITE_API_FALLBACK_URL || ""
);

// Every new page session starts by trying Render.
let activeApiUrl = PRIMARY_API_URL;

const api = axios.create({
  baseURL: activeApiUrl,
  withCredentials: true,
  timeout: 60000,
});

export const getActiveApiBaseURL = () => activeApiUrl;

export const getFallbackApiBaseURL = () => BACKUP_API_URL;

export const setActiveApiBaseURL = (nextUrl) => {
  const normalized = normalizeApiUrl(nextUrl);

  if (
    normalized !== PRIMARY_API_URL &&
    normalized !== BACKUP_API_URL
  ) {
    return activeApiUrl;
  }

  activeApiUrl = normalized;
  api.defaults.baseURL = activeApiUrl;

  return activeApiUrl;
};

const isReadOnlyRequest = (config) => {
  const method = String(config?.method || "get").toLowerCase();

  return ["get", "head", "options"].includes(method);
};

const isLoginRequest = (config) => {
  const method = String(config?.method || "").toLowerCase();
  const requestPath = String(config?.url || "")
    .split("?")[0]
    .replace(/\/+$/, "");

  return (
    method === "post" &&
    /(?:^|\/)auth\/login$/i.test(requestPath)
  );
};

const shouldSwitchBackend = (error) => {
  if (axios.isCancel(error)) return false;

  // Network failure: no response received.
  if (!error.response) return true;

  const status = error.response.status;

  // Gateway or service availability errors.
  return [502, 503, 504].includes(status);
};

// Request interceptor.
api.interceptors.request.use(
  (config) => {
    // Always use the currently selected backend.
    config.baseURL = activeApiUrl;
    config.headers = config.headers || {};

    const token =
      localStorage.getItem("userToken") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.headers["X-Auth-Session"] =
        localStorage.getItem("userSessionVersion") || "";
    } else {
      delete config.headers.Authorization;
      delete config.headers["X-Auth-Session"];
    }

    const isFormData =
      typeof FormData !== "undefined" &&
      config.data instanceof FormData;

    if (isFormData) {
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor.
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const config = error.config || {};

    const requestBase = normalizeApiUrl(
      config.baseURL || PRIMARY_API_URL
    );

    const alreadyRetried =
      config.__notedBackupAttempted === true;

    const isPrimaryRequest =
      requestBase === PRIMARY_API_URL;

    const shouldSwitch =
      BACKUP_API_URL &&
      isPrimaryRequest &&
      !alreadyRetried &&
      shouldSwitchBackend(error);

    if (shouldSwitch) {
      console.warn(
  "[Noted Failover] Primary backend unavailable. Switching to backup backend."
);

      setActiveApiBaseURL(BACKUP_API_URL);

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("noted:backend-failover", {
            detail: {
              from: PRIMARY_API_URL,
              to: BACKUP_API_URL,
            },
          })
        );
      }

      // Automatically retry read-only requests and login on the backup.
const canRetryOnBackup =
  isReadOnlyRequest(config) || isLoginRequest(config);

if (canRetryOnBackup) {
  console.warn("[Noted Failover] Retrying request on backup backend.");

  return api.request({
    ...config,
    baseURL: BACKUP_API_URL,
    __notedBackupAttempted: true,
  });
}

// Other POST, PUT, PATCH and DELETE requests are not replayed.
return Promise.reject(error);
    }

    const responseMessage = error.response?.data?.message;

    // Preserve existing subscription/plan-limit handling.
    const isPlanLimit =
      typeof responseMessage === "string" &&
      /upgrade|not enough ai credits|plan allows|maximum of .*access codes|teachers need the school owner plan/i.test(
        responseMessage
      );

    if (
      error.response?.status === 403 &&
      isPlanLimit &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(
        new CustomEvent("noted:plan-limit", {
          detail: { message: responseMessage },
        })
      );
    }

    // Preserve existing authentication-expiry handling.
    const requestPath = config.url?.split("?")[0] || "";

    const isAuthEntryRequest =
      /\/auth\/(login|register|claim|validate-code)$/.test(
        requestPath
      );

    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !isAuthEntryRequest
    ) {
      const authorization =
        config.headers?.Authorization ||
        config.headers?.get?.("Authorization");

      const requestToken =
        typeof authorization === "string"
          ? authorization.replace(/^Bearer\s+/i, "")
          : "";

      const requestSession =
        config.headers?.["X-Auth-Session"] ||
        config.headers?.get?.("X-Auth-Session");

      const currentToken =
        localStorage.getItem("userToken") ||
        localStorage.getItem("token");

      const currentSession =
        localStorage.getItem("userSessionVersion");

      const isCurrentSession =
        requestToken &&
        requestToken === currentToken &&
        requestSession === currentSession;

      if (isCurrentSession) {
        localStorage.removeItem("userToken");
        localStorage.removeItem("token");
        localStorage.removeItem("userInfo");
        localStorage.removeItem("user");
        localStorage.removeItem("userSessionVersion");

        delete api.defaults.headers.common.Authorization;

        window.dispatchEvent(
          new CustomEvent("noted:auth-expired",
            {
              detail: {
                token: requestToken,
                session: requestSession,
              },
            }
          )
        );
      }
    }

    return Promise.reject(error);
  }
);

// Best-effort page-exit submissions.
// Never replay a POST request automatically.
export const postKeepaliveWithFailover = (path, payload) => {
  const requestBase = activeApiUrl;

  const send = (baseUrl) =>
    fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: "include",
    });

  try {
    send(requestBase)
      .then((response) => {
        if (
          BACKUP_API_URL &&
          requestBase === PRIMARY_API_URL &&
          [502, 503, 504].includes(response.status)
        ) {
          console.warn(
            "[Noted Failover] Keepalive request failed. Switching backend for future requests."
          );

          setActiveApiBaseURL(BACKUP_API_URL);
        }

        return response;
      })
      .catch(() => {
        if (
          BACKUP_API_URL &&
          requestBase === PRIMARY_API_URL
        ) {
          console.warn(
            "[Noted Failover] Keepalive network failure. Switching backend for future requests."
          );

          setActiveApiBaseURL(BACKUP_API_URL);
        }
      });
  } catch {
    // Best effort only.
  }
};

export default api;


