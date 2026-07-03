import { externalLinks } from '../lib/constants'

const youtubePreviews = [
  {
    id: 'tNNPr7QtXVI',
    title: 'Parenting with Purpose',
    description: 'A short highlight from her recent parenting and family advice series.',
  },
  {
    id: 'eN3j3rNPp7o',
    title: 'Wellness and Everyday Life',
    description: 'A peek into her thoughtful wellness content and daily routines.',
  },
]

export function Content() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-[2rem] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#9b4f7a]">
          Content
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#2a1a3e]">
          YouTube and social media hub.
        </h1>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.75rem] border border-black/5 bg-white/80 p-6">
            <h2 className="text-2xl font-semibold text-[#2a1a3e]">Video highlights</h2>
            <p className="mt-2 text-[#675a72]">
              Her YouTube channel, Instagram, and TikTok can all live here as the media hub.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={externalLinks.youtube}
                target="_blank"
                rel="noreferrer"
                className="book-btn book-btn-dark"
              >
                YouTube
              </a>
              <a
                href={externalLinks.instagram}
                target="_blank"
                rel="noreferrer"
                className="book-btn"
              >
                Instagram
              </a>
              <a
                href={externalLinks.tiktok}
                target="_blank"
                rel="noreferrer"
                className="book-btn"
              >
                TikTok
              </a>
            </div>
          </div>
          <div className="rounded-[1.75rem] border border-black/5 bg-white/80 p-6">
            <h2 className="text-2xl font-semibold text-[#2a1a3e]">Optional blog</h2>
            <p className="mt-2 text-[#675a72]">
              This section is ready for future Supabase posts if she wants to publish directly
              from the admin dashboard. We can also use it to feature author updates and content
              highlights.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-[1.75rem] border border-black/5 bg-white/80 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#9b4f7a]">
                YouTube previews
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#2a1a3e]">
                Latest videos from her channel
              </h2>
            </div>
            <a
              href={externalLinks.youtube}
              target="_blank"
              rel="noreferrer"
              className="book-btn book-btn-dark"
            >
              Watch content
            </a>
          </div>

          <div className="mt-8 youtube-showcase-grid youtube-showcase-grid--compact">
            <a
              href={`https://www.youtube.com/watch?v=${youtubePreviews[0].id}`}
              target="_blank"
              rel="noreferrer"
              className="youtube-featured-card"
            >
              <div className="youtube-featured-media">
                <img
                  src={`https://img.youtube.com/vi/${youtubePreviews[0].id}/hqdefault.jpg`}
                  alt={youtubePreviews[0].title}
                  className="youtube-featured-image"
                />
                <div className="youtube-play-badge">
                  <span>Watch now</span>
                </div>
              </div>
              <div className="youtube-featured-content">
                <p className="youtube-card-kicker">Featured video</p>
                <h3 className="youtube-card-title">{youtubePreviews[0].title}</h3>
                <p className="youtube-card-description">{youtubePreviews[0].description}</p>
                <div className="youtube-card-footer">
                  <span className="youtube-card-meta">YouTube preview</span>
                  <span className="youtube-link">Open video →</span>
                </div>
              </div>
            </a>

            <div className="youtube-card-stack">
              {youtubePreviews.slice(1).map((video) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="youtube-inline-card"
                >
                  <div className="youtube-inline-thumb">
                    <img
                      src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                      alt={video.title}
                      className="youtube-inline-thumb-image"
                    />
                    <span className="youtube-inline-play">Play</span>
                  </div>
                  <div className="youtube-inline-content">
                    <p className="youtube-card-kicker">Latest upload</p>
                    <h3 className="youtube-inline-title">{video.title}</h3>
                    <p className="youtube-inline-description">{video.description}</p>
                    <span className="youtube-link">Watch content →</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
