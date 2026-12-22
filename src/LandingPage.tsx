
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  FileSearch,
  GraduationCap,
  Layers3,
  Menu,
  Network,
  ScanSearch,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import "./LandingPage.css";
import "./LandingPagePolish.css";

const features = [
  {
    number: "01",
    icon: ScanSearch,
    title: "Understand every detail.",
    description:
      "Extract important information from complex documents and bring it into a clear, structured view.",
  },
  {
    number: "02",
    icon: Network,
    title: "Connect what matters.",
    description:
      "Discover relationships between dates, requirements, responsibilities and important information.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Keep insights verifiable.",
    description:
      "Trace extracted information back to its original source and distinguish facts from uncertainty.",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload",
    description: "Bring your documents into one organised workspace.",
    icon: FileSearch,
  },
  {
    number: "02",
    title: "Understand",
    description: "PRISM identifies the information that matters.",
    icon: BrainCircuit,
  },
  {
    number: "03",
    title: "Organise",
    description: "Turn extracted information into structured insights.",
    icon: Layers3,
  },
  {
    number: "04",
    title: "Take action",
    description: "Use clearer information to make your next move.",
    icon: Zap,
  },
];

const rotatingWords = [
  "perspective.",
  "understanding.",
  "picture.",
  "direction.",
];

function PrismLogo({ light = false }: { light?: boolean }) {
  return (
    <a
      href="/"
      onClick={(event) => {
        if (window.location.pathname === "/") {
          event.preventDefault();
          document.getElementById("home")?.scrollIntoView({
            behavior: "smooth",
          });
          window.history.replaceState(null, "", "#home");
        }
      }}
      className={`prism-brand ${light ? "prism-brand-light" : ""}`}
      aria-label="PRISM home"
    >
      <span className="prism-symbol" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path
            d="M24 3.5 43 14v20L24 44.5 5 34V14L24 3.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M24 3.5 35.5 17 24 24 12.5 17 24 3.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M5 14 24 24 43 14"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity=".75"
          />
          <path
            d="M5 34 24 24 43 34"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity=".75"
          />
          <path
            d="M12.5 17 24 24 35.5 17"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity=".65"
          />
          <path
            d="M12.5 17 17 34 24 44.5 31 34 35.5 17"
            stroke="currentColor"
            strokeWidth="1.1"
            opacity=".65"
          />
          <path d="M24 24 17 34H31L24 24Z" fill="currentColor" fillOpacity=".13" />
          <circle cx="24" cy="24" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className="prism-brand-name">
        PRISM<span>.</span>
      </span>
    </a>
  );
}

