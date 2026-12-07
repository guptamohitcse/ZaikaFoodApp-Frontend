import React, { useCallback, memo } from 'react';
import Particles from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

const ParticleBackground = memo(() => {
  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine);
  }, []);

  const options = {
    fullScreen: { enable: false },
    fpsLimit: 60,
    particles: {
      color: {
        value: ['#d62828', '#ff6b35', '#ffb703', '#7a0f1c'],
      },
      move: {
        enable: true,
        speed: 0.8,
        direction: 'top',
        random: true,
        straight: false,
        outModes: { default: 'out' },
      },
      number: {
        density: { enable: true, area: 800 },
        value: 40,
      },
      opacity: {
        value: { min: 0.2, max: 0.7 },
        animation: { enable: true, speed: 0.5, minimumValue: 0.1 },
      },
      size: {
        value: { min: 1.5, max: 3.5 },
      },
    },
    interactivity: {
      events: {
        onHover: { enable: true, mode: 'bubble' },
      },
      modes: {
        bubble: { distance: 100, size: 4.5, duration: 2, opacity: 0.8 },
      },
    },
    detectRetina: true,
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={options}
        className="w-full h-full"
      />
    </div>
  );
});

export default ParticleBackground;
