import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Briefcase,
  ExternalLink,
  Volume2,
  VolumeX,
  Sparkles,
  Code2,
  FolderGit2,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Zap,
} from 'lucide-react';

const ROOM_WIDTH = 760;
const ROOM_HEIGHT = 400;
const WALL_PADDING = 54;
const PLAYER_RADIUS = 20;
const PEDESTAL_TRIGGER_RADIUS = 38;
const PEDESTAL_RELEASE_RADIUS = 56;
const PLAYER_SPEED = 3.6;

const PROJECTS = {
  seasentinel: {
    id: 'seasentinel',
    itemCode: '#001',
    quality: 4,
    name: 'Sea Sentinel',
    subtitle: 'Monitoreo y Protección Marítima',
    url: 'https://seasentinel.vercel.app/',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    tagline: '"Vigilancia oceánica en tiempo real"',
    description:
      'Plataforma web enfocada en la visualización, monitoreo y análisis de ecosistemas y rutas marítimas con interfaz moderna y responsiva.',
    stack: ['React', 'JavaScript', 'CSS Moderno', 'Vercel'],
    role: 'Desarrollo Frontend & Despliegue',
  },
  tboi: {
    id: 'tboi',
    itemCode: '#118',
    quality: 4,
    name: 'Guía del Sótano (TBOI)',
    subtitle: 'Enciclopedia Interactiva Repentance',
    url: 'https://aldillrock.github.io/Guia-TBOI/',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.45)',
    tagline: '"Sobrevive al sótano con conocimiento"',
    description:
      'Guía interactiva inspirada en The Binding of Isaac: Repentance con selector de personajes, bestiario filtrable, buscador de ítems por ID y mecánicas de reroll.',
    stack: ['HTML5', 'CSS3', 'JavaScript Vanilla', 'GitHub Pages'],
    role: 'Diseño UI Temático & Arquitectura Web',
  },
  zeldita: {
    id: 'zeldita',
    itemCode: '#042',
    quality: 4,
    name: 'Zeldita',
    subtitle: 'Aventura Web Estilo Retro',
    url: 'https://aldillrock.github.io/Zeldita/',
    color: '#4ade80',
    glow: 'rgba(74, 222, 128, 0.45)',
    tagline: '"Es peligroso ir solo, toma este código"',
    description:
      'Proyecto interactivo inspirado en los clásicos juegos de aventura y exploración 2D, enfocado en lógica de movimiento, colisiones y estética pixel art.',
    stack: ['JavaScript', 'HTML5 Canvas / DOM', 'Game Loop', 'GitHub Pages'],
    role: 'Lógica de Juego & Programación Web',
  },
};

const PEDESTAL_COORDS = [
  { index: 0, x: 190, y: 185, label: 'Pedestal I' },
  { index: 1, x: 380, y: 165, label: 'Pedestal II' },
  { index: 2, x: 570, y: 185, label: 'Pedestal III' },
];

function ItemSprite({ id, size = 42 }) {
  if (id === 'seasentinel') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)]">
        <rect x="14" y="4" width="4" height="24" fill="#0284c7" />
        <rect x="15" y="4" width="2" height="24" fill="#7dd3fc" />
        <rect x="8" y="6" width="3" height="10" fill="#38bdf8" />
        <rect x="21" y="6" width="3" height="10" fill="#38bdf8" />
        <rect x="8" y="13" width="16" height="3" fill="#0ea5e9" />
        <rect x="13" y="2" width="6" height="4" fill="#bae6fd" />
        <circle cx="16" cy="14" r="3" fill="#f0f9ff" />
      </svg>
    );
  }
  if (id === 'tboi') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)]">
        <rect x="7" y="7" width="18" height="18" rx="3" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
        <rect x="9" y="9" width="14" height="14" rx="2" fill="#ef4444" />
        <circle cx="12" cy="12" r="1.8" fill="#fef2f2" />
        <circle cx="20" cy="12" r="1.8" fill="#fef2f2" />
        <circle cx="16" cy="16" r="1.8" fill="#fef2f2" />
        <circle cx="12" cy="20" r="1.8" fill="#fef2f2" />
        <circle cx="20" cy="20" r="1.8" fill="#fef2f2" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.85)]">
      <polygon points="16,4 22,15 10,15" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
      <polygon points="10,15 16,26 4,26" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
      <polygon points="22,15 28,26 16,26" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
      <polygon points="16,7 19,13 13,13" fill="#fef08a" />
    </svg>
  );
}

