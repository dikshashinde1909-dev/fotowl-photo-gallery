import { useUserStore } from '../store/useUserStore';
import Gallery from './Gallery';
import Feed from './Feed';
import ImageModal from './ImageModal';

export default function Layout() {
  const user = useUserStore();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-dark-border bg-dark-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 md:px-6">
          <div>
            <h1 className="font-display text-lg font-semibold tracking-tight text-paper">
              Contact <span className="text-safelight">Sheet</span>
            </h1>
            <p className="font-mono text-[11px] text-paper/40">real-time gallery interactions</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-dark-border bg-dark-surface px-3 py-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: user.color }} />
            <span className="font-mono text-xs text-paper/70">{user.name}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 md:px-6 lg:grid-cols-[1fr_340px]">
        <section aria-label="Gallery">
          <Gallery />
        </section>
        <aside aria-label="Live activity feed" className="lg:sticky lg:top-[76px] lg:h-[calc(100vh-96px)]">
          <Feed />
        </aside>
      </main>

      <ImageModal />
    </div>
  );
}
