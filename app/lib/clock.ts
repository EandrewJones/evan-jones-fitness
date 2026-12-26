// The rest countdown and rowing timer. They live outside React so they keep
// running, and beeping, on every tab.
import { useSyncExternalStore } from 'react'
import type { Phase } from './training'

export type RowType = 'easy' | 'intervals' | 'sprints'

export interface Timer {
    kind: RowType
    status: 'running' | 'paused' | 'done'
    /** Empty for an easy row, which counts up. */
    phases: Phase[]
    index: number
    /** Running: when the phase ends, or when an easy row started. */
    at: number
    /** Paused: ms left in the phase, or ms rowed so far. */
    held: number
    targetMs: number
    beeped: boolean
}

interface Clock {
    now: number
    restEndsAt: number | null
    timer: Timer | null
}

const IDLE: Clock = { now: 0, restEndsAt: null, timer: null }
const listeners = new Set<() => void>()
let clock = IDLE
let interval: ReturnType<typeof setInterval> | undefined

function set(patch: Partial<Clock>) {
    clock = { ...clock, now: Date.now(), ...patch }
    const active =
        clock.restEndsAt !== null || clock.timer?.status === 'running'
    if (active) interval ??= setInterval(tick, 250)
    else {
        clearInterval(interval)
        interval = undefined
    }
    listeners.forEach(l => l())
}

export function useClock() {
    return useSyncExternalStore(
        listener => {
            listeners.add(listener)
            return () => listeners.delete(listener)
        },
        () => clock,
        () => IDLE
    )
}

/** An easy row's ms so far, or ms left in the current phase. */
export function timerMs(timer: Timer, now: number) {
    if (timer.status === 'done') return 0
    if (timer.status === 'paused') return timer.held
    return timer.kind === 'easy' ? now - timer.at : timer.at - now
}

export function formatMs(ms: number, countingUp = false) {
    const round = countingUp ? Math.floor : Math.ceil
    const s = Math.max(0, round(ms / 1000))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Moves a running timer past every phase that has ended by `now`. */
export function advance(timer: Timer, now: number): Timer {
    if (timer.status !== 'running') return timer
    if (timer.kind === 'easy') {
        return !timer.beeped && now - timer.at >= timer.targetMs
            ? { ...timer, beeped: true }
            : timer
    }
    let { index, at } = timer
    while (now >= at) {
        index++
        if (index >= timer.phases.length) return { ...timer, status: 'done' }
        at += timer.phases[index].seconds * 1000
    }
    return index === timer.index ? timer : { ...timer, index, at }
}

function tick() {
    const now = Date.now()
    let { restEndsAt } = clock
    if (restEndsAt !== null && now >= restEndsAt) {
        restEndsAt = null
        beep(2)
    }
    const timer = clock.timer && advance(clock.timer, now)
    if (timer && timer !== clock.timer) {
        if (timer.status === 'done' || timer.kind === 'easy') beep(3)
        else beep(timer.phases[timer.index].kind === 'hard' ? 2 : 1)
    }
    set({ now, restEndsAt, timer })
}

export function startRest() {
    keepAwake()
    unlockAudio()
    set({ restEndsAt: Date.now() + 60_000 })
}
export const skipRest = () => set({ restEndsAt: null })

export function startTimer(kind: RowType, phases: Phase[], targetMs: number) {
    keepAwake()
    beep(1)
    const now = Date.now()
    set({
        timer: {
            kind,
            phases,
            targetMs,
            status: 'running',
            index: 0,
            at: kind === 'easy' ? now : now + phases[0].seconds * 1000,
            held: 0,
            beeped: false,
        },
    })
}

export function pauseTimer() {
    const { timer } = clock
    if (timer?.status !== 'running') return
    set({
        timer: {
            ...timer,
            status: 'paused',
            held: timerMs(timer, Date.now()),
        },
    })
}

export function resumeTimer() {
    const { timer } = clock
    if (timer?.status !== 'paused') return
    keepAwake()
    unlockAudio()
    const now = Date.now()
    set({
        timer: {
            ...timer,
            status: 'running',
            at: timer.kind === 'easy' ? now - timer.held : now + timer.held,
        },
    })
}

export function setTimerTarget(targetMs: number) {
    if (clock.timer) {
        set({ timer: { ...clock.timer, targetMs, beeped: false } })
    }
}
export const resetTimer = () => set({ timer: null })

/* ---------- sound and screen ---------- */

let audio: AudioContext | undefined

// Phones only allow sound that starts from a tap.
function unlockAudio() {
    try {
        audio ??= new AudioContext()
        if (audio.state === 'suspended') void audio.resume()
    } catch {
        // No audio: timers still show.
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

function keepAwake() {
    navigator.wakeLock?.request('screen').catch(() => {})
}

// The system drops the wake lock when the app is hidden.
if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && clock.timer?.status === 'running') keepAwake()
    })
}
