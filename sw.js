self.addEventListener("install", event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", event => { event.waitUntil(clients.claim()); });

self.addEventListener("push", event => {
  event.waitUntil((async () => {
    let data = {};
    try {
      data = event.data ? event.data.json() : {};
    } catch (_) {
      data = { body: event.data ? event.data.text() : "تم تحديث حالة طلبك." };
    }

    const openWindows = await clients.matchAll({ type: "window", includeUncontrolled: true });
    if (openWindows.some(client => client.visibilityState === "visible")) return;

    await self.registration.showNotification(data.title || "WASL | تحديث طلبك", {
      body: data.body || "تم تحديث حالة طلبك.",
      icon: data.icon || "https://honorx8apro-ai.github.io/WASL/wasl-icon.svg",
      badge: data.badge || "https://honorx8apro-ai.github.io/WASL/wasl-icon.svg",
      tag: data.tag || "wasl-order-update",
      renotify: true,
      vibrate: data.vibrate || [250, 120, 250, 120, 350],
      data: { url: data.url || "https://honorx8apro-ai.github.io/WASL/" }
    });
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = event.notification.data && event.notification.data.url
    ? event.notification.data.url
    : "https://honorx8apro-ai.github.io/WASL/";

  event.waitUntil((async () => {
    const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of list) {
      if ("focus" in client) {
        if (client.url !== target && "navigate" in client) await client.navigate(target);
        return client.focus();
      }
    }
    return clients.openWindow(target);
  })());
});
