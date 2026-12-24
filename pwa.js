let offlineStatus = "Для офлайн-режима открой приложение по HTTPS.";
function showOffline() {
  const el = document.getElementById("offlineStatus");
  if (el) el.textContent = offlineStatus;
}
async function setupOffline() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  try {
    offlineStatus = "Загружаем задания для работы без сети…";
    showOffline();
    const r = await navigator.serviceWorker.register("./sw.js", {
      scope: "./",
      updateViaCache: "none",
    });
    const check = () => {
      if (r.waiting && navigator.serviceWorker.controller) {
        offlineStatus =
          "Обновление готово. Закрой все окна «Ясно» и открой снова.";
        showOffline();
      }
    };
    r.addEventListener("updatefound", () =>
      r.installing?.addEventListener("statechange", check),
    );
    await navigator.serviceWorker.ready;
    offlineStatus = "Готово к работе без интернета · 792 задания";
    showOffline();
    check();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && navigator.onLine) r.update().catch(() => {});
    });
  } catch {
    offlineStatus =
      "Не удалось подготовить офлайн-режим. Открой сайт снова при наличии сети.";
    showOffline();
  }
}
setupOffline();
