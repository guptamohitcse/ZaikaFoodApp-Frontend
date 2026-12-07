import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  applyCatchResult,
  computeFallSpeed,
  createInitialGameState,
  readHighScore,
  saveHighScore,
} from './sliceCatchEngine';

const FOOD_SPRITES = [
  { kind: 'pizza', src: '/images/products/pizza-1.webp', color: '#ffb703', label: 'P' },
  { kind: 'burger', src: '/images/products/burger-1.webp', color: '#ff6b35', label: 'B' },
  { kind: 'food', src: '/images/products/biryani-1.webp', color: '#ffd166', label: 'Z' },
];

export const SliceCatchGame = () => {
  const canvasRef = useRef(null);
  const stateRef = useRef(createInitialGameState(480));
  const keysRef = useRef({ left: false, right: false });
  const imagesRef = useRef({});
  const audioCtxRef = useRef(null);

  const [hud, setHud] = useState({ score: 0, combo: 0, lives: 3, gameOver: false, paused: false });
  const [highScore, setHighScore] = useState(() => readHighScore());
  const [soundOn, setSoundOn] = useState(false);

  const playTone = useCallback(
    (freq) => {
      if (!soundOn) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.06;
        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);
        osc.start();
        osc.stop(audioCtxRef.current.currentTime + 0.09);
      } catch {
        // Ignore audio errors
      }
    },
    [soundOn]
  );

  const restart = useCallback(() => {
    const width = canvasRef.current?.clientWidth || 480;
    stateRef.current = createInitialGameState(width);
    setHud({ score: 0, combo: 0, lives: 3, gameOver: false, paused: false });
  }, []);

  const togglePause = useCallback(() => {
    if (stateRef.current.gameOver) return;
    stateRef.current.paused = !stateRef.current.paused;
    setHud((h) => ({ ...h, paused: stateRef.current.paused }));
  }, []);

  useEffect(() => {
    FOOD_SPRITES.forEach((s) => {
      const img = new Image();
      img.src = s.src;
      imagesRef.current[s.kind] = img;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePause();
      }
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    const onVisibility = () => {
      if (document.hidden && !stateRef.current.gameOver) {
        stateRef.current.paused = true;
        setHud((h) => ({ ...h, paused: true }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width || 480));
      const h = Math.max(320, Math.floor(rect.height || 340));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (stateRef.current.trayX > w) stateRef.current.trayX = w / 2;
    };
    resize();
    window.addEventListener('resize', resize);

    let lastTime = performance.now();
    let rafId = null;

    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const width = canvas.clientWidth || 480;
      const height = canvas.clientHeight || 340;
      const st = stateRef.current;
      const trayWidth = Math.min(110, width * 0.24);
      const trayY = height - 34;

      if (!st.paused && !st.gameOver) {
        const moveSpeed = 380;
        if (keysRef.current.left) st.trayX -= moveSpeed * dt;
        if (keysRef.current.right) st.trayX += moveSpeed * dt;
        st.trayX = Math.max(trayWidth / 2 + 8, Math.min(width - trayWidth / 2 - 8, st.trayX));

        st.spawnTimer += dt;
        if (st.spawnTimer >= 0.72) {
          st.spawnTimer = 0;
          const isHazard = Math.random() < 0.25;
          const sprite = FOOD_SPRITES[Math.floor(Math.random() * FOOD_SPRITES.length)];
          st.items.push({
            x: 28 + Math.random() * Math.max(40, width - 56),
            y: -24,
            size: 40,
            kind: isHazard ? 'hazard' : sprite.kind,
            color: sprite.color,
          });
        }

        const speed = computeFallSpeed(st.score, reducedMotion);
        const remaining = [];
        let changed = false;

        for (const item of st.items) {
          item.y += speed * dt;
          const hitY = item.y + item.size / 2 >= trayY - 8 && item.y - item.size / 2 <= trayY + 14;
          const hitX = Math.abs(item.x - st.trayX) <= trayWidth / 2 + 16;

          if (hitY && hitX) {
            const next = applyCatchResult(st, item.kind);
            st.score = next.score;
            st.combo = next.combo;
            st.lives = next.lives;
            st.gameOver = next.gameOver;
            changed = true;
            playTone(item.kind === 'hazard' ? 180 : 540);
            if (st.gameOver) {
              setHighScore(saveHighScore(st.score));
            }
            continue;
          }

          if (item.y < height + 40) {
            remaining.push(item);
          }
        }
        st.items = remaining;
        if (changed) {
          setHud({
            score: st.score,
            combo: st.combo,
            lives: st.lives,
            gameOver: st.gameOver,
            paused: st.paused,
          });
        }
      }

      // Draw background
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#140806';
      ctx.fillRect(0, 0, width, height);

      // Draw falling items
      for (const item of st.items) {
        if (item.kind === 'hazard') {
          ctx.beginPath();
          ctx.arc(item.x, item.y, 17, 0, Math.PI * 2);
          ctx.fillStyle = '#d62828';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffb703';
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', item.x, item.y);
        } else {
          const img = imagesRef.current[item.kind];
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(item.x, item.y, item.size / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(img, item.x - item.size / 2, item.y - item.size / 2, item.size, item.size);
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(item.x, item.y, 18, 0, Math.PI * 2);
            ctx.fillStyle = item.color || '#ffb703';
            ctx.fill();
          }
        }
      }

      // Draw chef tray (safe cross-browser rounded rect)
      const rx = st.trayX - trayWidth / 2;
      const ry = trayY;
      const rw = trayWidth;
      const rh = 14;
      const r = 7;
      ctx.fillStyle = '#ffb703';
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.lineTo(rx + rw - r, ry);
      ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
      ctx.lineTo(rx + rw, ry + rh - r);
      ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
      ctx.lineTo(rx + r, ry + rh);
      ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
      ctx.lineTo(rx, ry + r);
      ctx.quadraticCurveTo(rx, ry, rx + r, ry);
      ctx.closePath();
      ctx.fill();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [playTone]);

  const handlePointerMove = (clientX) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    stateRef.current.trayX = clientX - rect.left;
  };

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border border-[#ffb703]/30 bg-[#1e0b08] p-5 text-[#F5E3CD] shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#ffb703]">Slice Catch</h2>
          <p className="text-xs text-[#F5E3CD]/75">
            Move with Arrow keys, A/D, or drag. Avoid red chilli bombs (!).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-label={soundOn ? 'Mute sound' : 'Enable sound'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#140806] text-[#F5E3CD]"
          >
            {soundOn ? <Volume2 className="h-4 w-4" strokeWidth={1.5} /> : <VolumeX className="h-4 w-4" strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={togglePause}
            aria-label={hud.paused ? 'Resume game' : 'Pause game'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#140806] text-[#F5E3CD]"
          >
            {hud.paused ? <Play className="h-4 w-4" strokeWidth={1.5} /> : <Pause className="h-4 w-4" strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={restart}
            aria-label="Restart game"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#140806] text-[#F5E3CD]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div aria-live="polite" className="mt-3 flex items-center justify-between text-xs">
        <span>
          Score: <strong className="tabular-nums text-[#ffb703]" data-testid="game-score">{hud.score}</strong>
          {hud.combo > 2 && <span className="ml-2 text-[#ff6b35]">×{Math.min(4, 1 + Math.floor(hud.combo / 3))} combo</span>}
        </span>
        <span>Best: <strong className="tabular-nums text-white">{highScore}</strong></span>
        <span>Lives: <strong className="tabular-nums text-white">{hud.lives}</strong></span>
      </div>

      <div className="relative mt-3 overflow-hidden rounded-xl border border-white/10">
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onTouchMove={(e) => e.touches[0] && handlePointerMove(e.touches[0].clientX)}
          className="block h-[340px] w-full cursor-ew-resize touch-none"
        />

        {hud.gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6 text-center">
            <h3 className="font-display text-3xl font-bold text-white">Game Over</h3>
            <p className="mt-2 text-sm text-[#F5E3CD]/80">
              Final score: <span className="tabular-nums text-[#ffb703]">{hud.score}</span>
            </p>
            <button
              type="button"
              onClick={restart}
              className="mt-5 h-11 rounded-full bg-[#ffb703] px-6 text-xs font-bold text-[#140806]"
            >
              Play again
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-center gap-4 md:hidden">
        <button
          type="button"
          onTouchStart={() => { keysRef.current.left = true; }}
          onTouchEnd={() => { keysRef.current.left = false; }}
          onMouseDown={() => { keysRef.current.left = true; }}
          onMouseUp={() => { keysRef.current.left = false; }}
          aria-label="Move tray left"
          className="flex h-12 w-24 items-center justify-center rounded-full border border-white/15 bg-[#140806] text-white"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onTouchStart={() => { keysRef.current.right = true; }}
          onTouchEnd={() => { keysRef.current.right = false; }}
          onMouseDown={() => { keysRef.current.right = true; }}
          onMouseUp={() => { keysRef.current.right = false; }}
          aria-label="Move tray right"
          className="flex h-12 w-24 items-center justify-center rounded-full border border-white/15 bg-[#140806] text-white"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

export default SliceCatchGame;
