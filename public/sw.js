// Opens the app offline and shows push notifications. The build fills in the
// two placeholders (react-router.config.ts).
const CACHE = 'app-__VERSION__'
const FILES = ['/*__FILES__*/']

self.addEventListener('install', event => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then(cache => cache.addAll(FILES))
            .then(() => self.skipWaiting())
    )
})

self.addEventListener('activate', event => {
    event.waitUntil(
        caches
            .keys()
            .then(keys =>
                Promise.all(
                    keys.filter(k => k !== CACHE).map(k => caches.delete(k))
                )
            )
            .then(() => self.clients.claim())
    )
})

self.addEventListener('fetch', event => {
    const { request } = event
    const url = new URL(request.url)
    if (
        request.method !== 'GET' ||
        url.origin !== location.origin ||
        url.pathname.startsWith('/api/')
    ) {
        return
    }
    // Pages: the latest version if the network answers within 3 seconds.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request, { signal: AbortSignal.timeout(3000) }).catch(() =>
                caches.match('/')
            )
        )
        return
    }
    event.respondWith(
        caches.match(request).then(cached => cached ?? fetch(request))
    )
})

self.addEventListener('push', event => {
    const { title, body, url, kind } = event.data.json()
    // A dot on the app icon while a workout is owed.
    const owed = ['start', 'last', 'missed'].includes(kind)
    const badge = owed
        ? self.navigator.setAppBadge?.(1)
        : self.navigator.clearAppBadge?.()
    event.waitUntil(
        Promise.all([
            self.registration.showNotification(title, {
                body,
                // Each replaces the day's earlier ones instead of piling up.
                tag: kind === 'recap' ? 'recap' : 'today',
                renotify: true,
                icon: '/apple-touch-icon.png',
                data: { url },
            }),
            badge?.catch(() => {}),
        ])
    )
})

self.addEventListener('notificationclick', event => {
    event.notification.close()
    const { url } = event.notification.data
    event.waitUntil(
        self.clients
            .matchAll({ type: 'window', includeUncontrolled: true })
            .then(async ([client]) => {
                if (!client) return self.clients.openWindow(url)
                await client.focus()
                // Don't pull someone out of a workout.
                if (new URL(client.url).pathname !== '/workout') {
                    await client.navigate(url)
                }
            })
    )
})
