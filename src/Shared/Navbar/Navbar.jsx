import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { FaBars, FaXmark, FaLocationArrow } from "react-icons/fa6";
import DarkModeToggle from "../DarkMode/DarkModeToggle";
import portfolio from "../../assets/images/icons8-portfolio-64.png";
import resume from "../../assets/resume/my_resume.pdf";
import "./Navbar.css";

const MotionHeader = motion.header;
const MotionDiv = motion.div;
const MotionSpan = motion.span;
const MotionLi = motion.li;
const MotionButton = motion.button;
const MotionA = motion.a;

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/aboutme", label: "About Me" },
  { to: "/experience", label: "Experience" },
  { to: "/skills", label: "My Skills" },
  { to: "/dailylogs", label: "Daily Logs" },
  { to: "/contact", label: "Contact" },
];

const menuVariants = {
  hidden: { opacity: 0, y: -12, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05, duration: 0.25 },
  },
  exit: { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.18 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -14 },
  show: { opacity: 1, x: 0 },
};

const Navbar = () => {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(false);

  // Scroll progress line at the bottom of the navbar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // The pill follows the mouse, and returns to the active page when the mouse leaves
  const current = hovered ?? pathname;
  const pillTransition = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 500, damping: 35 };

  return (
    <MotionHeader
      initial={{ y: reduce ? 0 : -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.1 }}
      className="fixed inset-x-0 top-3 z-50 px-3 pointer-events-none"
    >
      <div
        className={`relative mx-auto w-full pointer-events-auto transition-[max-width] duration-500 ease-out ${
          scrolled ? "max-w-4xl" : "max-w-6xl"
        }`}
      >
        <nav
          aria-label="Main navigation"
          className={`relative flex items-center justify-between rounded-full border px-3 py-2 sm:px-4 backdrop-blur-xl transition-all duration-500 ${
            scrolled
              ? "bg-white/80 dark:bg-slate-900/75 border-cyan-500/20 shadow-[0_12px_40px_-12px_rgba(6,182,212,0.45)]"
              : "bg-white/50 dark:bg-slate-900/40 border-white/40 dark:border-white/10 shadow-lg"
          }`}
        >
          {/* Logo */}
          <NavLink to="/" className="group flex items-center gap-2 sm:gap-3">
            <MotionDiv
              whileHover={{ rotate: reduce ? 0 : 360 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="hidden sm:block rounded-full p-[2px] bg-gradient-to-tr from-cyan-400 to-blue-600"
            >
              <img
                src={portfolio}
                alt="Rasel Mahmud logo"
                className="h-9 w-9 rounded-full bg-white p-1"
              />
            </MotionDiv>
            <span className="hidden md:block text-lg font-extrabold tracking-wide bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-300 dark:to-blue-400 bg-clip-text text-transparent">
              RASEL MAHMUD
            </span>
            <span className="md:hidden text-lg font-extrabold bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-300 dark:to-blue-400 bg-clip-text text-transparent">
              RM
            </span>
          </NavLink>

          {/* Desktop links */}
          <ul
            className="hidden lg:flex items-center gap-1"
            onMouseLeave={() => setHovered(null)}
          >
            {LINKS.map((link) => (
              <li key={link.to} className="relative">
                <NavLink
                  to={link.to}
                  end={link.to === "/"}
                  onMouseEnter={() => setHovered(link.to)}
                  onFocus={() => setHovered(link.to)}
                  onBlur={() => setHovered(null)}
                  className={({ isActive }) =>
                    `relative block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? "text-cyan-700 dark:text-cyan-300"
                        : "text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300"
                    }`
                  }
                >
                  {current === link.to && (
                    <MotionSpan
                      layoutId="nav-pill"
                      transition={pillTransition}
                      className="absolute inset-0 rounded-full bg-cyan-500/15 ring-1 ring-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.25)]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-3">
            <DarkModeToggle />

            {/* Hire Me */}
            <MotionDiv
              whileHover={{ scale: reduce ? 1 : 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative hidden sm:flex h-10 w-32 items-center justify-center overflow-hidden rounded-full shadow-[0_0_25px_-5px_rgba(37,99,235,0.6)]"
            >
              <span className="hire-spin absolute inset-[-100%]" />
              <MotionA
                href={resume}
                target="_blank"
                rel="noreferrer"
                className="hire-btn group absolute inset-[1.5px] z-10 flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-slate-900 to-blue-900 text-sm font-semibold text-white hover:from-blue-900 hover:to-blue-600 transition-colors duration-300"
              >
                Hire Me
                <FaLocationArrow className="text-[11px] text-yellow-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </MotionA>
            </MotionDiv>

            {/* Mobile menu button */}
            <MotionButton
              whileTap={{ scale: 0.88 }}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="lg:hidden grid h-10 w-10 place-items-center rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 ring-1 ring-cyan-500/30"
            >
              <AnimatePresence mode="wait" initial={false}>
                <MotionSpan
                  key={open ? "close" : "open"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {open ? <FaXmark size={18} /> : <FaBars size={18} />}
                </MotionSpan>
              </AnimatePresence>
            </MotionButton>
          </div>

          {/* Scroll progress */}
          <MotionDiv
            style={{ scaleX }}
            className="absolute bottom-0 left-8 right-8 h-[2px] origin-left rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500"
          />
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {open && (
            <MotionDiv
              variants={menuVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="lg:hidden absolute left-0 right-0 top-full mt-3 origin-top rounded-3xl border border-white/40 dark:border-white/10 bg-white/85 dark:bg-slate-900/85 p-3 backdrop-blur-xl shadow-2xl"
            >
              <ul className="flex flex-col gap-1">
                {LINKS.map((link) => (
                  <MotionLi key={link.to} variants={itemVariants}>
                    <NavLink
                      to={link.to}
                      end={link.to === "/"}
                      className={({ isActive }) =>
                        `block rounded-2xl px-4 py-3 text-base font-medium transition-colors ${
                          isActive
                            ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 ring-1 ring-cyan-500/30"
                            : "text-slate-700 dark:text-slate-200 hover:bg-cyan-500/10"
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  </MotionLi>
                ))}
                <MotionLi variants={itemVariants} className="sm:hidden pt-1">
                  <a
                    href={resume}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-700 px-4 py-3 font-semibold text-white"
                  >
                    Hire Me
                    <FaLocationArrow className="text-xs text-yellow-400" />
                  </a>
                </MotionLi>
              </ul>
            </MotionDiv>
          )}
        </AnimatePresence>
      </div>
    </MotionHeader>
  );
};

export default Navbar;