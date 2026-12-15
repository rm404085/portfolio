import React from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaDownload,
  FaArrowRight,
} from "react-icons/fa";
import aboutimg from "../../assets/images/IMG_20241126_143058299_PORTRAIT.jpg";
import portfolioimg from "../../assets/images/portfolio-image.jpg";
import resume from "../../assets/resume/my_resume.pdf";

const MotionDiv = motion.div;
const MotionA = motion.a;
const MotionP = motion.p;
const MotionH1 = motion.h1;

const SOCIALS = [
  {
    href: "https://github.com/",
    label: "GitHub",
    icon: FaGithub,
    hover: "hover:text-white hover:border-white/40",
  },
  {
    href: "https://linkedin.com/",
    label: "LinkedIn",
    icon: FaLinkedin,
    hover: "hover:text-sky-300 hover:border-sky-400/50",
  },
  {
    href: "mailto:youremail@example.com",
    label: "Email",
    icon: FaEnvelope,
    hover: "hover:text-rose-300 hover:border-rose-400/50",
  },
];

const CHIPS = [
  { text: "React.js", pos: "-left-4 top-8 sm:-left-8", color: "text-cyan-300", delay: 0 },
  { text: "Next.js", pos: "-right-3 top-1/2 sm:-right-8", color: "text-white", delay: 0.6 },
  { text: "MERN Stack", pos: "left-6 -bottom-4", color: "text-emerald-300", delay: 1.2 },
];

// One orchestrated entrance for the whole content column
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const AboutMe = () => {
  const reduce = useReducedMotion();

  // 3D tilt on the profile photo
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 150, damping: 15 });
  const sy = useSpring(my, { stiffness: 150, damping: 15 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [12, -12]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-12, 12]);

  const handleMove = (e) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-6 pb-16 pt-28 text-white"
      style={{
        backgroundImage: `url(${aboutimg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Overlay + soft colored glows */}
      <div className="absolute inset-0 -z-10 bg-slate-950/85" />
      <div className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-indigo-600/25 blur-[120px]" />

      <div className="relative z-10 grid w-full max-w-6xl items-center gap-14 md:grid-cols-[auto_1fr] lg:gap-20">
        {/* Profile photo */}
        <MotionDiv
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="flex justify-center"
          style={{ perspective: 1000 }}
        >
          <MotionDiv
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            style={{
              rotateX: reduce ? 0 : rotateX,
              rotateY: reduce ? 0 : rotateY,
              transformStyle: "preserve-3d",
            }}
            className="relative"
          >
            {/* Glow behind photo */}
            <div className="absolute inset-4 rounded-3xl bg-cyan-500/40 blur-3xl" />

            {/* Rotating gradient ring */}
            <div className="relative overflow-hidden rounded-[28px] p-[3px] shadow-2xl">
              <MotionDiv
                animate={reduce ? {} : { rotate: 360 }}
                transition={{ duration: 8, ease: "linear", repeat: Infinity }}
                className="absolute inset-[-50%]"
                style={{
                  background:
                    "conic-gradient(from 0deg, #22d3ee, #3b82f6, #8b5cf6, #22d3ee)",
                }}
              />
              <img
                src={portfolioimg}
                alt="Rasel Mahmud"
                className="relative h-72 w-72 rounded-3xl bg-slate-900 object-cover sm:h-80 sm:w-80"
              />
            </div>

            {/* Floating skill chips */}
            {CHIPS.map((chip) => (
              <MotionDiv
                key={chip.text}
                animate={reduce ? {} : { y: [0, -10, 0] }}
                transition={{
                  duration: 4,
                  ease: "easeInOut",
                  repeat: Infinity,
                  delay: chip.delay,
                }}
                style={{ z: 50 }}
                className={`absolute ${chip.pos} rounded-full border border-white/15 bg-slate-900/70 px-4 py-2 text-sm font-semibold ${chip.color} shadow-xl backdrop-blur-md`}
              >
                {chip.text}
              </MotionDiv>
            ))}
          </MotionDiv>
        </MotionDiv>

        {/* Content card */}
        <MotionDiv
          variants={container}
          initial="hidden"
          animate="show"
          className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-10"
        >
          <MotionH1
            variants={item}
            className="mb-2 bg-gradient-to-r from-cyan-300 via-sky-300 to-indigo-300 bg-clip-text text-4xl font-extrabold leading-tight text-transparent sm:text-5xl"
          >
            Hi, I’m Rasel Mahmud
          </MotionH1>

          <MotionP variants={item} className="mb-6 text-lg font-medium text-slate-300">
            Full Stack Developer
          </MotionP>

          <MotionP variants={item} className="mb-5 max-w-xl leading-relaxed text-slate-200">
            I’m a passionate{" "}
            <span className="font-semibold text-pink-400">Full Stack Developer</span>{" "}
            who loves building user-friendly web applications. With experience in{" "}
            <span className="font-semibold text-yellow-300">React.js</span>,{" "}
            <span className="font-semibold text-green-300">Next.js</span>, and{" "}
            <span className="font-semibold text-blue-300">MERN stack</span>, I aim
            to craft clean, modern, and high-performing applications.
          </MotionP>

          <MotionP variants={item} className="mb-8 max-w-xl leading-relaxed text-slate-400">
            Outside of coding, I enjoy learning new tech stacks, exploring UI/UX
            design trends, and contributing to open-source projects.
          </MotionP>

          {/* Actions */}
          <MotionDiv variants={item} className="mb-8 flex flex-wrap items-center gap-3">
            <MotionA
              href={resume}
              target="_blank"
              rel="noreferrer"
              whileHover={{ scale: reduce ? 1 : 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(6,182,212,0.7)]"
            >
              <FaDownload className="transition-transform duration-300 group-hover:translate-y-0.5" />
              Download CV
            </MotionA>

            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-100 transition-colors duration-300 hover:border-cyan-400/60 hover:bg-cyan-500/10"
            >
              Contact me
              <FaArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </MotionDiv>

          {/* Social links */}
          <MotionDiv variants={item} className="flex gap-3">
            {SOCIALS.map(({ href, label, icon: Icon, hover }) => (
              <MotionA
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={label}
                whileHover={{ y: reduce ? 0 : -4 }}
                whileTap={{ scale: 0.9 }}
                className={`grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-white/5 text-xl text-slate-300 backdrop-blur-md transition-colors duration-300 ${hover}`}
              >
                <Icon />
              </MotionA>
            ))}
          </MotionDiv>
        </MotionDiv>
      </div>
    </section>
  );
};

export default AboutMe;