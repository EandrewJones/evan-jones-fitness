// Turning push notifications on and off for this device.
import { api } from './store'

export type PushStatus = 'unsupported' | 'install' | 'blocked' | 'off' | 'on'

export async function pushStatus(): Promise<PushStatus> {
    if (!('PushManager' in window) || !('serviceWorker' in navigator)) {
        // iPhones allow push only for apps on the Home Screen.
        const apple = /iPhone|iPad/.test(navigator.userAgent)
        const installed = matchMedia('(display-mode: standalone)').matches
        return apple && !installed ? 'install' : 'unsupported'
    }
    if (Notification.permission === 'denied') return 'blocked'
    const registration = await navigator.serviceWorker.getRegistration()
    return (await registration?.pushManager.getSubscription()) ? 'on' : 'off'
}

export async function enablePush(): Promise<PushStatus> {
    // First, while the tap still counts as the reason for the prompt.
    if ((await Notification.requestPermission()) !== 'granted') {
        return pushStatus()
    }
    const { key } = await api('GET', 'push')
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: key,
    })
    const { endpoint, keys } = subscription.toJSON()
    await api('PUT', 'push', { endpoint, ...keys })
    return 'on'
}

export async function disablePush(): Promise<PushStatus> {
    const registration = await navigator.serviceWorker?.getRegistration()
    const subscription = await registration?.pushManager?.getSubscription()
    if (subscription) {
        await api('DELETE', 'push', { endpoint: subscription.endpoint })
        await subscription.unsubscribe()
    }
    return 'off'
}

/** Resolves to how many messages are coming; 0 if none got through. */
export async function testPush() {
    const { messages } = await api('POST', 'push/test')
    return messages as number
}
