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

self.addEventListener('push', event => event.waitUntil(show(event.data.json())))

async function show({ title, body, url, kind, keep }) {
    const isFood = tag => ['breakfast', 'lunch', 'water'].includes(tag)
    // A dot on the app icon while a workout is owed; food doesn't change it.
    const owed = ['start', 'last', 'missed'].includes(kind)
    const badge = isFood(kind)
        ? undefined
        : owed
          ? self.navigator.setAppBadge?.(1)
          : self.navigator.clearAppBadge?.()
    // Clear the day's earlier ones about the same thing, so they don't pile
    // up. Closing them rather than reusing one tag means every message alerts
    // as a new one.
    if (!keep) {
        const shown = await self.registration
            .getNotifications()
            .catch(() => [])
        for (const old of shown) {
            const related = isFood(old.tag) === isFood(kind)
            if (related && old.tag !== 'recap') old.close()
        }
    }
    await self.registration.showNotification(title, {
        body,
        tag: kind,
        renotify: true,
        icon: '/icon-192.png',
        // Android's status bar uses only its outline.
        badge: '/badge-96.png',
        data: { url },
    })
    await badge?.catch(() => {})
}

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
