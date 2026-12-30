const NAV = [
  ['cari', 'Cari'],
  ['bandingkan', 'Bandingkan'],
  ['tren', 'Tren'],
  ['sekolah', 'Kuota sekolah'],
  ['aturan-provinsi', 'Aturan provinsi'],
  ['jadwal', 'Jadwal'],
  ['tentang-data', 'Tentang data'],
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-ink/10 bg-tint/90 backdrop-blur-md">
      <div className="container-x flex h-full items-center justify-between gap-6">
        <a href="#top" className="flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
          <span className="size-3 rounded-[2px] bg-accent" aria-hidden="true" />
          Banding Prodi SNBP
        </a>
        <nav aria-label="Navigasi halaman" className="scroll-x -mr-2 min-w-0">
          <ul className="flex items-center">
            {NAV.map(([id, label], i) => (
              <li key={id} className={i > 1 ? (i > 4 ? 'hidden xl:block' : 'hidden md:block') : undefined}>
                <a
                  href={`#${id}`}
                  className="block rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
