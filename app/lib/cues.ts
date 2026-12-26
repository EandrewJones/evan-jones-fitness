// Sound, vibration, speech and keeping the screen on.

let audio: AudioContext | undefined

/** Call from a tap: phones only allow sound that starts from one. */
export function unlockAudio() {
    try {
        audio ??= new AudioContext()
        if (audio.state === 'suspended') void audio.resume()
    } catch {
        // No audio: the timers still show.
    }
}

function tone(frequency: number, seconds: number, delay = 0) {
    if (!audio) return
    const t = audio.currentTime + delay
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = frequency
    osc.connect(gain).connect(audio.destination)
    gain.gain.setValueAtTime(0.3, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds)
    osc.start(t)
    osc.stop(t + seconds)
}

const buzz = (pattern: number | number[]) => navigator.vibrate?.(pattern)

/** Three, two, one. */
export const tickCue = () => tone(660, 0.1)
export function goCue() {
    tone(880, 0.18)
    tone(1175, 0.35, 0.2)
    buzz([120, 80, 250])
}
export function doneCue() {
    tone(1175, 0.12)
    buzz(40)
}

export function speak(text: string) {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    speechSynthesis.speak(new SpeechSynthesisUtterance(text))
}

/** Holds the screen on until the returned function is called. */
export function keepAwake() {
    let lock: WakeLockSentinel | undefined
    let released = false
    async function request() {
        if (document.hidden) return
        try {
            lock = await navigator.wakeLock?.request('screen')
            if (released) void lock?.release()
        } catch {
            // Low battery or unsupported.
        }
    }
    void request()
    // The system drops the lock whenever the app is hidden.
    document.addEventListener('visibilitychange', request)
    return () => {
        released = true
        document.removeEventListener('visibilitychange', request)
        void lock?.release()
    }
}
