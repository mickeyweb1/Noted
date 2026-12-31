
import { io } from "socket.io-client";
import {
  getActiveApiBaseURL,
  getFallbackApiBaseURL,
  setActiveApiBaseURL,
} from "./api";

const SPECIAL_EVENTS = new Set([
  "connect_error",
  "disconnect",
]);

const getOrigin = (apiBase) => {
  try {
    return new URL(apiBase, window.location.origin).origin;
  } catch {
    return apiBase.replace(/\/api\/?$/, "").replace(/\/+$/, "");
  }
};

export const getSocketOrigin = () =>
  getOrigin(getActiveApiBaseURL());

export const createFailoverSocket = (
  namespacePath = "",
  socketOptions = {},
  { fallbackOnDisconnect = true } = {}
) => {
  const namespace = namespacePath
    ? namespacePath.startsWith("/")
      ? namespacePath
      : `/${namespacePath}`
    : "";

  const listeners = new Map();

  let currentSocket = null;
  let closed = false;
  let triedBackup = false;
  let hasConnected = false;
  let pendingEmits = [];

  const dispatch = (event, ...args) => {
    const callbacks = listeners.get(event);

    if (!callbacks) return;

    callbacks.forEach((callback) => callback(...args));
  };

  const attachListeners = (socket) => {
    listeners.forEach((callbacks, event) => {
      if (SPECIAL_EVENTS.has(event)) return;

      callbacks.forEach((callback) => {
        socket.on(event, callback);
      });
    });
  };

  const openConnection = (apiBase, isBackup) => {
    if (closed) return;

    if (currentSocket) {
      const previous = currentSocket;
      currentSocket = null;
      previous.removeAllListeners();
      previous.disconnect();
    }

    const origin = getOrigin(apiBase);

    const socket = io(`${origin}${namespace}`, {
      ...socketOptions,
      timeout: 8000,

      // Kahoot can switch immediately on connection loss.
      // Game Show keeps trying its original connection
      // after an established session is disconnected.
      reconnection: isBackup || !fallbackOnDisconnect,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    currentSocket = socket;

    socket.on("connect", () => {
      hasConnected = true;

      const queued = pendingEmits;
      pendingEmits = [];

      queued.forEach(([event, args]) => {
        socket.emit(event, ...args);
      });
    });

    socket.on("connect_error", (error) => {
      const backup = getFallbackApiBaseURL();

      const canUseBackup =
        !isBackup &&
        backup &&
        !triedBackup &&
        !closed &&
        (!hasConnected || fallbackOnDisconnect);

      if (canUseBackup) {
        console.warn(
          "[Noted Socket Failover] Render connection failed. Switching to Railway."
        );

        triedBackup = true;
        setActiveApiBaseURL(backup);
        openConnection(backup, true);
        return;
      }

      dispatch("connect_error", error);
    });

    socket.on("disconnect", (reason, ...args) => {
      dispatch("disconnect", reason, ...args);

      const backup = getFallbackApiBaseURL();

      const canUseBackup =
        !isBackup &&
        fallbackOnDisconnect &&
        backup &&
        !triedBackup &&
        !closed &&
        reason !== "io client disconnect";

      if (canUseBackup) {
        console.warn(
          "[Noted Socket Failover] Connection lost. Switching to Railway."
        );

        triedBackup = true;
        setActiveApiBaseURL(backup);
        openConnection(backup, true);
      }
    });

    // Register normal application listeners.
    attachListeners(socket);
  };

  const facade = {
    on(event, callback) {
      if (!listeners.has(event)) {
        listeners.set(event, new Set());
      }

      listeners.get(event).add(callback);

      if (
        currentSocket &&
        !SPECIAL_EVENTS.has(event)
      ) {
        currentSocket.on(event, callback);
      }

      return facade;
    },

    off(event, callback) {
      listeners.get(event)?.delete(callback);

      if (
        currentSocket &&
        !SPECIAL_EVENTS.has(event)
      ) {
        currentSocket.off(event, callback);
      }

      return facade;
    },

    emit(event, ...args) {
      if (currentSocket) {
        currentSocket.emit(event, ...args);
      } else {
        pendingEmits.push([event, args]);
      }

      return facade;
    },

    removeAllListeners(event) {
      if (event) {
        listeners.delete(event);
        currentSocket?.removeAllListeners(event);
      } else {
        listeners.clear();
        currentSocket?.removeAllListeners();
      }

      return facade;
    },

    disconnect() {
      closed = true;
      pendingEmits = [];

      const previous = currentSocket;
      currentSocket = null;

      if (previous) {
        previous.removeAllListeners();
        previous.disconnect();
      }

      return facade;
    },

    connect() {
      closed = false;
      triedBackup = false;

      const active = getActiveApiBaseURL();
      const backup = getFallbackApiBaseURL();
      const isBackup = Boolean(backup && active === backup);

      triedBackup = isBackup;
      openConnection(active, isBackup);

      return facade;
    },

    get connected() {
      return Boolean(currentSocket?.connected);
    },

    get active() {
      return Boolean(currentSocket?.active);
    },

    get id() {
      return currentSocket?.id;
    },
  };

  const active = getActiveApiBaseURL();
  const backup = getFallbackApiBaseURL();
  const isBackup = Boolean(backup && active === backup);

  triedBackup = isBackup;
  openConnection(active, isBackup);

  return facade;
};

export const createKahootSocket = () =>
  createFailoverSocket(
    "/kahoot",
    {
      transports: ["polling", "websocket"],
      upgrade: true,
    },
    { fallbackOnDisconnect: true }
  );
