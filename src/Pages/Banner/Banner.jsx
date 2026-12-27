import React from 'react';
import './Banner.css';
import './Button.css';
import './ImageBox.css';
import './Hero3D.css';
import { motion as Motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { FaFacebook, FaGithub, FaLinkedin, FaWhatsapp } from 'react-icons/fa6';
import Hero3D from './Hero3D';

import image from '../../assets/images/profile.jpg';
import resume from '../../assets/resume/my_resume.pdf';

/* If the 3D scene fails, hide only the scene, not the whole page */
class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error('3D scene failed:', error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const socials = [
  { Icon: FaFacebook, label: 'Facebook', href: 'https://www.facebook.com/mdrasel.mahmud.16568548' },
  { Icon: FaLinkedin, label: 'LinkedIn', href: 'https://www.linkedin.com/in/rasel-mahmud-1ab0b5333/' },
  { Icon: FaGithub, label: 'GitHub', href: 'https://github.com/rm404085' },
  { Icon: FaWhatsapp, label: 'WhatsApp', href: 'https://wa.me/yourwhatsapplink' },
];

const container = { show: { transition: { staggerChildren: 0.12, delayChildren: 1 } } };
const rise = {
  hidden: { opacity: 0, y: 50, rotateX: -70 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { type: 'spring', stiffness: 90, damping: 14 } },
};

const START = 0.8; // seconds before "H" appears
const STEP = 0.50; // gap between two letters

/* letters appear one by one; "from" is the position of the first letter */
const Letters = ({ text, from = 0, className = '' }) =>
  text.split('').map((ch, i) => (
    <Motion.span
      key={i}
      aria-hidden="true"
      className={`inline-block whitespace-pre ${className}`}
      initial={{ opacity: 0, y: 40, z: -300, rotateX: -100, scale: 2, filter: 'blur(12px)' }}
      animate={{ opacity: 1, y: 0, z: 0, rotateX: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1], delay: START + (from + i) * STEP }}
      whileHover={{ y: -12, scale: 1.2, transition: { duration: 0.2, delay: 0 } }}
    >
      {ch}
    </Motion.span>
  ));

const TiltCard = () => {
  const reduced = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 140, damping: 15 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-20, 20]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [16, -16]), spring);

  const move = (e) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <Motion.div
      className="tilt-stage"
      initial={{ opacity: 0, scale: 0.6, rotateY: 90 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ type: 'spring', stiffness: 60, damping: 14, delay: 1.5 }}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      <Motion.div className="tilt-card" style={{ rotateX, rotateY }}>
        <span className="orbit orbit-a" />
        <span className="orbit orbit-b" />
        <div className="box">
          <div className="content">
            <img src={image} alt="Rasel Mahmud" />
            <h2>
              Rasel Mahmud
              <br />
              <span>Web developer</span>
            </h2>
            <a className="underline" href={resume}>Hire Me</a>
          </div>
        </div>
      </Motion.div>
    </Motion.div>
  );
};

const Banner = () => (
  <div className="animated-gradient hero3d-section text-white mb-36 min-h-screen w-full">
    <SceneBoundary>
      <Hero3D />
    </SceneBoundary>

    <div className="flex flex-col lg:flex-row-reverse items-center justify-between gap-16 max-w-5xl mx-auto w-full py-16">
      <TiltCard />

      <Motion.div
        className="w-full lg:w-1/2 [perspective:800px]"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <Motion.p variants={rise} className="text-cyan-300 text-lg">
          Full-stack web developer
        </Motion.p>

        <h1
          className="text-4xl lg:text-6xl font-bold leading-tight mt-2"
          aria-label="Hello, I’m Rasel Mahmud"
        >
          <span className="name-line block">
            <Letters text="Hello, I’m" />
          </span>
          <span className="name-3d block text-5xl lg:text-7xl pb-2">
            <Letters text="Rasel Mahmud" from={10} className="gradient-text" />
          </span>
        </h1>

        <Motion.p variants={rise} className="py-5 text-zinc-300 text-base lg:text-lg">
          A passionate web developer with 1.5 years of front-end experience
        </Motion.p>

        <Motion.div variants={rise} className="flex gap-4 mb-8">
          {socials.map(({ Icon, label, href }) => (
            <Motion.a
              key={label}
              href={href}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
              className="social-3d"
              whileHover={{ y: -8, rotateY: 360, scale: 1.15 }}
              transition={{ duration: 0.6 }}
            >
              <Icon />
            </Motion.a>
          ))}
        </Motion.div>

        <Motion.div variants={rise}>
          <a href={resume} download className="btnn inline-block">Download Resume</a>
        </Motion.div>
      </Motion.div>
    </div>
  </div>
);

export default Banner;