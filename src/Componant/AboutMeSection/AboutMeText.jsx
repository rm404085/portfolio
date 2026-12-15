import React from "react";
import { NavLink } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa6";

const MotionDiv = motion.div;
const MotionH1 = motion.h1;
const MotionP = motion.p;
const MotionSpan = motion.span;

const TECH = ["React.js", "Next.js", "MERN Stack"];

const group = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const AboutMeText = () => {
  const reduce = useReducedMotion();

  return (
    <MotionDiv
      variants={group}
      className="flex flex-col items-center text-center lg:items-start lg:text-left"
    >
      <MotionH1
        variants={item}
        className="mb-3 bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-5xl font-extrabold leading-tight text-transparent dark:from-cyan-300 dark:to-indigo-300 sm:text-6xl"
      >
        About Me
      </MotionH1>

      {/* Animated underline */}
      <MotionSpan
        variants={{
          hidden: { scaleX: 0 },
          show: { scaleX: 1, transition: { duration: 0.8, ease: "easeOut" } },
        }}
        className="mb-8 block h-1 w-20 origin-left rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"
      />

      <MotionP
        variants={item}
        className="mb-6 max-w-xl font-sans text-lg leading-relaxed text-slate-600 dark:text-slate-300"
      >
        I am a passionate Full Stack Developer who loves building user-friendly
        web applications. With experience in React.js, Next.js, and MERN stack,
        I aim to craft clean, modern, and high-performing applications.
      </MotionP>

      {/* Tech chips */}
      <MotionDiv
        variants={item}
        className="mb-10 flex flex-wrap justify-center gap-2 lg:justify-start"
      >
        {TECH.map((t) => (
          <MotionSpan
            key={t}
            whileHover={{ y: reduce ? 0 : -3 }}
            className="rounded-full border border-cyan-600/30 bg-cyan-500/10 px-4 py-1.5 text-sm font-medium text-cyan-700 backdrop-blur-sm dark:border-cyan-400/30 dark:text-cyan-300"
          >
            {t}
          </MotionSpan>
        ))}
      </MotionDiv>

      <MotionDiv
        variants={item}
        whileHover={{ scale: reduce ? 1 : 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <NavLink
          to="/skills"
          className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3 text-lg font-semibold text-white shadow-[0_12px_32px_-10px_rgba(6,182,212,0.7)] transition-shadow duration-300 hover:shadow-[0_16px_40px_-8px_rgba(37,99,235,0.8)]"
        >
          My Skills
          <FaArrowRight className="text-sm transition-transform duration-300 group-hover:translate-x-1" />
        </NavLink>
      </MotionDiv>
    </MotionDiv>
  );
};

export default AboutMeText;