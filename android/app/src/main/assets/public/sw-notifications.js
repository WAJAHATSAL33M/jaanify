/* global self, clients */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification && event.notification.data ? event.notification.data : {};
  const action = event.action || "open";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          return client.focus().then((focused) => {
            focused?.postMessage({
              type: "JAANIFY_NOTIFICATION_CLICK",
              action,
              target: data.target || null,
            });
            return focused;
          });
        }
      }
      if (clients.openWindow) {
        return clients.openWindow("/");
      }
      return undefined;
    })
  );
});
