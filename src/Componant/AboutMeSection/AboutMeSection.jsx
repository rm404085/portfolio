import React from "react";
import { motion } from "framer-motion";
import AboutMeText from "./AboutMeText";
import AboutMeImage from "./AboutMeImage";

const MotionSection = motion.section;

// Parent controls the order: text first, then the photo
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.2 } },
};

const AboutMeSection = () => {
  return (
    <MotionSection
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="relative isolate w-full overflow-hidden px-4 py-20 md:px-10 lg:py-28"
    >
      {/* Soft background glows */}
      <div className="pointer-events-none absolute -left-24 top-0 -z-10 h-80 w-80 rounded-full bg-cyan-400/20 blur-[110px] dark:bg-cyan-500/15" />
      <div className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-indigo-400/20 blur-[110px] dark:bg-indigo-600/20" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2 lg:gap-20">
        <AboutMeText />
        <AboutMeImage />
      </div>
    </MotionSection>
  );
};

export default AboutMeSection;