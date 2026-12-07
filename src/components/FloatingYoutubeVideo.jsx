import { useState } from 'react';
import { X } from 'lucide-react';
import useSiteSettings from '../hooks/useSiteSettings';

function getYouTubeVideoId(input) {
  if (!input) return '';
  try {
    const url = new URL(input);
    const hostname = url.hostname.toLowerCase();
    if (hostname === 'youtu.be' || hostname === 'www.youtu.be') {
      return url.pathname.slice(1).split('/')[0];
    }
    if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(hostname)) {
      return '';
    }
    if (url.pathname === '/watch') return url.searchParams.get('v') || '';
    return url.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/)?.[1] || '';
  } catch {
    return '';
  }
}

export default function FloatingYoutubeVideo() {
  const { youtubeUrl } = useSiteSettings();
  const [dismissed, setDismissed] = useState(false);
  const videoId = getYouTubeVideoId(youtubeUrl);

  if (!videoId || dismissed) return null;

  return (
    <aside
      aria-label="Video destacado"
      className="fixed bottom-44 right-4 z-[70] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/20 bg-slate-950 shadow-2xl"
    >
      <div className="flex items-center justify-between px-3 py-2 text-xs font-bold text-white">
        <span>Video destacado</span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Cerrar video"
          title="Cerrar video"
          className="rounded-md p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <X size={17} />
        </button>
      </div>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&controls=1&rel=0`}
        title="Video destacado de OneRed"
        allow="autoplay; encrypted-media; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="aspect-video w-full border-0"
      />
    </aside>
  );
}
