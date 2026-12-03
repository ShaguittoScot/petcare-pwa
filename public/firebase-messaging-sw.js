/*
 * Service Worker dedicado exclusivamente a notificaciones Push en segundo plano (FCM).
 * Se registra bajo el scope aislado '/firebase-cloud-messaging-push-scope' para no
 * interferir con el Angular Service Worker (ngsw-worker.js) que controla '/'.
 */

self.addEventListener('push', (event) => {
  if (!event.data) {
    return;
  }

  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { notification: { title: 'PetCare', body: event.data.text() } };
  }

  const notification = payload.notification || {};
  const data = payload.data || {};
  const fcmOptions = payload.fcmOptions || {};

  const title = notification.title || data.title || 'PetCare';
  const body = notification.body || data.body || 'Tienes un aviso nuevo en PetCare.';
  const rawUrl = data.url || fcmOptions.link || notification.click_action || '/recordatorios';
  const targetUrl =
    typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')
      ? rawUrl
      : '/recordatorios';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: notification.icon || '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
      data: { url: targetUrl },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawUrl = event.notification?.data?.url;
  const targetPath =
    typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')
      ? rawUrl
      : '/recordatorios';
  const fullUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client) {
            return client.navigate(fullUrl).then((navigated) => (navigated || client).focus());
          }
          return client.focus();
        }
      }
      return self.clients.openWindow(fullUrl);
    }),
  );
});
