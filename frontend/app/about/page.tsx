export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/30 bg-white/85 p-8 shadow-glass backdrop-blur-xl">
        <h1 className="text-3xl font-black text-slate-900">About HemoLink</h1>
        <p className="mt-4 text-slate-700">
          HemoLink is a full-stack blood donation and blood bank management system
          designed to improve visibility, speed, and data integrity across donor
          operations, hospital requests, and blood inventory monitoring.
        </p>
        <p className="mt-4 text-slate-700">
          The platform is built with Next.js, NestJS, MySQL, Prisma, and Socket.IO
          to provide role-based access control, real-time alerts, expiry tracking,
          and centralized reporting for informed operational decisions.
        </p>
      </div>
    </div>
  );
}
