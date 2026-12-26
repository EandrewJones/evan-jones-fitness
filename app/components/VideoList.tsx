import type { Video } from '~/lib/yoga'

/** Classes to follow, opened on YouTube. */
export default function VideoList({ videos }: { videos: Video[] }) {
    return videos.map(video => (
        <a
            key={video.url}
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="my-3 block border border-input bg-background p-3 text-sm transition-[border-color] hover:border-neon"
        >
            <b className="text-neon">▶ {video.title}</b>
            <span className="text-muted-foreground">
                {' '}
                · {video.minutes} min
                {video.by && ` · ${video.by}`}
                {video.note && (
                    <>
                        <br />
                        {video.note}
                    </>
                )}
            </span>
        </a>
    ))
}
