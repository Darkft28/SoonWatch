import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

// ─── Animation variants ────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

// ─── Fake poster cards for hero background ────────────────────────────────

interface PosterCardProps {
  gradient: string;
  rotate: number;
  x: string;
  y: string;
  scale?: number;
  delay?: number;
}

const POSTERS: PosterCardProps[] = [
  { gradient: 'from-violet-900 via-purple-800 to-indigo-900', rotate: -8,  x: '-62%', y: '-12%', scale: 0.88, delay: 0 },
  { gradient: 'from-rose-900 via-pink-800 to-fuchsia-900',    rotate: 4,   x: '55%',  y: '-18%', scale: 0.92, delay: 0.08 },
  { gradient: 'from-blue-950 via-cyan-900 to-teal-900',       rotate: -4,  x: '-70%', y: '42%',  scale: 0.85, delay: 0.16 },
  { gradient: 'from-amber-900 via-orange-800 to-red-900',     rotate: 7,   x: '60%',  y: '38%',  scale: 0.9,  delay: 0.24 },
  { gradient: 'from-emerald-900 via-green-800 to-teal-800',   rotate: -2,  x: '-15%', y: '-55%', scale: 0.78, delay: 0.1 },
  { gradient: 'from-sky-900 via-blue-800 to-violet-900',      rotate: 5,   x: '18%',  y: '58%',  scale: 0.82, delay: 0.2 },
];

function PosterCard({ gradient, rotate, x, y, scale = 1, delay = 0 }: PosterCardProps) {
  return (
    <motion.div
      className={`absolute w-32 h-48 md:w-40 md:h-60 rounded-xl bg-gradient-to-br ${gradient} opacity-30 pointer-events-none`}
      style={{ left: '50%', top: '50%', translateX: x, translateY: y, rotate, scale }}
      initial={{ opacity: 0, scale: (scale ?? 1) * 0.85 }}
      animate={{ opacity: 0.28, scale }}
      transition={{ duration: 1.1, ease: 'easeOut', delay }}
    >
      {/* Simulated poster shine */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/10 via-transparent to-transparent" />
      <div className="absolute bottom-3 left-3 right-3 h-1.5 bg-white/10 rounded-full" />
      <div className="absolute bottom-6 left-3 right-6 h-1 bg-white/6 rounded-full" />
    </motion.div>
  );
}

// ─── Features data ────────────────────────────────────────────────────────

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: '📋',
    title: 'Ma Liste',
    description: 'Organise tes films et séries en dossiers, filtre par genre, statut ou note.',
  },
  {
    icon: '🎬',
    title: 'Découvrir',
    description: 'Explore les tendances et nouveautés. Des centaines de films à portée de scroll.',
  },
  {
    icon: '❤️',
    title: 'Pour toi',
    description: 'Swipe comme sur Tinder. Like pour ajouter, passe pour ne plus jamais revoir.',
  },
];

// ─── Stats data ───────────────────────────────────────────────────────────

const STATS = [
  { value: '500+', label: 'Sources TMDB' },
  { value: '∞',    label: 'Films disponibles' },
  { value: '100%', label: 'Gratuit' },
];