function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 34, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function GlassCrystal() {
  return (
    <svg
      className="prism-crystal-svg prism-focus-architecture"
      viewBox="0 0 440 420"
      fill="none"
      role="img"
      aria-label="Document layers converging into a central focus lens"
    >
      <defs>
        <radialGradient id="focusGlow">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".19" />
          <stop offset="65%" stopColor="#ffffff" stopOpacity=".045" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="focusSurface" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ffffff" stopOpacity=".15" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".025" />
        </linearGradient>
        <filter id="focusShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      <ellipse cx="220" cy="212" rx="165" ry="145" fill="url(#focusGlow)" />

      <motion.g
        animate={{ x: [13, 0, -5, 13], y: [-7, 0, 3, -7], rotate: [5, 2, 0, 5] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "220px 210px" }}
      >
        <rect x="112" y="82" width="215" height="260" rx="19" fill="#ffffff" fillOpacity=".025" stroke="#ffffff" strokeOpacity=".28" strokeWidth="1.4" />
        <path d="M146 125H284M146 145H264M146 165H291" stroke="#ffffff" strokeOpacity=".25" strokeWidth="3" strokeLinecap="round" />
      </motion.g>

      <motion.g
        animate={{ x: [-13, 0, 7, -13], y: [8, 0, -3, 8], rotate: [-5, -2, 0, -5] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 0.35 }}
        style={{ transformOrigin: "220px 210px" }}
      >
        <rect x="112" y="82" width="215" height="260" rx="19" fill="#ffffff" fillOpacity=".045" stroke="#ffffff" strokeOpacity=".42" strokeWidth="1.4" />
        <path d="M146 125H284M146 145H264M146 165H291" stroke="#ffffff" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
      </motion.g>

      <motion.g
        animate={{ y: [0, -5, 0], scale: [1, 1.018, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "220px 210px" }}
      >
        <rect x="112" y="82" width="215" height="260" rx="19" fill="url(#focusSurface)" stroke="#ffffff" strokeOpacity=".72" strokeWidth="1.6" />
        <path d="M146 125H284M146 145H264M146 165H291" stroke="#ffffff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
        <path d="M146 296H194" stroke="#ffffff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
      </motion.g>

      <motion.g
        animate={{ scale: [0.92, 1.04, 0.92], rotate: [0, 4, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "220px 226px" }}
      >
        <circle cx="220" cy="226" r="59" fill="#080808" fillOpacity=".94" stroke="#ffffff" strokeOpacity=".78" strokeWidth="1.6" />
        <circle cx="220" cy="226" r="46" stroke="#ffffff" strokeOpacity=".18" strokeWidth="1" />
        <circle cx="220" cy="226" r="31" fill="#ffffff" fillOpacity=".07" stroke="#ffffff" strokeOpacity=".68" strokeWidth="1.5" />
        <circle cx="220" cy="226" r="9" fill="#ffffff" fillOpacity=".9" />
      </motion.g>

      <ellipse cx="220" cy="226" rx="92" ry="86" fill="#ffffff" opacity=".07" filter="url(#focusShadow)" />
    </svg>
  );
}

function BusinessPage() {
  return (
    <main className="prism-business-page">
      <nav className="prism-business-nav">
        <PrismLogo />
        <a href="/">Back to PRISM <ArrowUpRight size={16} /></a>
      </nav>

      <section className="prism-business-content">
        <span className="prism-business-eyebrow">
          PRISM / BUSINESS
        </span>

        <h1>
          Business documents.
          <br />
          <span>Clearer decisions.</span>
        </h1>

        <p>
          Business information is often scattered across quotations,
          invoices, proposals and correspondence. PRISM Business is
          being planned to bring that information into one clearer view.
        </p>

        <div className="prism-business-divider" />

        <h2>What we're working towards.</h2>

        <div className="prism-business-list">
          <div>
            <span>01</span>
            <strong>Supplier quotations</strong>
          </div>
          <div>
            <span>02</span>
            <strong>Invoice information</strong>
          </div>
          <div>
            <span>03</span>
            <strong>Proposal comparisons</strong>
          </div>
          <div>
            <span>04</span>
            <strong>Payment and delivery terms</strong>
          </div>
        </div>

        <div className="prism-business-status">
          <span className="prism-business-status-dot" />
          BUSINESS EXPERIENCE IN DEVELOPMENT
        </div>

        <a href="/" className="prism-primary-button">
          Return to PRISM <ArrowUpRight size={18} />
        </a>
      </section>

      <footer className="prism-business-footer">
        EVERY DOCUMENT. A CLEARER PERSPECTIVE.
        <span>© 2026 PRISM</span>
      </footer>
    </main>
  );
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<"education" | "business">(
    "education",
  );
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setWordIndex((current) => (current + 1) % rotatingWords.length);
    }, 2800);

    return () => window.clearInterval(interval);
  }, []);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  if (window.location.pathname === "/business") {
    return <BusinessPage />;
  }

  const scrollToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    event.preventDefault();
    closeMenu();

    const target = document.getElementById(sectionId);
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);
  };

  return (
    <main className="prism-landing" id="home">
      <motion.div
        className="prism-scroll-progress"
        style={{ scaleX: progress }}
      />

      <div className="prism-background-glow prism-glow-one" />
      <div className="prism-background-glow prism-glow-two" />

      <nav className="prism-navbar" aria-label="Main navigation">
        <PrismLogo />

        <div className={`prism-nav-links ${menuOpen ? "is-open" : ""}`}>
          <a
            href="#platform"
            onClick={(event) => scrollToSection(event, "platform")}
          >
            Platform
          </a>
          <a
            href="#modes"
            onClick={(event) => scrollToSection(event, "modes")}
          >
            Solutions
          </a>
          <a
            href="#process"
            onClick={(event) => scrollToSection(event, "process")}
          >
            How it works
          </a>
          <a
            href="#about"
            onClick={(event) => scrollToSection(event, "about")}
          >
            Our vision
          </a>

          <a
            href="/workspace"
            className="prism-mobile-cta"
            onClick={closeMenu}
          >
            Open workspace <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="prism-nav-actions">
          <a href="/workspace" className="prism-nav-cta">
            Open workspace <ArrowUpRight size={16} />
          </a>
        </div>

        <button
          className="prism-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* HERO */}

      <section className="prism-hero">
        <div className="prism-hero-grid" />

        <div className="prism-hero-content">
          <motion.div
            className="prism-eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="prism-status-dot" />
            INTRODUCING DOCUMENT INTELLIGENCE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1 }}
          >
            Every document.
            <br />
            <span className="prism-gradient-text prism-rotating-heading">
              A clearer{" "}
              <span className="prism-rotating-word-slot">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={rotatingWords[wordIndex]}
                    className="prism-rotating-word"
                    initial={{ opacity: 0, y: 13, filter: "blur(7px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -11, filter: "blur(6px)" }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {rotatingWords[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
          </motion.h1>

          <motion.p
            className="prism-hero-description"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            Complex information deserves better than endless reading.
            PRISM transforms documents into structured insights,
            meaningful information and actionable outcomes.
          </motion.p>

          <motion.div
            className="prism-hero-actions"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
          >
            <a href="/workspace" className="prism-primary-button">
              Explore PRISM <ArrowUpRight size={18} />
            </a>

            <a
              href="#platform"
              onClick={(event) => scrollToSection(event, "platform")}
              className="prism-secondary-button"
            >
              Discover the platform <ArrowDown size={16} />
            </a>
          </motion.div>

          <motion.div
            className="prism-hero-note"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <ShieldCheck
              size={15}
              strokeWidth={1.8}
              color="#f4f4f1"
            />
            INFORMATION WITH ITS SOURCE IN VIEW.
          </motion.div>
        </div>

        <motion.div
          className="prism-hero-visual"
          initial={{ opacity: 0, scale: 0.82, filter: "blur(12px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            className="prism-main-crystal"
            initial={{ opacity: 0, scale: 0.82, filter: "blur(12px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{
              duration: 1.5,
              delay: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <GlassCrystal />
          </motion.div>

          <div className="prism-visual-caption">
            <span>ONE PLATFORM</span>
            <span>ENDLESS POSSIBILITIES</span>
          </div>
        </motion.div>

        <div className="prism-hero-bottom">
          <span>01 — DOCUMENT INTELLIGENCE</span>
          <a
            href="#platform"
            onClick={(event) => scrollToSection(event, "platform")}
          >
            SCROLL TO EXPLORE <ArrowDown size={14} />
          </a>
        </div>
      </section>

      {/* INTRODUCTION */}

      <section
        className="prism-intro"
        id="about"
        aria-labelledby="prism-vision-heading"
      >
        <Reveal className="prism-section-label">
          <span>01 / THE IDEA</span>
          <span>INFORMATION SHOULD WORK FOR YOU.</span>
        </Reveal>

        <Reveal>
          <h2 id="prism-vision-heading">
            There's more to a document
            <br />
            than <span>the words on a page.</span>
          </h2>
        </Reveal>

        <Reveal>
          <p className="prism-intro-description">
            Important details can be scattered across pages of instructions,
            reports, quotations and correspondence. Finding them takes time.
            Understanding how they connect takes even longer.
          </p>
        </Reveal>

        <Reveal className="prism-intro-bottom">
          <div className="prism-intro-line" />
          <p>
            PRISM brings the information together, giving people a clearer
            way to understand documents and decide what deserves attention.
          </p>
        </Reveal>
      </section>

      {/* PLATFORM FEATURES */}

      <section className="prism-platform" id="platform">
        <Reveal className="prism-section-heading">
          <div>
            <span className="prism-section-label-text">02 / THE PLATFORM</span>
            <h2>
              More than
              <br />
              <span className="prism-gradient-text">document reading.</span>
            </h2>
          </div>
          <p>
            A connected intelligence experience designed to make information
            easier to understand, verify and use.
          </p>
        </Reveal>

        <div className="prism-feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Reveal key={feature.number} className="prism-feature-reveal">
                <motion.article
                  className="prism-feature-card"
                  whileHover={{ y: -9, scale: 1.012 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                >
                  <div className="prism-feature-top">
                    <span>{feature.number} / 03</span>
                    <Icon size={23} />
                  </div>
                  <div className="prism-feature-icon">
                    <Icon size={39} strokeWidth={1.3} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <div className="prism-feature-line" />
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* MODES */}

      <section className="prism-modes" id="modes">
        <Reveal className="prism-section-heading">
          <div>
            <span className="prism-section-label-text">03 / ONE PLATFORM</span>
            <h2>
              Different documents.
              <br />
              <span className="prism-gradient-text">One intelligence.</span>
            </h2>
          </div>
          <p>
            PRISM is designed to support different environments through
            dedicated experiences built around a shared intelligence engine.
          </p>
        </Reveal>

        <div className="prism-mode-switch">
          <button
            className={activeMode === "education" ? "mode-active" : ""}
            onClick={() => setActiveMode("education")}
            aria-pressed={activeMode === "education"}
          >
            <GraduationCap size={17} />
            Education
          </button>
          <button
            className={activeMode === "business" ? "mode-active" : ""}
            onClick={() => setActiveMode("business")}
            aria-pressed={activeMode === "business"}
          >
            <BriefcaseBusiness size={17} />
            Business
          </button>
        </div>

        <motion.div
          className="prism-mode-panel"
          key={activeMode}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {activeMode === "education" ? (
            <>
              <div className="prism-mode-copy">
                <span className="prism-mode-label">PRISM / EDUCATION</span>
                <h3>Bring school information into focus.</h3>
                <p>
                  Turn school notices and circulars into structured
                  information students can understand and act upon.
                </p>
                <ul>
                  <li><Check size={16} /> Important dates and deadlines</li>
                  <li><Check size={16} /> Assignments and action items</li>
                  <li><Check size={16} /> Events and requirements</li>
                  <li><Check size={16} /> Source-linked information</li>
                </ul>
                <a href="/workspace" className="prism-mode-link">
                  Explore Education <ArrowUpRight size={17} />
                </a>
              </div>

              <div className="prism-mode-visual education-visual">
                <div className="prism-mode-window">
                  <div className="prism-window-top">
                    <span>EDUCATION WORKSPACE</span>
                    <span className="prism-window-dot" />
                  </div>
                  <div className="prism-window-document">
                    <div className="prism-window-icon">
                      <GraduationCap size={19} />
                    </div>
                    <div>
                      <strong>School circular</strong>
                      <span>Document analysis</span>
                    </div>
                    <Check size={17} className="prism-window-check" />
                  </div>
                  <div className="prism-window-insight">
                    <span>EXTRACTED INFORMATION</span>
                    <div><CalendarDays size={15} /> Important dates</div>
                    <div><Check size={15} /> Action items</div>
                    <div><FileSearch size={15} /> Source evidence</div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="prism-mode-copy">
                <span className="prism-mode-label">PRISM / BUSINESS</span>
                <h3>Bring business documents into focus.</h3>
                <p>
                  A dedicated experience planned for understanding business
                  documents and identifying the information that needs attention.
                </p>
                <ul>
                  <li><Check size={16} /> Supplier quotations</li>
                  <li><Check size={16} /> Invoice information</li>
                  <li><Check size={16} /> Proposal comparisons</li>
                  <li><Check size={16} /> Payment and delivery terms</li>
                </ul>
                <a href="/business" className="prism-mode-link">
                  Explore Business <ArrowUpRight size={17} />
                </a>
              </div>

              <div className="prism-mode-visual business-visual">
                <div className="prism-mode-window">
                  <div className="prism-window-top">
                    <span>BUSINESS WORKSPACE</span>
                    <span className="prism-window-dot" />
                  </div>
                  <div className="prism-window-document">
                    <div className="prism-window-icon business-icon">
                      <BriefcaseBusiness size={19} />
                    </div>
                    <div>
                      <strong>Supplier quotation</strong>
                      <span>Planned analysis view</span>
                    </div>
                    <Layers3 size={17} className="prism-window-check" />
                  </div>
                  <div className="prism-window-insight">
                    <span>PLANNED INFORMATION</span>
                    <div><FileSearch size={15} /> Quoted amounts</div>
                    <div><CalendarDays size={15} /> Validity and delivery</div>
                    <div><ShieldCheck size={15} /> Terms and conditions</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>

        <p className="prism-modes-note">
          Both experiences are designed around one shared document
          intelligence foundation.
        </p>
      </section>

      {/* SHARED ENGINE */}

      <section className="prism-engine">
        <Reveal>
          <span className="prism-section-label-text">04 / THE FOUNDATION</span>
          <h2>
            One engine.
            <br />
            <span className="prism-gradient-text">Multiple perspectives.</span>
          </h2>
          <p>
            Different document types need different ways of being understood.
            PRISM's long-term architecture brings those experiences together
            through a shared intelligence foundation.
          </p>
        </Reveal>

        <Reveal className="prism-engine-diagram">
          <div className="prism-engine-inputs">
            <div><GraduationCap size={19} /> Education</div>
            <div><BriefcaseBusiness size={19} /> Business</div>
          </div>
          <div className="prism-engine-connectors">
            <span /><span />
          </div>
          <div className="prism-engine-core">
            <div className="prism-core-icon">
              <BrainCircuit size={30} />
            </div>
            <strong>PRISM INTELLIGENCE</strong>
            <span>Shared processing foundation</span>
          </div>
          <div className="prism-engine-connectors engine-down">
            <span />
          </div>
          <div className="prism-engine-output">
            <div><ScanSearch size={18} /> Extraction</div>
            <div><ShieldCheck size={18} /> Verification</div>
            <div><Layers3 size={18} /> Structured insights</div>
          </div>
        </Reveal>
      </section>

      {/* PROCESS */}

      <section className="prism-process" id="process">
        <Reveal className="prism-section-heading">
          <div>
            <span className="prism-section-label-text">05 / HOW IT WORKS</span>
            <h2>
              From document
              <br />
              to <span className="prism-gradient-text">understanding.</span>
            </h2>
          </div>
          <p>
            A straightforward journey from unstructured information
            to a more organised view of what matters.
          </p>
        </Reveal>

        <div className="prism-steps">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <Reveal key={step.number} className="prism-step-reveal">
                <motion.article
                  className="prism-step"
                  whileHover={{ y: -7, scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                >
                  <div className="prism-step-top">
                    <span>{step.number}</span>
                    <Icon size={23} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {index !== steps.length - 1 && (
                    <ArrowRight className="prism-step-arrow" size={19} />
                  )}
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}

      <section className="prism-final-cta">
        <div className="prism-cta-glow" />
        <Reveal>
          <span className="prism-section-label-text">06 / A CLEARER PERSPECTIVE</span>
          <h2>
            Information,
            <br />
            <span className="prism-gradient-text">made meaningful.</span>
          </h2>
          <p>Give your documents a better way to be understood.</p>
          <a href="/workspace" className="prism-primary-button">
            Enter PRISM <ArrowUpRight size={18} />
          </a>
        </Reveal>

        <div className="prism-cta-mark">
          <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <path
              d="M100 15 185 170H15L100 15Z"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M100 15V170M15 170 100 112 185 170"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="prism-footer">
        <div className="prism-footer-top">
          <div>
            <PrismLogo light />
            <p>Every document. A clearer perspective.</p>
          </div>
          <div className="prism-footer-links">
            <a
              href="#platform"
              onClick={(event) => scrollToSection(event, "platform")}
            >
              Platform
            </a>
            <a
              href="#modes"
              onClick={(event) => scrollToSection(event, "modes")}
            >
              Solutions
            </a>
            <a
              href="#process"
              onClick={(event) => scrollToSection(event, "process")}
            >
              How it works
            </a>
            <a href="/workspace">Workspace</a>
          </div>
        </div>
        <div className="prism-footer-bottom">
          <span>AN INDEPENDENT STUDENT-LED PROJECT.</span>
          <span>© 2026 PRISM</span>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;