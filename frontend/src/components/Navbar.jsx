function Navbar({ appName = 'AI Secure Data Intelligence Platform' }) {
  return (
    <header className="sticky top-0 z-30">
      <nav className="rounded-2xl border border-slate-700/70 bg-slate-900/55 px-5 py-4 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.95)] backdrop-blur-xl transition-all duration-300">
        <div className="flex items-center justify-start">
          <p className="text-sm font-semibold tracking-[0.03em] text-slate-100 sm:text-base">
            {appName}
          </p>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
