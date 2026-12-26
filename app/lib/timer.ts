// The workout's one countdown: a rest, or a timed hold. It lives outside React
// so it keeps running, and sounding, on every tab.
import { useSyncExternalStore } from 'react'
import { goCue, tickCue, unlockAudio } from './cues'

export interface Phase {
    kind: 'rest' | 'ready' | 'hold' | 'switch'
    seconds: number
}

export interface TimerView {
    kind: Phase['kind']
    /** Whole seconds left in this phase. */
    left: number
    seconds: number
}

const listeners = new Set<() => void>()
let phases: Phase[] = []
let endsAt = 0
let onDone: (() => void) | undefined
let view: TimerView | null = null
let interval: ReturnType<typeof setInterval> | undefined

function show(next: TimerView | null) {
    if (view?.kind === next?.kind && view?.left === next?.left) return
    view = next
    listeners.forEach(l => l())
}

function update() {
    // More than one phase may have ended while the phone slept.
    while (phases.length && Date.now() >= endsAt) {
        phases = phases.slice(1)
        goCue()
        if (phases.length) endsAt += phases[0].seconds * 1000
    }
    if (!phases.length) {
        const done = onDone
        stopTimer()
        done?.()
        return
    }
    const left = Math.ceil((endsAt - Date.now()) / 1000)
    if (left <= 3 && left !== view?.left) tickCue()
    show({ kind: phases[0].kind, seconds: phases[0].seconds, left })
}

function start(next: Phase[], done?: () => void) {
    stopTimer()
    unlockAudio()
    phases = next
    onDone = done
    endsAt = Date.now() + next[0].seconds * 1000
    interval = setInterval(update, 200)
    update()
}

export function stopTimer() {
    clearInterval(interval)
    phases = []
    onDone = undefined
    show(null)
}

export const startRest = (seconds: number, done?: () => void) =>
    start([{ kind: 'rest', seconds }], done)

export function extendRest(seconds: number) {
    endsAt += seconds * 1000
    phases = [{ kind: 'rest', seconds: phases[0].seconds + seconds }]
    update()
}

/** Counts in, then times one hold, or one per side. */
export function startHold(seconds: number, perSide: boolean, done: () => void) {
    const hold: Phase = { kind: 'hold', seconds }
    start(
        [
            { kind: 'ready', seconds: 5 },
            hold,
            ...(perSide ? [{ kind: 'switch' as const, seconds: 5 }, hold] : []),
        ],
        done
    )
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export const useTimer = () =>
    useSyncExternalStore(
        subscribe,
        () => view,
        () => null
    )

/** The time in whole seconds, ticking. */
export const useNow = () =>
    useSyncExternalStore(
        listener => {
            const id = setInterval(listener, 1000)
            return () => clearInterval(id)
        },
        () => Math.floor(Date.now() / 1000),
        () => 0
    )

export const clock = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
