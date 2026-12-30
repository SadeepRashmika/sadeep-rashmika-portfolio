import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bug,
  Cpu,
  Gamepad2,
  Play,
  RotateCcw,
  ShieldAlert,
  Trophy,
  Zap,
} from "lucide-react";

const GRID_SIZE = 16;

function BugZapGame() {
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem("sr_bugzap_best") || 0);
    } catch {
      return 0;
    }
  });
  const [cells, setCells] = useState(Array(GRID_SIZE).fill(null));
  const [feedback, setFeedback] = useState("Tap bugs & chips — avoid alerts!");

  const spawnItems = useCallback(() => {
    const next = Array(GRID_SIZE).fill(null);
    const slots = [...Array(GRID_SIZE).keys()].sort(() => Math.random() - 0.5);
    const count = 3 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      next[slots[i]] = r < 0.55 ? "bug" : r < 0.82 ? "chip" : "bomb";
    }
    setCells(next);
  }, []);

  const startGame = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setRunning(true);
    setFeedback("Zap the bugs before time runs out!");
    spawnItems();
  };

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false);
          setCells(Array(GRID_SIZE).fill(null));
          setFeedback("Round complete! Play again to beat your record.");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!running) return undefined;
    const spawner = setInterval(spawnItems, 1150);
    return () => clearInterval(spawner);
  }, [running, spawnItems]);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      try {
        localStorage.setItem("sr_bugzap_best", String(score));
      } catch {
        // ignore storage errors
      }
    }
  }, [score, best]);

  const hitCell = (idx) => {
    if (!running) return;
    const item = cells[idx];
    if (!item) return;

    const updated = [...cells];
    updated[idx] = null;
    setCells(updated);

    if (item === "bomb") {
      setStreak(0);
      setScore((s) => Math.max(0, s - 15));
      setFeedback("Firewall hit! -15 pts (Streak reset)");
      return;
    }

    const nextStreak = streak + 1;
    setStreak(nextStreak);
    const multiplier = nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
    const base = item === "chip" ? 25 : 10;
    const gained = base * multiplier;
    setScore((s) => s + gained);
    setFeedback(
      `${item === "chip" ? "IoT Chip!" : "Bug Zapped!"} +${gained} pts${
        multiplier > 1 ? ` (${multiplier}x combo)` : ""
      }`
    );
  };

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12">
      {/* Left Stats & Controls */}
      <div className="space-y-5 lg:col-span-5">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-white/10 bg-[#06080f] p-3 text-center">
            <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
              Score
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
              {score}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#06080f] p-3 text-center">
            <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
              Time
            </div>
            <div
              className={`mt-1 font-display text-2xl font-bold ${
                timeLeft <= 6 && running ? "text-rose-400" : "text-white"
              }`}
            >
              {timeLeft}s
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#06080f] p-3 text-center">
            <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
              Best
            </div>
            <div className="mt-1 flex items-center justify-center gap-1 font-display text-2xl font-bold text-indigo-300">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>{best}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-3 font-mono-tech text-xs text-cyan-200">
          {feedback}
        </div>

        <div className="space-y-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Bug className="h-4 w-4 text-cyan-400" />
            <span>Code Bug = +10 pts (Combos up to 3x!)</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-400" />
            <span>ESP32 Power Chip = +25 pts</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <span>Security Alert = -15 pts (Avoid!)</span>
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] transition-all hover:brightness-110"
        >
          {running ? (
            <>
              <RotateCcw className="h-4 w-4" />
              <span>Restart Round</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>{timeLeft === 0 ? "Play Again" : "Start 30s Challenge"}</span>
            </>
          )}
        </button>
      </div>

      {/* Right 4x4 Circuit Board */}
      <div className="lg:col-span-7">
        <div className="grid grid-cols-4 gap-2.5 rounded-2xl border border-white/10 bg-[#06080f] p-3.5 sm:gap-3 sm:p-4">
          {cells.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => hitCell(idx)}
              className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 active:scale-95 ${
                item === "bug"
                  ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-300 shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)]"
                  : item === "chip"
                  ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300 shadow-[0_0_20px_-6px_rgba(52,211,153,0.6)]"
                  : item === "bomb"
                  ? "border-rose-500/60 bg-rose-500/15 text-rose-400"
                  : "border-white/[0.06] bg-[#0b101d] text-slate-700 hover:border-white/15"
              }`}
            >
              {item === "bug" && <Bug className="h-6 w-6 sm:h-7 sm:w-7" />}
              {item === "chip" && <Zap className="h-6 w-6 sm:h-7 sm:w-7" />}
              {item === "bomb" && (
                <ShieldAlert className="h-6 w-6 sm:h-7 sm:w-7" />
              )}
              {!item && <Cpu className="h-4 w-4 opacity-25" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const COLS = 20;
const ROWS = 14;
const CELL = 20;

function NeonSnakeGame() {
  const canvasRef = useRef(null);
  const dirRef = useRef({ x: 1, y: 0 });
  const nextDirRef = useRef({ x: 1, y: 0 });
  const snakeRef = useRef([
    { x: 6, y: 7 },
    { x: 5, y: 7 },
    { x: 4, y: 7 },
  ]);
  const foodRef = useRef({ x: 13, y: 7 });

  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem("sr_snake_best") || 0);
    } catch {
      return 0;
    }
  });

  const placeFood = (snake) => {
    let pt;
    do {
      pt = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
      };
    } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
    return pt;
  };

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#06080f";
    ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);

    // Subtle Grid Lines
    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, ROWS * CELL);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(COLS * CELL, y * CELL);
      ctx.stroke();
    }

    // Energy Food
    const food = foodRef.current;
    ctx.save();
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(
      food.x * CELL + CELL / 2,
      food.y * CELL + CELL / 2,
      CELL * 0.34,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // Snake Body
    const snake = snakeRef.current;
    snake.forEach((seg, idx) => {
      ctx.fillStyle =
        idx === 0
          ? "#38bdf8"
          : idx % 2 === 0
          ? "rgba(34, 211, 238, 0.72)"
          : "rgba(99, 102, 241, 0.78)";
      ctx.beginPath();
      ctx.roundRect(
        seg.x * CELL + 2,
        seg.y * CELL + 2,
        CELL - 4,
        CELL - 4,
        5
      );
      ctx.fill();
    });
  }, []);

  const resetGame = useCallback(() => {
    const initial = [
      { x: 6, y: 7 },
      { x: 5, y: 7 },
      { x: 4, y: 7 },
    ];
    snakeRef.current = initial;
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = placeFood(initial);
    setScore(0);
    setGameOver(false);
    setPlaying(true);
    drawBoard();
  }, [drawBoard]);

  const setDirection = useCallback((dx, dy) => {
    const cur = dirRef.current;
    if (cur.x === -dx && cur.y === -dy) return;
    nextDirRef.current = { x: dx, y: dy };
  }, []);

  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  useEffect(() => {
    if (!playing) return undefined;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
      }
      if (k === "arrowup" || k === "w") setDirection(0, -1);
      if (k === "arrowdown" || k === "s") setDirection(0, 1);
      if (k === "arrowleft" || k === "a") setDirection(-1, 0);
      if (k === "arrowright" || k === "d") setDirection(1, 0);
    };
    window.addEventListener("keydown", onKey, { passive: false });
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, setDirection]);

  useEffect(() => {
    if (!playing || gameOver) return undefined;
    const tick = setInterval(() => {
      dirRef.current = nextDirRef.current;
      const snake = [...snakeRef.current];
      const head = {
        x: (snake[0].x + dirRef.current.x + COLS) % COLS,
        y: (snake[0].y + dirRef.current.y + ROWS) % ROWS,
      };

      if (snake.some((s) => s.x === head.x && s.y === head.y)) {
        setGameOver(true);
        setPlaying(false);
        return;
      }

      snake.unshift(head);
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        foodRef.current = placeFood(snake);
        setScore((prev) => {
          const next = prev + 10;
          if (next > best) {
            setBest(next);
            try {
              localStorage.setItem("sr_snake_best", String(next));
            } catch {
              // ignore
            }
          }
          return next;
        });
      } else {
        snake.pop();
      }

      snakeRef.current = snake;
      drawBoard();
    }, 125);

    return () => clearInterval(tick);
  }, [playing, gameOver, best, drawBoard]);

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-[#06080f] p-3.5 text-center">
            <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
              Score
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
              {score}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#06080f] p-3.5 text-center">
            <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
              High Score
            </div>
            <div className="mt-1 flex items-center justify-center gap-1 font-display text-2xl font-bold text-indigo-300">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>{best}</span>
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-400">
          Use <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-mono-tech text-slate-200">Arrow Keys</kbd> /{" "}
          <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-mono-tech text-slate-200">WASD</kbd> or the touch D-Pad below. Wrap-around borders enabled!
        </p>

        {/* Touch / Click D-Pad */}
        <div className="mx-auto grid w-36 grid-cols-3 gap-1.5 sm:mx-0">
          <div />
          <button
            type="button"
            onClick={() => setDirection(0, -1)}
            aria-label="Move up"
            className="flex h-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#06080f] text-white hover:border-cyan-400/50"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => setDirection(-1, 0)}
            aria-label="Move left"
            className="flex h-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#06080f] text-white hover:border-cyan-400/50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDirection(0, 1)}
            aria-label="Move down"
            className="flex h-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#06080f] text-white hover:border-cyan-400/50"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDirection(1, 0)}
            aria-label="Move right"
            className="flex h-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#06080f] text-white hover:border-cyan-400/50"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={
            gameOver
              ? resetGame
              : () => setPlaying((p) => !p)
          }
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] transition-all hover:brightness-110"
        >
          <Play className="h-4 w-4" />
          <span>
            {gameOver
              ? "Play Again"
              : playing
              ? "Pause Snake"
              : "Start Neon Snake"}
          </span>
        </button>
      </div>

      <div className="lg:col-span-7">
        <div className="relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#06080f] p-2">
          <canvas
            ref={canvasRef}
            width={COLS * CELL}
            height={ROWS * CELL}
            className="block h-auto w-full rounded-xl"
          />
          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-xs">
              <div className="font-display text-2xl font-bold text-white">
                Game Over!
              </div>
              <div className="mt-1 font-mono-tech text-xs text-cyan-300">
                Final Score: {score}
              </div>
              <button
                type="button"
                onClick={resetGame}
                className="mt-4 cursor-pointer rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MiniGameSection() {
  const [activeGame, setActiveGame] = useState("bugzap");

  return (
    <section
      id="arcade"
      className="section-divider py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
              INTERACTIVE MINI ARCADE
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Take a{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                quick break.
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Test your reflexes with Bug Zap or play classic Neon Snake right
              inside the portfolio.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-white/10 bg-[#0b101d] p-1">
            <button
              type="button"
              onClick={() => setActiveGame("bugzap")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                activeGame === "bugzap"
                  ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Bug className="h-3.5 w-3.5" />
              <span>Bug Zap</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveGame("snake")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                activeGame === "snake"
                  ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>Neon Snake</span>
            </button>
          </div>
        </div>

        <div className="surface-card mt-10 rounded-2xl p-5 sm:p-8">
          {activeGame === "bugzap" ? <BugZapGame /> : <NeonSnakeGame />}
        </div>
      </div>
    </section>
  );
}
