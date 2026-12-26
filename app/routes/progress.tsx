import { RiDeleteBinLine } from '@remixicon/react'
import { useRef } from 'react'
import { toast } from 'sonner'
import { Card, Chips, Dim, Tap } from '~/components/kit'
import { MOVES, type Move } from '~/lib/moves'
import { deleteSession, importBackup, useStore, useToday } from '~/lib/store'
import {
    fitsEquipment,
    lastDone,
    levelOf,
    niceDate,
    parseBackup,
    TYPES,
    weekCount,
    type Session,
} from '~/lib/training'

export default function Progress() {
    const { prefs, log } = useStore()
    const today = useToday()
    const moves = MOVES.filter(
        m => fitsEquipment(prefs, m) || lastDone(log, m.id)
    )
    return (
        <>
            <h1 className="text-2xl font-semibold">Progress</h1>
            <Dim>
                {log.length} sessions logged · {weekCount(log, today)} this week
            </Dim>
            <Card title="Strength">
                {moves.map(move => (
                    <MoveProgress key={move.id} move={move} />
                ))}
                <Dim>
                    Lines show total reps (or seconds) per session, last 12
                    sessions.
                </Dim>
            </Card>
            <Card title="Recent sessions">
                {log.length === 0 && <Dim>Nothing yet.</Dim>}
                <ul>
                    {log
                        .slice(-20)
                        .toReversed()
                        .map(session => (
                            <SessionRow key={session.id} session={session} />
                        ))}
                </ul>
            </Card>
            <Backup />
        </>
    )
}

function MoveProgress({ move }: { move: Move }) {
    const { prefs, log } = useStore()
    const level = levelOf(prefs, move)
    const last = lastDone(log, move.id)
    const totals = log
        .flatMap(s => s.items ?? [])
        .filter(i => i.id === move.id)
        .map(i => i.sets.reduce((a, b) => a + b, 0))
    return (
        <div className="flex items-center gap-3 border-t py-3 first-of-type:border-t-0 first-of-type:pt-0">
            <div className="flex-1 text-sm text-muted-foreground">
                {move.label} · level {level + 1} of {move.levels.length}
                <div className="font-semibold text-foreground">
                    {move.levels[level].name}
                </div>
                {last
                    ? `Last: ${last.item.sets.join(', ')} ${move.levels[last.item.level]?.unit ?? ''}${last.item.w ? ` @ ${last.item.w} kg` : ''} · ${niceDate(last.date)}`
                    : 'No sets logged yet'}
            </div>
            <Spark values={totals.slice(-12)} />
        </div>
    )
}

function Spark({ values }: { values: number[] }) {
    if (values.length < 2) return null
    const min = Math.min(...values)
    const range = Math.max(...values) - min || 1
    const points = values.map((v, i) => {
        const x = 3 + (i * 94) / (values.length - 1)
        const y = 26 - ((v - min) * 22) / range
        return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    return (
        <svg width="100" height="30" className="shrink-0" aria-hidden>
            <polyline
                fill="none"
                stroke="var(--neon)"
                strokeWidth="2"
                points={points.join(' ')}
            />
        </svg>
    )
}

function describe(s: Session) {
    const parts =
        s.type === 'strength'
            ? [`${s.items?.length ?? 0} movements`, s.flare && 'flare']
            : [`${s.minutes} min`, s.meters && `${s.meters} m`]
    if (s.planned) parts.push(`instead of ${TYPES[s.planned].toLowerCase()}`)
    return parts.filter(Boolean).join(' · ')
}

function SessionRow({ session }: { session: Session }) {
    return (
        <li className="flex items-center gap-3 border-t py-2 text-sm first:border-t-0">
            <div className="flex-1">
                {niceDate(session.date)} · {TYPES[session.type]}
                <div className="text-muted-foreground">{describe(session)}</div>
            </div>
            <Tap
                aria-label={`Delete ${TYPES[session.type]}, ${niceDate(session.date)}`}
                onClick={() => {
                    if (confirm('Delete this session from your history?')) {
                        deleteSession(session.id)
                    }
                }}
            >
                <RiDeleteBinLine />
            </Tap>
        </li>
    )
}

function Backup() {
    const { prefs, log } = useStore()
    const today = useToday()
    const input = useRef<HTMLInputElement>(null)

    function download() {
        const blob = new Blob([JSON.stringify({ prefs, log }, null, 1)], {
            type: 'application/json',
        })
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `training-log-${today}.json`
        a.click()
        URL.revokeObjectURL(a.href)
    }

    async function upload(file: File) {
        try {
            const backup = parseBackup(await file.text())
            importBackup(backup)
            toast(`Imported ${backup.log.length} sessions`)
        } catch {
            toast('That file is not a training log')
        }
    }

    return (
        <Card title="Backup">
            <Dim className="mt-0 mb-3">
                Your log is saved to your account. Import adds sessions from a
                file, including one exported from the original mock, and
                replaces your settings.
            </Dim>
            <Chips>
                <Tap onClick={download}>Export</Tap>
                <Tap onClick={() => input.current?.click()}>Import</Tap>
                <input
                    ref={input}
                    type="file"
                    accept="application/json,.json"
                    hidden
                    onChange={e => {
                        const file = e.target.files?.[0]
                        e.target.value = ''
                        if (file) void upload(file)
                    }}
                />
            </Chips>
        </Card>
    )
}
