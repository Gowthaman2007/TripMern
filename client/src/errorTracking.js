const SENTINEL = "__tripmateErrorTracking";
export function initializeErrorTracking() {
  if (typeof window === "undefined" || window[SENTINEL]) return () => {};
  window[SENTINEL] = true;
  const send = (payload) => {
    try {
      const body = JSON.stringify({
        title: String(payload.title || "Unknown frontend error").slice(0,240),
        type: String(payload.type || "Error").slice(0,100),
        level: payload.level || "error",
        message: String(payload.message || "").slice(0,3000),
        stack: String(payload.stack || "").slice(0,12000),
        route: window.location.pathname.slice(0,300),
        release: import.meta.env.VITE_APP_RELEASE || "web@current",
        environment: import.meta.env.MODE || "production"
      });
      const host = window.location.hostname;
      const fallback = `${window.location.protocol}//${host}:5000/api`;
      const url = (import.meta.env.VITE_API_URL || fallback).replace(/\\/$/,"") + "/telemetry/errors";
      if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
      else fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    } catch {}
  };
  const onError = (event) => send({title:event.message||"Unhandled browser error",type:event.error?.name||"Error",message:event.message||"Unhandled browser error",stack:event.error?.stack||"",level:"error"});
  const onRejection = (event) => { const reason=event.reason; send({title:reason?.message||String(reason||"Unhandled promise rejection"),type:reason?.name||"UnhandledRejection",message:reason?.message||String(reason||""),stack:reason?.stack||"",level:"error"}); };
  window.addEventListener("error",onError);
  window.addEventListener("unhandledrejection",onRejection);
  return ()=>{window.removeEventListener("error",onError);window.removeEventListener("unhandledrejection",onRejection);window[SENTINEL]=false;};
}
