// Recibe los avisos del panel. No guarda páginas ni datos en el dispositivo.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* aviso sin datos legibles */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || "Nueva solicitud", {
      body: d.texto || "Abre tu panel para verla.",
      icon: "/panel-192.png",
      badge: "/panel-badge.png",
      tag: d.id || "prueba",
      lang: "es",
      data: { id: d.id || "" },
    }),
    self.clients.matchAll({ type: "window" }).then((l) => l.forEach((c) => c.postMessage({ nueva: true }))),
  ]));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const id = e.notification.data?.id || "";
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(async (l) => {
    if (l.length) {
      l[0].postMessage({ abrir: id });
      return l[0].focus();
    }
    return self.clients.openWindow("/dashboard.html" + (id ? "#lead=" + encodeURIComponent(id) : ""));
  }));
});
