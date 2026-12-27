import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  AnimatePresence, motion, useMotionValue, useMotionValueEvent,
  useReducedMotion, useScroll, useSpring,
} from "framer-motion";
import { FaBars, FaXmark, FaLocationArrow } from "react-icons/fa6";
import DarkModeToggle from "../DarkMode/DarkModeToggle";
import portfolio from "../../assets/images/icons8-portfolio-64.png";
import resume from "../../assets/resume/my_resume.pdf";
import "./Navbar.css";
import "./NavbarPremium.css";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/aboutme", label: "About Me" },
  { to: "/experience", label: "Experience" },
  { to: "/skills", label: "My Skills" },
  { to: "/dailylogs", label: "Daily Logs" },
  { to: "/contact", label: "Contact" },
];

/* element is pulled gently towards the mouse */
const Magnetic = ({ children, className = "" }) => {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 12 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 12 });
  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.3);
    y.set((e.clientY - r.top - r.height / 2) * 0.3);
  };
  return (
    <motion.div className={className} style={{ x, y }} onPointerMove={move}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
};

/* logo text arrives one letter at a time, and waves on hover */
const LogoText = ({ text, className }) => (
  <span className={className} aria-label={text}>
    {text.split("").map((ch, i) => (
      <motion.span
        key={i}
        aria-hidden="true"
        className="logo-letter inline-block whitespace-pre"
        style={{ animationDelay: `${i * 0.1}s` }}
        initial={{ opacity: 0, y: -24, rotateX: 90 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ delay: 0.7 + i * 0.07, type: "spring", stiffness: 200, damping: 12 }}
      >
        {ch}
      </motion.span>
    ))}
  </span>
);

