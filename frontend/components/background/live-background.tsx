export function LiveBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#fecaca_0%,#fff7ed_35%,#f8fafc_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(15,23,42,0.05)_1px,transparent_1px),linear-gradient(300deg,rgba(15,23,42,0.05)_1px,transparent_1px)] bg-[length:80px_80px] opacity-40 motion-safe:animate-gridShift motion-reduce:animate-none" />
      <div className="absolute -left-16 top-20 h-72 w-72 rounded-full bg-red-400/30 blur-3xl motion-safe:animate-float motion-reduce:animate-none" />
      <div className="absolute right-10 top-40 hidden h-80 w-80 rounded-full bg-teal-300/35 blur-3xl motion-safe:animate-[float_13s_ease-in-out_infinite] motion-reduce:animate-none md:block" />
      <div className="absolute bottom-10 left-1/3 hidden h-64 w-64 rounded-full bg-orange-300/35 blur-3xl motion-safe:animate-[float_9s_ease-in-out_infinite] motion-reduce:animate-none md:block" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-white/70" />
    </div>
  );
}