function IsaacCharacter({ x, y, isMoving, facing, holdingItem }) {
  return (
    <div
      style={{
        transform: `translate(${x - 24}px, ${y - 34}px)`,
      }}
      className="pointer-events-none absolute left-0 top-0 z-20 will-change-transform"
    >
      {holdingItem && (
        <div className="absolute -top-11 left-1/2 -translate-x-1/2 animate-bounce">
          <div
            className="rounded-full p-1"
            style={{ backgroundColor: holdingItem.glow }}
          >
            <ItemSprite id={holdingItem.id} size={32} />
          </div>
        </div>
      )}

      <div className={isMoving ? 'animate-isaac-walk' : ''}>
        <svg width="48" height="54" viewBox="0 0 48 54">
          <ellipse cx="24" cy="49" rx="14" ry="4.5" fill="rgba(0,0,0,0.48)" />

          <rect x="17" y="34" width="14" height="11" rx="4" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2.2" />
          <rect x="17" y="43" width="5" height="5" rx="2" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2" />
          <rect x="26" y="43" width="5" height="5" rx="2" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2" />

          {holdingItem ? (
            <>
              <rect x="11" y="24" width="5" height="11" rx="2.5" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2" />
              <rect x="32" y="24" width="5" height="11" rx="2.5" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2" />
            </>
          ) : (
            <>
              <rect x="12" y="34" width="5" height="9" rx="2.5" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2" />
              <rect x="31" y="34" width="5" height="9" rx="2.5" fill="#f3c6b8" stroke="#2b1815" strokeWidth="2" />
            </>
          )}

          <rect
            x="9"
            y="8"
            width="30"
            height="27"
            rx="13"
            fill="#f7d1c4"
            stroke="#2b1815"
            strokeWidth="2.4"
          />

          {facing !== 'up' && (
            <>
              <circle cx="17.5" cy="21" r="4.2" fill="#1e1412" />
              <circle cx="30.5" cy="21" r="4.2" fill="#1e1412" />
              <circle cx="16.3" cy="19.7" r="1.4" fill="#ffffff" />
              <circle cx="29.3" cy="19.7" r="1.4" fill="#ffffff" />

              <rect x="15.5" y="25" width="4" height="6" rx="1.5" fill="#60a5fa" opacity="0.85" />
              <rect x="28.5" y="25" width="4" height="6" rx="1.5" fill="#60a5fa" opacity="0.85" />

              {holdingItem ? (
                <path d="M 20 28 Q 24 33 28 28 Z" fill="#451a1a" />
              ) : (
                <path d="M 20.5 29.5 Q 24 26.5 27.5 29.5" stroke="#2b1815" strokeWidth="2" fill="none" strokeLinecap="round" />
              )}
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

export default function App() {
  const [playerPos, setPlayerPos] = useState({ x: 380, y: 315 });
  const [isMoving, setIsMoving] = useState(false);
  const [facing, setFacing] = useState('down');

  const [pedestalItems, setPedestalItems] = useState(['seasentinel', 'tboi', 'zeldita']);
  const [equippedId, setEquippedId] = useState(null);
  const [selectedInfoId, setSelectedInfoId] = useState('tboi');

  const [holdingAnim, setHoldingAnim] = useState(false);
  const [flashRoom, setFlashRoom] = useState(false);
  const [shakeSlot, setShakeSlot] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [employerModalOpen, setEmployerModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'Muévete con WASD o Flechas hacia un pedestal para recoger un proyecto.'
  );
  const [lastLaunchedProject, setLastLaunchedProject] = useState(null);

  const keysPressedRef = useRef({});
  const virtualDirRef = useRef({ up: false, down: false, left: false, right: false });
  const playerPosRef = useRef({ x: 380, y: 315 });
  const pedestalItemsRef = useRef(['seasentinel', 'tboi', 'zeldita']);
  const equippedIdRef = useRef(null);
  const lockedPedestalRef = useRef(null);
  const employerModalOpenRef = useRef(false);

  useEffect(() => {
    pedestalItemsRef.current = pedestalItems;
  }, [pedestalItems]);

  useEffect(() => {
    equippedIdRef.current = equippedId;
  }, [equippedId]);

  useEffect(() => {
    employerModalOpenRef.current = employerModalOpen;
  }, [employerModalOpen]);

  const playRetroSound = useCallback(
    (type) => {
      if (!soundEnabled) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        if (type === 'pickup') {
          const notes = [392.0, 493.88, 587.33, 783.99];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, now + idx * 0.065);
            gain.gain.setValueAtTime(0.06, now + idx * 0.065);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.14);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.065);
            osc.stop(now + idx * 0.065 + 0.15);
          });
        } else if (type === 'activate') {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.055);
            gain.gain.setValueAtTime(0.1, now + idx * 0.055);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.055);
            osc.stop(now + idx * 0.055 + 0.24);
          });
        } else if (type === 'empty') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(140, now);
          osc.frequency.linearRampToValueAtTime(95, now + 0.15);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.17);
        }
      } catch (e) {
        return;
      }
    },
    [soundEnabled]
  );

  const activateEquippedItem = useCallback(() => {
    const currentId = equippedIdRef.current;
    if (!currentId) {
      playRetroSound('empty');
      setShakeSlot(true);
      setStatusMessage('No llevas ningún objeto equipado. Camina sobre un pedestal primero.');
      setTimeout(() => setShakeSlot(false), 320);
      return;
    }

    const project = PROJECTS[currentId];
    if (!project) return;

    playRetroSound('activate');
    setHoldingAnim(true);
    setFlashRoom(true);
    setLastLaunchedProject(project);
    setStatusMessage(`¡Activaste ${project.name}! Abriendo proyecto en una nueva pestaña...`);

    setTimeout(() => setFlashRoom(false), 260);
    setTimeout(() => setHoldingAnim(false), 1100);

    window.open(project.url, '_blank', 'noopener,noreferrer');
  }, [playRetroSound]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (employerModalOpenRef.current) {
        if (e.key === 'Escape') {
          setEmployerModalOpen(false);
        }
        return;
      }

      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === ' ' && !e.repeat) {
        activateEquippedItem();
        return;
      }

      keysPressedRef.current[key] = true;
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      keysPressedRef.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [activateEquippedItem]);

  useEffect(() => {
    let animationFrameId;

    const updateLoop = () => {
      if (!employerModalOpenRef.current) {
        const k = keysPressedRef.current;
        const v = virtualDirRef.current;

        let dx = 0;
        let dy = 0;

        if (k['w'] || k['arrowup'] || v.up) dy -= 1;
        if (k['s'] || k['arrowdown'] || v.down) dy += 1;
        if (k['a'] || k['arrowleft'] || v.left) dx -= 1;
        if (k['d'] || k['arrowright'] || v.right) dx += 1;

        if (dx !== 0 || dy !== 0) {
          const length = Math.hypot(dx, dy);
          dx = (dx / length) * PLAYER_SPEED;
          dy = (dy / length) * PLAYER_SPEED;

          if (Math.abs(dx) > Math.abs(dy)) {
            setFacing(dx < 0 ? 'left' : 'right');
          } else {
            setFacing(dy < 0 ? 'up' : 'down');
          }

          const minX = WALL_PADDING + PLAYER_RADIUS;
          const maxX = ROOM_WIDTH - WALL_PADDING - PLAYER_RADIUS;
          const minY = WALL_PADDING + PLAYER_RADIUS;
          const maxY = ROOM_HEIGHT - WALL_PADDING - PLAYER_RADIUS;

          const nextX = Math.max(minX, Math.min(maxX, playerPosRef.current.x + dx));
          const nextY = Math.max(minY, Math.min(maxY, playerPosRef.current.y + dy));

          playerPosRef.current = { x: nextX, y: nextY };
          setPlayerPos({ x: nextX, y: nextY });
          setIsMoving(true);

          if (lockedPedestalRef.current !== null) {
            const lockedPed = PEDESTAL_COORDS[lockedPedestalRef.current];
            const distFromLocked = Math.hypot(nextX - lockedPed.x, nextY - lockedPed.y);
            if (distFromLocked > PEDESTAL_RELEASE_RADIUS) {
              lockedPedestalRef.current = null;
            }
          }

          for (const ped of PEDESTAL_COORDS) {
            if (lockedPedestalRef.current === ped.index) continue;

            const dist = Math.hypot(nextX - ped.x, nextY - ped.y);
            if (dist <= PEDESTAL_TRIGGER_RADIUS) {
              const itemOnPedestal = pedestalItemsRef.current[ped.index];
              if (itemOnPedestal) {
                const previousEquipped = equippedIdRef.current;
                const updatedPedestals = [...pedestalItemsRef.current];
                updatedPedestals[ped.index] = previousEquipped;

                pedestalItemsRef.current = updatedPedestals;
                equippedIdRef.current = itemOnPedestal;
                lockedPedestalRef.current = ped.index;

                setPedestalItems(updatedPedestals);
                setEquippedId(itemOnPedestal);
                setSelectedInfoId(itemOnPedestal);
                playRetroSound('pickup');

                const pickedProject = PROJECTS[itemOnPedestal];
                if (previousEquipped) {
                  const droppedProject = PROJECTS[previousEquipped];
                  setStatusMessage(
                    `Equipaste "${pickedProject.name}" y dejaste "${droppedProject.name}" en el pedestal. ¡Pulsa ESPACIO para abrirlo!`
                  );
                } else {
                  setStatusMessage(
                    `Equipaste "${pickedProject.name}". ¡Pulsa ESPACIO para abrir el proyecto!`
                  );
                }
              }
              break;
            }
          }
        } else {
          setIsMoving(false);
        }
      }

      animationFrameId = requestAnimationFrame(updateLoop);
    };

    animationFrameId = requestAnimationFrame(updateLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [playRetroSound]);

  const equippedProject = equippedId ? PROJECTS[equippedId] : null;
  const inspectedProject = PROJECTS[selectedInfoId] || PROJECTS.tboi;

  const setVirtualButton = (dir, active) => {
    virtualDirRef.current[dir] = active;
  };

  return (
    <div className="min-h-screen bg-[#120c08] text-[#f4ead5] flex flex-col items-center justify-between px-3 py-4 sm:px-6">
      <header className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-3 bg-[#1d140e] border-2 border-[#5c4028] rounded-xl px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
        <div className="flex items-center gap-3">
          <button
            onClick={activateEquippedItem}
            title="Haz clic o presiona ESPACIO para activar el objeto"
            className={`relative w-14 h-14 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
              equippedProject
                ? 'bg-[#2b1e14] border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.35)] hover:scale-105 cursor-pointer'
                : 'bg-[#140e0a] border-[#4a3321] opacity-80 cursor-pointer'
            } ${shakeSlot ? 'animate-slot-shake border-red-500' : ''}`}
          >
            <span className="absolute -top-2 left-1.5 bg-[#1d140e] px-1 text-[9px] font-pixel text-amber-300">
              SPACE
            </span>
            {equippedProject ? (
              <ItemSprite id={equippedProject.id} size={30} />
            ) : (
              <span className="text-[10px] font-retro text-[#7c624c]">VACÍO</span>
            )}
            <div className="absolute right-1 bottom-1 w-1.5 h-4 rounded-sm bg-[#2b1e14] border border-[#5c4028] overflow-hidden">
              <div
                className={`w-full h-full transition-colors ${
                  equippedProject ? 'bg-emerald-400' : 'bg-transparent'
                }`}
              />
            </div>
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-pixel text-xs sm:text-sm text-amber-300 tracking-wide">
                RICARDO // PORTAFOLIO
              </h1>
              <span className="hidden sm:inline-block text-[11px] font-retro px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-200">
                SALA DEL TESORO
              </span>
            </div>
            <p className="font-hand text-base sm:text-lg text-[#d6c3a5] leading-tight mt-0.5">
              {equippedProject
                ? `Objeto Activo: ${equippedProject.name} — Presiona ESPACIO para ejecutar`
                : 'Camina hacia un pedestal dorado para equipar un proyecto'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-2.5 rounded-lg bg-[#2a1d14] hover:bg-[#38271b] border border-[#5c4028] text-amber-200 transition-colors"
            title={soundEnabled ? 'Silenciar efectos retro' : 'Activar efectos retro'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setEmployerModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#1a110a] font-retro font-bold text-xs sm:text-sm shadow-[0_3px_0_#92400e] active:translate-y-0.5 transition-all"
          >
            <Briefcase className="w-4 h-4" />
            <span>Vista Empleadores (3)</span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-4xl my-3 flex flex-col items-center">
        <div className="w-full overflow-x-auto flex justify-center">
          <div
            style={{ width: ROOM_WIDTH, height: ROOM_HEIGHT }}
            className="relative shrink-0 rounded-2xl border-[6px] border-[#6b4c2a] bg-[#2a1e15] shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_0_70px_rgba(0,0,0,0.75)] overflow-hidden select-none"
          >
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 42%, rgba(251, 191, 36, 0.38), transparent 68%), repeating-linear-gradient(0deg, #1b120c 0px, #1b120c 2px, transparent 2px, transparent 48px), repeating-linear-gradient(90deg, #1b120c 0px, #1b120c 2px, transparent 2px, transparent 48px)',
              }}
            />

            <div className="absolute inset-4 rounded-xl border-4 border-[#4d3520] pointer-events-none" />

            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-7 bg-[#160f0a] border-x-4 border-b-4 border-[#855d32] rounded-b-lg flex items-center justify-center">
              <div className="w-3 h-3 rotate-45 bg-amber-400/80 shadow-[0_0_8px_#fbbf24]" />
            </div>

            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#160f0a] border-x-4 border-t-4 border-[#5e4124] rounded-t-lg" />

            <div className="absolute top-12 left-12 w-4 h-4 rounded-full bg-amber-400/30 blur-[2px] animate-pulse" />
            <div className="absolute top-12 right-12 w-4 h-4 rounded-full bg-amber-400/30 blur-[2px] animate-pulse" />
            <div className="absolute bottom-12 left-12 w-4 h-4 rounded-full bg-amber-400/30 blur-[2px] animate-pulse" />
            <div className="absolute bottom-12 right-12 w-4 h-4 rounded-full bg-amber-400/30 blur-[2px] animate-pulse" />

            <div className="absolute inset-x-0 bottom-14 text-center pointer-events-none opacity-35">
              <p className="font-pixel text-[10px] tracking-widest text-amber-200">
                [WASD / FLECHAS] MOVER &nbsp;•&nbsp; [ESPACIO] USAR OBJETO
              </p>
            </div>

            {PEDESTAL_COORDS.map((ped) => {
              const itemId = pedestalItems[ped.index];
              const item = itemId ? PROJECTS[itemId] : null;
              const isSelected = item && selectedInfoId === item.id;

              return (
                <div
                  key={ped.index}
                  style={{
                    transform: `translate(${ped.x - 36}px, ${ped.y - 44}px)`,
                  }}
                  onClick={() => {
                    if (item) setSelectedInfoId(item.id);
                  }}
                  className="absolute left-0 top-0 w-[72px] h-[82px] flex flex-col items-center justify-end cursor-pointer group"
                >
                  {item && (
                    <>
                      <div
                        style={{ backgroundColor: item.glow }}
                        className="absolute top-1 w-14 h-14 rounded-full blur-md animate-pulse-glow pointer-events-none"
                      />
                      <div className="relative z-10 mb-1 animate-float-item">
                        <ItemSprite id={item.id} size={40} />
                      </div>
                    </>
                  )}

                  <svg width="56" height="32" viewBox="0 0 56 32" className="relative z-10">
                    <ellipse cx="28" cy="27" rx="22" ry="4.5" fill="rgba(0,0,0,0.55)" />
                    <rect x="10" y="20" width="36" height="7" rx="2" fill="#57534e" stroke="#1c1917" strokeWidth="2" />
                    <rect x="15" y="9" width="26" height="12" fill="#78716c" stroke="#1c1917" strokeWidth="2" />
                    <rect x="11" y="4" width="34" height="6" rx="2" fill="#a8a29e" stroke="#1c1917" strokeWidth="2" />
                    <line x1="21" y1="11" x2="21" y2="19" stroke="#44403c" strokeWidth="1.5" />
                    <line x1="35" y1="11" x2="35" y2="19" stroke="#44403c" strokeWidth="1.5" />
                  </svg>

                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-retro whitespace-nowrap transition-colors ${
                      item
                        ? isSelected
                          ? 'bg-amber-400 text-[#1a110a] font-bold'
                          : 'bg-[#160f0a]/90 text-amber-200 border border-[#5c4028]'
                        : 'bg-[#160f0a]/60 text-[#8a725c]'
                    }`}
                  >
                    {item ? item.name : 'Vacío'}
                  </span>
                </div>
              );
            })}

            <IsaacCharacter
              x={playerPos.x}
              y={playerPos.y}
              isMoving={isMoving}
              facing={facing}
              holdingItem={holdingAnim ? equippedProject : null}
            />

            {flashRoom && (
              <div className="absolute inset-0 bg-amber-200/35 pointer-events-none transition-opacity" />
            )}
          </div>
        </div>

        <div className="mt-3 flex md:hidden items-center justify-between w-full max-w-sm px-4 py-2 bg-[#1d140e] border border-[#5c4028] rounded-xl">
          <div className="grid grid-cols-3 gap-1 w-28">
            <div />
            <button
              onTouchStart={() => setVirtualButton('up', true)}
              onTouchEnd={() => setVirtualButton('up', false)}
              onMouseDown={() => setVirtualButton('up', true)}
              onMouseUp={() => setVirtualButton('up', false)}
              className="p-2 bg-[#2e2016] rounded border border-[#6b4c2a] flex justify-center active:bg-amber-500/30"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              onTouchStart={() => setVirtualButton('left', true)}
              onTouchEnd={() => setVirtualButton('left', false)}
              onMouseDown={() => setVirtualButton('left', true)}
              onMouseUp={() => setVirtualButton('left', false)}
              className="p-2 bg-[#2e2016] rounded border border-[#6b4c2a] flex justify-center active:bg-amber-500/30"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onTouchStart={() => setVirtualButton('down', true)}
              onTouchEnd={() => setVirtualButton('down', false)}
              onMouseDown={() => setVirtualButton('down', true)}
              onMouseUp={() => setVirtualButton('down', false)}
              className="p-2 bg-[#2e2016] rounded border border-[#6b4c2a] flex justify-center active:bg-amber-500/30"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              onTouchStart={() => setVirtualButton('right', true)}
              onTouchEnd={() => setVirtualButton('right', false)}
              onMouseDown={() => setVirtualButton('right', true)}
              onMouseUp={() => setVirtualButton('right', false)}
              className="p-2 bg-[#2e2016] rounded border border-[#6b4c2a] flex justify-center active:bg-amber-500/30"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={activateEquippedItem}
            className="px-4 py-3 rounded-xl bg-amber-500 text-[#1a110a] font-pixel text-[10px] shadow-[0_3px_0_#92400e] active:translate-y-0.5 flex items-center gap-1.5"
          >
            <Zap className="w-4 h-4" />
            <span>ESPACIO</span>
          </button>
        </div>
      </main>

      <section className="w-full max-w-4xl bg-[#e7d7b9] text-[#2b1d12] border-4 border-[#7c5832] rounded-xl p-4 sm:p-5 shadow-[0_12px_30px_rgba(0,0,0,0.75)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-[#c2ab82]">
          <div className="flex items-center gap-2 text-xs font-retro text-[#5c3d24]">
            <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          {lastLaunchedProject && (
            <a
              href={lastLaunchedProject.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-retro font-bold text-amber-900 underline hover:text-amber-700 shrink-0"
            >
              <span>Abrir {lastLaunchedProject.name} manualmente</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-14 h-14 rounded-xl bg-[#2b1e14] border-2 border-[#7c5832] flex items-center justify-center shrink-0 shadow-inner">
              <ItemSprite id={inspectedProject.id} size={36} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-[10px] px-2 py-0.5 rounded bg-[#2b1e14] text-amber-300">
                  ID {inspectedProject.itemCode}
                </span>
                <h2 className="font-retro font-bold text-lg sm:text-xl text-[#1f130a]">
                  {inspectedProject.name}
                </h2>
                <span className="text-xs font-retro px-2 py-0.5 rounded bg-amber-800/15 text-[#5c3d24]">
                  Calidad {inspectedProject.quality}/4
                </span>
              </div>
              <p className="font-hand text-lg italic text-[#5c3d24]">
                {inspectedProject.tagline}
              </p>
              <p className="text-sm text-[#382618] mt-1 max-w-2xl leading-relaxed">
                {inspectedProject.description}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {inspectedProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-[11px] font-retro px-2 py-0.5 rounded bg-[#d4be96] border border-[#a88c5e] text-[#2b1d12]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex sm:flex-row md:flex-col gap-2 w-full md:w-auto shrink-0">
            <a
              href={inspectedProject.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2b1e14] hover:bg-[#3d2b1d] text-amber-300 font-retro text-xs font-bold transition-colors"
            >
              <span>Visitar Sitio</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {employerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#1c130d] border-4 border-[#7c5832] rounded-2xl p-5 sm:p-6 text-[#f4ead5] shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#4a3321]">
              <div>
                <span className="font-pixel text-[10px] text-amber-400">
                  PORTAFOLIO PROFESIONAL DE DESARROLLO WEB
                </span>
                <h2 className="font-retro text-2xl font-bold text-white mt-1">
                  Ricardo — Proyectos del Semestre
                </h2>
                <p className="text-sm text-[#cbb696] mt-1">
                  Colección de aplicaciones web interactivas desarrolladas con React, JavaScript moderno y despliegue continuo en Vercel y GitHub Pages.
                </p>
              </div>
              <button
                onClick={() => setEmployerModalOpen(false)}
                className="p-2 rounded-lg bg-[#2b1e14] hover:bg-[#3d2b1d] border border-[#5c4028] text-amber-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">
              {Object.values(PROJECTS).map((proj) => (
                <div
                  key={proj.id}
                  className="bg-[#261a12] border-2 border-[#5c4028] rounded-xl p-4 flex flex-col justify-between hover:border-amber-400/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-11 h-11 rounded-lg bg-[#160f0a] border border-[#5c4028] flex items-center justify-center">
                        <ItemSprite id={proj.id} size={28} />
                      </div>
                      <span className="font-pixel text-[9px] text-amber-300 bg-amber-500/10 px-2 py-1 rounded">
                        {proj.itemCode}
                      </span>
                    </div>
                    <h3 className="font-retro font-bold text-base text-amber-200">
                      {proj.name}
                    </h3>
                    <p className="text-xs text-amber-400/80 font-retro mt-0.5">
                      {proj.role}
                    </p>
                    <p className="text-xs text-[#d6c3a5] mt-2 leading-relaxed">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {proj.stack.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] font-retro px-1.5 py-0.5 rounded bg-[#160f0a] text-[#cbb696] border border-[#4a3321]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <a
                    href={proj.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#1a110a] font-retro font-bold text-xs transition-colors"
                  >
                    <span>Abrir Proyecto</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#4a3321]">
              <div className="flex items-center gap-2 text-xs text-[#cbb696]">
                <Code2 className="w-4 h-4 text-amber-400" />
                <span>Desarrollado en React + Tailwind CSS</span>
              </div>
              <a
                href="https://github.com/aldillrock"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2b1e14] hover:bg-[#3d2b1d] border border-amber-500/50 text-amber-300 font-retro text-xs font-bold transition-colors"
              >
                <FolderGit2 className="w-4 h-4" />
                <span>GitHub: @aldillrock</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
