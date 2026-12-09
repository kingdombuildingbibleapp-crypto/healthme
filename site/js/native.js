/* Runs first. Inside the HealthyScan iPhone app (Capacitor), pages load from the app bundle, so server
   calls go to https://healthyscan.net, and a few web-only things are switched off. */
(() => {
  const C = window.Capacitor;
  const native = !!(C && typeof C.isNativePlatform === "function" && C.isNativePlatform());
  window.HS_NATIVE = native;
  window.HS_PLATFORM = native ? (C.getPlatform ? C.getPlatform() : "ios") : "web";
  window.HS_API = native ? "https://healthyscan.net" : "";
  if (native) document.documentElement.classList.add("native");
})();
