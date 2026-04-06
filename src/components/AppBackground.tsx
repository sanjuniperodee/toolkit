/** Декоративный фон: мягкие градиенты, без влияния на производительность. */
export function AppBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden
    >
      <div className="absolute -left-[30%] top-[-20%] h-[min(80vh,560px)] w-[min(90vw,720px)] rounded-full bg-[var(--glow-1)] opacity-40 blur-[120px]" />
      <div className="absolute -right-[20%] top-[30%] h-[min(60vh,480px)] w-[min(70vw,560px)] rounded-full bg-[var(--glow-2)] opacity-30 blur-[120px]" />
      <div className="absolute bottom-0 left-[20%] h-[40vh] w-[50vw] rounded-full bg-[var(--glow-3)] opacity-20 blur-[100px]" />
      <div
        className="absolute inset-0 opacity-[0.22] dark:opacity-[0.12]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
