import React from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { FaCode } from "react-icons/fa6";
import aboutMe from "../../../public/myimage.jpg";

const MotionDiv = motion.div;

const item = {
  hidden: { opacity: 0, scale: 0.92, y: 24 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

const AboutMeImage = () => {
  const reduce = useReducedMotion();

  // 3D tilt following the mouse
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 150, damping: 15 });
  const sy = useSpring(my, { stiffness: 150, damping: 15 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-10, 10]);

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
    <MotionDiv
      variants={item}
      className="flex justify-center lg:justify-end"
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
        {/* Offset outline frame */}
        <div className="absolute -bottom-4 -right-4 h-full w-full rounded-3xl border-2 border-cyan-500/40 dark:border-cyan-400/30" />

        {/* Glow behind the photo */}
        <div className="absolute inset-4 rounded-3xl bg-cyan-500/30 blur-3xl dark:bg-cyan-400/25" />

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
            src={aboutMe}
            alt="Rasel Mahmud"
            className="relative h-80 w-72 rounded-3xl bg-slate-200 object-cover object-top dark:bg-slate-800 sm:h-96 sm:w-80"
          />
        </div>

        {/* Floating badge */}
        <MotionDiv
          animate={reduce ? {} : { y: [0, -10, 0] }}
          transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
          style={{ z: 50 }}
          className="absolute -left-4 bottom-10 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-100 sm:-left-8"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-xs text-white">
            <FaCode />
          </span>
          Full Stack Developer
        </MotionDiv>
      </MotionDiv>
    </MotionDiv>
  );
};

export default AboutMeImage;