const Navbar = () => {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  // hide while scrolling down, come back while scrolling up
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 20);
    setHidden(y > 200 && y > prev);
  });

  useEffect(() => setOpen(false), [pathname]);

  // while the menu is open: lock scroll, close on Escape or on a wide screen
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const spotlight = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const current = hovered ?? pathname;
  const gradientText = "font-extrabold tracking-wide text-cyan-600 dark:text-cyan-300";

  return (
    <motion.header
      initial={{ y: reduce ? 0 : -120, opacity: 0 }}
      animate={{ y: hidden && !open ? -110 : 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 160, damping: 20 }}
      onFocusCapture={() => setHidden(false)}
      className="fixed inset-x-0 top-3 z-50 px-3 pointer-events-none"
    >
      <motion.div
        initial={{ scaleX: reduce ? 1 : 0.15 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 90, damping: 14 }}
        className={`relative mx-auto w-full pointer-events-auto transition-[max-width] duration-500 ${
          scrolled ? "max-w-4xl" : "max-w-6xl"
        }`}
      >
        <nav
          aria-label="Main navigation"
          onPointerMove={spotlight}
          className="nav-shell relative z-10 flex items-center justify-between rounded-full px-3 py-2 sm:px-4 backdrop-blur-xl bg-white/80 dark:bg-slate-900/75 shadow-[0_12px_45px_-12px_rgba(6,182,212,0.55)]"
        >
          <NavLink to="/" className="relative flex items-center gap-2 sm:gap-3">
            <motion.div
              whileHover={{ rotateY: reduce ? 0 : 360, scale: 1.1 }}
              transition={{ duration: 0.8 }}
              className="logo-ring hidden sm:block rounded-full p-[2px]"
            >
              <img src={portfolio} alt="" className="h-9 w-9 rounded-full bg-white p-1" />
            </motion.div>
            <LogoText text="RASEL MAHMUD" className={`hidden md:block text-lg ${gradientText}`} />
            <LogoText text="RM" className={`md:hidden text-lg ${gradientText}`} />
          </NavLink>

          <ul className="relative hidden lg:flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
            {LINKS.map((link, i) => (
              <motion.li
                key={link.to}
                className="relative"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.08 }}
              >
                <NavLink
                  to={link.to}
                  end={link.to === "/"}
                  onMouseEnter={() => setHovered(link.to)}
                  onFocus={() => setHovered(link.to)}
                  onBlur={() => setHovered(null)}
                  className={({ isActive }) =>
                    `roll relative block rounded-full px-3 xl:px-4 py-2 text-sm font-medium ${
                      isActive ? "text-cyan-700 dark:text-cyan-300" : "text-slate-600 dark:text-slate-300"
                    }`
                  }
                >
                  {current === link.to && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 28 }}
                      className="nav-pill absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="roll-box relative z-10 block overflow-hidden">
                    <span className="roll-text block" data-text={link.label}>{link.label}</span>
                  </span>
                </NavLink>
              </motion.li>
            ))}
          </ul>

          <div className="relative flex items-center gap-2 sm:gap-3">
            <DarkModeToggle />
            <Magnetic className="hidden sm:block">
              <div className="relative flex h-10 w-32 overflow-hidden rounded-full">
                <span className="hire-spin absolute inset-[-100%]" />
                <a
                  href={resume}
                  target="_blank"
                  rel="noreferrer"
                  className="hire-btn absolute inset-[1.5px] z-10 flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-slate-900 to-blue-900 text-sm font-semibold text-white"
                >
                  Hire Me
                  <FaLocationArrow className="text-[11px] text-yellow-400" />
                </a>
              </div>
            </Magnetic>
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              animate={{ rotate: open ? 180 : 0 }}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="lg:hidden grid h-10 w-10 place-items-center rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 ring-1 ring-cyan-500/40"
            >
              {open ? <FaXmark size={18} /> : <FaBars size={18} />}
            </motion.button>
          </div>

          <motion.div
            style={{ scaleX }}
            className="absolute bottom-0 left-8 right-8 h-[2px] origin-left rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500"
          />
        </nav>

        <AnimatePresence>
          {open && (
            <>
              <motion.div
                key="backdrop"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="lg:hidden fixed left-[-50vw] top-[-20px] h-[120vh] w-[200vw] bg-slate-950/70 backdrop-blur-sm"
              />
              <motion.div
                key="menu"
                initial={{ clipPath: "circle(0% at 92% 0%)" }}
                animate={{ clipPath: "circle(160% at 92% 0%)" }}
                exit={{ clipPath: "circle(0% at 92% 0%)" }}
                transition={{ duration: reduce ? 0 : 0.6, ease: [0.7, 0, 0.2, 1] }}
                className="lg:hidden absolute inset-x-0 top-full mt-3 max-h-[calc(100dvh-100px)] overflow-y-auto rounded-3xl border border-cyan-500/30 bg-white/95 dark:bg-slate-900/95 p-3 shadow-2xl"
              >
                <ul className="grid gap-2 sm:grid-cols-2 [perspective:800px]">
                  {LINKS.map((link, i) => (
                    <motion.li
                      key={link.to}
                      initial={{ opacity: 0, x: 60, rotateY: -60 }}
                      animate={{ opacity: 1, x: 0, rotateY: 0 }}
                      transition={{ delay: 0.15 + i * 0.07, type: "spring", stiffness: 160, damping: 16 }}
                    >
                      <NavLink
                        to={link.to}
                        end={link.to === "/"}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `block rounded-2xl px-5 py-4 text-lg font-semibold active:scale-95 transition-transform ${
                            isActive ? "nav-pill text-cyan-700 dark:text-cyan-300" : "bg-slate-500/10 text-slate-700 dark:text-slate-200"
                          }`
                        }
                      >
                        {link.label}
                      </NavLink>
                    </motion.li>
                  ))}
                </ul>
                <a
                  href={resume}
                  target="_blank"
                  rel="noreferrer"
                  className="sm:hidden mt-3 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-700 px-4 py-4 font-semibold text-white"
                >
                  Hire Me <FaLocationArrow className="text-xs text-yellow-300" />
                </a>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.header>
  );
};

export default Navbar;