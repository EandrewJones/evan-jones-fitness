// The rest countdown. It lives outside React so it keeps running, and beeps,
// on every tab.
import { useSyncExternalStore } from 'react'

const REST_MS = 60_000

const listeners = new Set<() => void>()
let endsAt: number | null = null
let secondsLeft: number | null = null
let interval: ReturnType<typeof setInterval> | undefined

function update() {
    if (endsAt !== null && Date.now() >= endsAt) {
        endsAt = null
        beep(2)
    }
    secondsLeft =
        endsAt === null ? null : Math.ceil((endsAt - Date.now()) / 1000)
    if (endsAt === null) {
        clearInterval(interval)
        interval = undefined
    } else {
        interval ??= setInterval(update, 250)
    }
    listeners.forEach(l => l())
}

/** Seconds of rest left, or null when not resting. */
export function useRest() {
    return useSyncExternalStore(
        listener => {
            listeners.add(listener)
            return () => listeners.delete(listener)
        },
        () => secondsLeft,
        () => null
    )
}

export function startRest() {
    unlockAudio()
    navigator.wakeLock?.request('screen').catch(() => {})
    endsAt = Date.now() + REST_MS
    update()
}

export function skipRest() {
    endsAt = null
    update()
}

/* ---------- sound ---------- */

let audio: AudioContext | undefined

// Phones only allow sound that starts from a tap.
function unlockAudio() {
    try {
        audio ??= new AudioContext()
        if (audio.state === 'suspended') void audio.resume()
    } catch {
        // No audio: the countdown still shows.
    }
}

function beep(times: number) {
    unlockAudio()
    if (audio) {
        for (let i = 0; i < times; i++) {
            const t = audio.currentTime + i * 0.3
            const osc = audio.createOscillator()
            const gain = audio.createGain()
            osc.frequency.value = 880
            osc.connect(gain).connect(audio.destination)
            gain.gain.setValueAtTime(0.3, t)
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
            osc.start(t)
            osc.stop(t + 0.26)
        }
    }
    navigator.vibrate?.(250)
}