// ─── Main component ───────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#08080f] text-white overflow-x-hidden">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center overflow-hidden">

        {/* Poster background */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {POSTERS.map((p, i) => (
            <PosterCard key={i} {...p} />
          ))}
          {/* Radial overlay to keep text readable */}
          <div className="absolute inset-0 bg-radial-hero" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08080f]/60 via-transparent to-[#08080f]" />
        </div>

        {/* Content */}
        <motion.div
          className="relative z-10 flex flex-col items-center gap-6 max-w-2xl mx-auto"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div variants={fadeUp} custom={0}>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border border-white/10 bg-white/5 backdrop-blur text-[#a78bfa]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc] animate-pulse" />
              Gratuit &amp; Open Source
            </span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.1] tracking-tight"
            variants={fadeUp}
            custom={0.05}
          >
            Ne rate plus jamais{' '}
            <span className="text-[#7c5cfc]">un film</span>{' '}
            à voir
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-base sm:text-lg text-[#8b8b9e] max-w-lg leading-relaxed"
            variants={fadeUp}
            custom={0.1}
          >
            SoonWatch organise ta watchlist, te fait découvrir de nouveaux films et mémorise tes préférences.
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex flex-col sm:flex-row items-center gap-3 mt-2 w-full sm:w-auto"
            variants={fadeUp}
            custom={0.15}
          >
            <Link
              to="/register"
              className="w-full sm:w-auto px-7 py-3 rounded-xl font-semibold text-sm bg-[#7c5cfc] hover:bg-[#6d4ef0] active:scale-95 transition-all duration-150 shadow-lg shadow-[#7c5cfc]/25 text-white text-center"
            >
              Commencer gratuitement
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-7 py-3 rounded-xl font-semibold text-sm border border-white/10 bg-white/5 hover:bg-white/10 active:scale-95 backdrop-blur transition-all duration-150 text-white text-center"
            >
              Se connecter
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[#8b8b9e]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
          aria-hidden="true"
        >
          <span className="text-xs tracking-widest uppercase font-medium">Découvrir</span>
          <motion.div
            className="w-px h-8 bg-gradient-to-b from-[#8b8b9e] to-transparent"
            animate={{ scaleY: [1, 0.4, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          />
        </motion.div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────── */}
      <section className="relative px-4 py-24 max-w-5xl mx-auto" aria-label="Fonctionnalités">
        <motion.div
          className="text-center mb-14"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerContainer}
        >
          <motion.p
            className="text-xs font-semibold uppercase tracking-widest text-[#7c5cfc] mb-3"
            variants={fadeUp}
          >
            Tout ce dont tu as besoin
          </motion.p>
          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold"
            variants={fadeUp}
          >
            Conçu pour les vrais cinéphiles
          </motion.h2>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={staggerContainer}
        >
          {FEATURES.map((f) => (
            <motion.article
              key={f.title}
              className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 flex flex-col gap-4 overflow-hidden group hover:border-[#7c5cfc]/40 transition-colors duration-300"
              variants={cardVariant}
            >
              {/* Subtle glow on hover */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: 'radial-gradient(circle at 30% 20%, rgba(124,92,252,0.08) 0%, transparent 70%)' }}
                aria-hidden="true"
              />

              <span className="text-3xl leading-none" role="img" aria-hidden="true">{f.icon}</span>

              <div className="flex flex-col gap-1.5">
                <h3 className="font-semibold text-base text-white">{f.title}</h3>
                <p className="text-sm text-[#8b8b9e] leading-relaxed">{f.description}</p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────── */}
      <section
        className="relative px-4 py-20 overflow-hidden"
        aria-label="Chiffres clés"
      >
        {/* Background band */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#7c5cfc]/5 via-[#7c5cfc]/10 to-[#7c5cfc]/5 border-y border-white/5" aria-hidden="true" />

        <motion.div
          className="relative max-w-4xl mx-auto grid grid-cols-3 gap-4 sm:gap-8 text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={staggerContainer}
        >
          {STATS.map((s) => (
            <motion.div
              key={s.label}
              className="flex flex-col items-center gap-2"
              variants={cardVariant}
            >
              <span className="text-3xl sm:text-5xl font-extrabold text-[#7c5cfc] tabular-nums">
                {s.value}
              </span>
              <span className="text-xs sm:text-sm text-[#8b8b9e] font-medium">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────── */}
      <section className="px-4 py-28 text-center">
        <motion.div
          className="max-w-xl mx-auto flex flex-col items-center gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={staggerContainer}
        >
          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight"
            variants={fadeUp}
          >
            Prêt à ne plus jamais oublier{' '}
            <span className="text-[#7c5cfc]">un film</span>&nbsp;?
          </motion.h2>
          <motion.p
            className="text-sm sm:text-base text-[#8b8b9e]"
            variants={fadeUp}
          >
            Rejoins SoonWatch gratuitement et commence à construire ta liste dès maintenant.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm bg-[#7c5cfc] hover:bg-[#6d4ef0] active:scale-95 transition-all duration-150 shadow-xl shadow-[#7c5cfc]/30 text-white"
            >
              Créer mon compte gratuitement
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 px-4 py-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8b8b9e]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-white">SoonWatch</span>
            <span>—</span>
            <span>
              Propulsé par{' '}
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a78bfa] hover:underline"
              >
                TMDB
              </a>
            </span>
          </div>

          <nav className="flex items-center gap-5" aria-label="Liens du footer">
            <Link to="/login" className="hover:text-white transition-colors duration-150">
              Se connecter
            </Link>
            <Link to="/register" className="hover:text-white transition-colors duration-150">
              Créer un compte
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
