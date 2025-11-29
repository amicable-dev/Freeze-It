import React, { useState, useEffect, useRef } from "react";
import { 
    Shield, Zap, Globe, RotateCcw, MousePointer2, Trophy, Snowflake, 
    Terminal, Layers, Hammer, Brain, Disc, Activity, Lock, 
    Target, Timer, RefreshCw, Play, CheckCircle, AlertTriangle 
} from "lucide-react";

// --- SOUND ENGINE (Synthesized SFX) ---
const playSound = (type) => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    if (type === 'shatter') {
        // Glass shattering sound
        const bufferSize = ctx.sampleRate * 0.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 2000;
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        noise.start();
    } else if (type === 'flip') {
        // Card flip swoosh
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'match') {
        // Success chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
    } else if (type === 'click') {
        // UI click
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    } else if (type === 'ping') {
        // Radar/Target ping
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
    }
};

// --- GAME 1: CRYO MEMORY ---
const CryoMemory = () => {
    const initialCards = [
        { id: 1, icon: Snowflake, matched: false },
        { id: 2, icon: Zap, matched: false },
        { id: 3, icon: Shield, matched: false },
        { id: 4, icon: Globe, matched: false },
        { id: 5, icon: Lock, matched: false },
        { id: 6, icon: Activity, matched: false },
    ];
    const deck = [...initialCards, ...initialCards].map((c, i) => ({ ...c, uniqueId: i }));
    
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [moves, setMoves] = useState(0);
    const [bestScore, setBestScore] = useState(localStorage.getItem('cryoMemoryBest') || '-');

    useEffect(() => { shuffleCards(); }, []);

    const shuffleCards = () => {
        const shuffled = [...deck].sort(() => Math.random() - 0.5);
        setCards(shuffled);
        setFlipped([]);
        setMoves(0);
    };

    const handleCardClick = (index) => {
        if (flipped.length === 2 || cards[index].matched || flipped.includes(index)) return;

        playSound('flip');
        const newFlipped = [...flipped, index];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setMoves(prev => prev + 1);
            const [firstIndex, secondIndex] = newFlipped;
            if (cards[firstIndex].id === cards[secondIndex].id) {
                playSound('match');
                setCards(prev => prev.map((card, i) => 
                    (i === firstIndex || i === secondIndex) ? { ...card, matched: true } : card
                ));
                setFlipped([]);
                if (cards.filter(c => c.matched).length + 2 === cards.length) {
                    const newBest = bestScore === '-' || moves + 1 < bestScore ? moves + 1 : bestScore;
                    setBestScore(newBest);
                    localStorage.setItem('cryoMemoryBest', newBest);
                }
            } else {
                setTimeout(() => setFlipped([]), 1000);
            }
        }
    };

    return (
        <div className="relative h-full flex flex-col p-6 bg-slate-900/50 group">
             <div className="flex justify-between items-center mb-4">
                 <div className="flex items-center gap-2 text-yellow-400">
                     <Brain size={18} /> <span className="text-xs font-bold uppercase">Memory Core</span>
                 </div>
                 <div className="text-xs text-slate-400 flex gap-3">
                     <span>Moves: <b className="text-white">{moves}</b></span>
                     <span>Best: <b className="text-cyan-400">{bestScore}</b></span>
                 </div>
             </div>
             <div className="grid grid-cols-4 gap-2 h-full">
                 {cards.map((card, i) => (
                     <div key={i} onClick={() => handleCardClick(i)} className="relative w-full h-full cursor-pointer perspective-[1000px]">
                         <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flipped.includes(i) || card.matched ? 'rotate-y-180' : ''}`}>
                             <div className="absolute inset-0 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center backface-hidden hover:border-cyan-500/50 transition-colors">
                                 <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
                             </div>
                             <div className={`absolute inset-0 rounded-lg flex items-center justify-center backface-hidden rotate-y-180 border ${card.matched ? 'bg-cyan-900/40 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-slate-800 border-slate-600'}`}>
                                 <card.icon className={card.matched ? 'text-cyan-400' : 'text-white'} size={20} />
                             </div>
                         </div>
                     </div>
                 ))}
             </div>
             <button onClick={shuffleCards} className="absolute bottom-4 right-4 p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors"><RotateCcw size={14} className="text-white"/></button>
        </div>
    );
};

// --- GAME 2: FROST TYPER ---
const FrostTyper = () => {
    const [input, setInput] = useState("");
    const [state, setState] = useState('idle'); 
    const [wpm, setWpm] = useState(0);
    const targetText = "System freeze initiated.";
    const startTime = useRef(0);

    const start = () => {
        setState('playing');
        setInput("");
        setWpm(0);
        startTime.current = Date.now();
        playSound('click');
    };

    const handleChange = (e) => {
        const val = e.target.value;
        setInput(val);
        playSound('click');
        if (val === targetText) {
            const time = (Date.now() - startTime.current) / 1000 / 60;
            setWpm(Math.round((targetText.split(' ').length) / time));
            setState('result');
            playSound('match');
        }
    };

    return (
        <div className="relative h-full flex flex-col items-center justify-center p-6 bg-slate-900/50">
             <div className="absolute top-4 left-4 flex items-center gap-2 text-green-400">
                 <Terminal size={18} /> <span className="text-xs font-bold uppercase">Speed Link</span>
             </div>
             {state === 'idle' && (
                 <div className="text-center">
                     <button onClick={start} className="px-6 py-2 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500 hover:text-white transition-all font-bold">Start Test</button>
                 </div>
             )}
             {state === 'playing' && (
                 <div className="w-full text-center">
                     <div className="mb-4 font-mono text-slate-400 text-sm select-none tracking-wide">
                        {targetText.split('').map((char, i) => (
                            <span key={i} className={i < input.length ? (input[i] === char ? 'text-white' : 'text-red-500') : ''}>{char}</span>
                        ))}
                     </div>
                     <input autoFocus value={input} onChange={handleChange} className="w-full bg-transparent border-b border-slate-700 text-center text-white focus:outline-none focus:border-green-500 font-mono" />
                 </div>
             )}
             {state === 'result' && (
                 <div className="text-center">
                     <div className="text-4xl font-bold text-white mb-1">{wpm} <span className="text-sm text-slate-500">WPM</span></div>
                     <button onClick={start} className="text-xs text-green-400 hover:underline">Retry</button>
                 </div>
             )}
        </div>
    );
};

// --- GAME 3: FROST CANVAS ---
const FrostCanvas = () => {
    const canvasRef = useRef(null);
    const [drawing, setDrawing] = useState(false);

    const draw = (e) => {
        if (!drawing) return;
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const ctx = canvas.getContext('2d');
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = "cyan";
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    };

    const clear = () => {
        const cvs = canvasRef.current;
        cvs.getContext('2d').clearRect(0,0,cvs.width,cvs.height);
        playSound('shatter');
    };

    return (
        <div 
            className="relative h-full w-full bg-slate-900/50 cursor-crosshair touch-none"
            onMouseDown={() => { setDrawing(true); playSound('click'); }}
            onMouseUp={() => setDrawing(false)}
            onMouseLeave={() => setDrawing(false)}
            onMouseMove={draw}
        >
             <div className="absolute top-4 left-4 flex items-center gap-2 text-pink-400 pointer-events-none">
                 <Layers size={18} /> <span className="text-xs font-bold uppercase">Frost Paint</span>
             </div>
             <canvas ref={canvasRef} width={400} height={300} className="w-full h-full" />
             <button onClick={clear} className="absolute bottom-4 right-4 text-xs bg-slate-800 px-2 py-1 rounded text-white hover:bg-red-500/50">Clear</button>
        </div>
    );
};

// --- GAME 4: QUANTUM STABILIZER ---
const QuantumStabilizer = () => {
    const [pos, setPos] = useState(50);
    const [score, setScore] = useState(0);
    const [active, setActive] = useState(false);
    
    useEffect(() => {
        let interval;
        if (active) {
            interval = setInterval(() => {
                setPos(p => {
                    const drift = (Math.random() - 0.5) * 10;
                    const newPos = p + drift;
                    if (newPos < 0 || newPos > 100) {
                        setActive(false);
                        playSound('shatter');
                        return 50;
                    }
                    setScore(s => s + 1);
                    return newPos;
                });
            }, 50);
        }
        return () => clearInterval(interval);
    }, [active]);

    const handleMouseMove = (e) => {
        if (!active) return;
        const force = e.movementX * 0.5;
        setPos(p => Math.min(100, Math.max(0, p + force)));
    };

    return (
        <div className="relative h-full flex flex-col items-center justify-center p-6 bg-slate-900/50 overflow-hidden" onMouseMove={handleMouseMove}>
            <div className="absolute top-4 left-4 flex items-center gap-2 text-orange-400">
                 <Activity size={18} /> <span className="text-xs font-bold uppercase">Stabilizer</span>
             </div>
             {!active ? (
                 <div className="text-center">
                     {score > 0 && <div className="text-sm text-slate-400 mb-2">Last Stability: {score}ms</div>}
                     <button onClick={() => { setActive(true); setScore(0); setPos(50); playSound('click'); }} className="px-6 py-2 bg-orange-500/20 text-orange-400 border border-orange-500/50 rounded-lg font-bold hover:bg-orange-500 hover:text-white transition-all">Engage</button>
                 </div>
             ) : (
                 <div className="w-full max-w-[200px]">
                     <div className="text-center text-2xl font-bold text-white mb-4">{score}</div>
                     <div className="h-2 bg-slate-800 rounded-full overflow-hidden relative">
                         <div className="absolute top-0 bottom-0 w-4 bg-orange-500 rounded-full transition-all duration-75" style={{ left: `${pos}%` }}></div>
                     </div>
                     <div className="text-center text-xs text-slate-500 mt-2">Keep centered</div>
                 </div>
             )}
        </div>
    );
};

// --- GAME 5: ICE HACKER ---
const IceHacker = () => {
    const [sequence, setSequence] = useState([]);
    const [playing, setPlaying] = useState(false);
    const [userStep, setUserStep] = useState(0);
    const [flash, setFlash] = useState(null);

    const pads = [0, 1, 2, 3];
    const colors = ['bg-cyan-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500'];

    const addToSequence = () => {
        const next = Math.floor(Math.random() * 4);
        const newSeq = [...sequence, next];
        setSequence(newSeq);
        playSequence(newSeq);
    };

    const playSequence = (seq) => {
        setPlaying(false);
        seq.forEach((val, i) => {
            setTimeout(() => {
                setFlash(val);
                playSound('ping');
                setTimeout(() => setFlash(null), 300);
            }, (i + 1) * 600);
        });
        setTimeout(() => {
            setPlaying(true);
            setUserStep(0);
        }, (seq.length + 1) * 600);
    };

    const handlePadClick = (i) => {
        if (!playing) return;
        playSound('click');
        setFlash(i);
        setTimeout(() => setFlash(null), 200);

        if (i === sequence[userStep]) {
            if (userStep + 1 === sequence.length) {
                setTimeout(addToSequence, 1000);
            } else {
                setUserStep(prev => prev + 1);
            }
        } else {
            playSound('shatter');
            setSequence([]);
            setPlaying(false);
        }
    };

    return (
        <div className="relative h-full flex flex-col items-center justify-center p-6 bg-slate-900/50">
            <div className="absolute top-4 left-4 flex items-center gap-2 text-blue-400">
                 <Lock size={18} /> <span className="text-xs font-bold uppercase">Pattern Lock</span>
             </div>
             {sequence.length === 0 && !playing ? (
                 <button onClick={addToSequence} className="px-6 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/50 rounded-lg font-bold hover:bg-blue-500 hover:text-white transition-all">Hack</button>
             ) : (
                 <div className="grid grid-cols-2 gap-3">
                     {pads.map(i => (
                         <div 
                            key={i} 
                            onClick={() => handlePadClick(i)}
                            className={`w-12 h-12 rounded-xl cursor-pointer transition-all duration-200 ${colors[i]} ${flash === i ? 'brightness-150 scale-110 shadow-[0_0_20px_white]' : 'opacity-30 hover:opacity-50'}`}
                         />
                     ))}
                 </div>
             )}
             {sequence.length > 0 && <div className="mt-4 text-xs text-slate-500">Level: {sequence.length}</div>}
        </div>
    );
};

// --- GAME 6: ICE BREAKER ---
const IceBreaker = () => {
    const [health, setHealth] = useState(100);
    const hit = () => {
        if (health <= 0) {
            setHealth(100);
            playSound('ping');
            return;
        }
        setHealth(h => h - 10);
        playSound('click');
        if (health - 10 <= 0) playSound('shatter');
    };

    return (
         <div onClick={hit} className="relative h-full flex flex-col items-center justify-center p-6 bg-slate-900/50 cursor-pointer group select-none">
             <div className="absolute top-4 left-4 flex items-center gap-2 text-red-400">
                 <Hammer size={18} /> <span className="text-xs font-bold uppercase">Breaker</span>
             </div>
             {health > 0 ? (
                 <div className="relative w-24 h-24 bg-cyan-400/20 border border-cyan-400/50 rounded-xl flex items-center justify-center active:scale-95 transition-transform">
                     <div className="text-xl font-bold text-white">{health}%</div>
                 </div>
             ) : (
                 <div className="text-center animate-burst">
                     <div className="text-4xl">💥</div>
                     <div className="text-xs text-slate-400 mt-2">Broken! Click to reset</div>
                 </div>
             )}
         </div>
    );
};

// --- GAME 7: PRECISION AIM (Aim Trainer) ---
const PrecisionAim = () => {
    const [targets, setTargets] = useState([]);
    const [score, setScore] = useState(0);
    const [playing, setPlaying] = useState(false);
    const containerRef = useRef(null);
    const timerRef = useRef(null);
    const gameTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            clearTimeout(timerRef.current);
            clearTimeout(gameTimerRef.current);
        };
    }, []);

    const startGame = (e) => {
        e.stopPropagation();
        setScore(0);
        setTargets([]);
        setPlaying(true);
        playSound('click');
        spawnTarget();
        
        gameTimerRef.current = setTimeout(() => {
            setPlaying(false);
            setTargets([]);
            playSound('shatter');
        }, 15000);
    };

    const spawnTarget = () => {
        if (!containerRef.current) return;
        
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        const size = 30 + Math.random() * 20;
        const x = Math.random() * (width - size - 40) + 20;
        const y = Math.random() * (height - size - 40) + 20;
        
        const newTarget = { id: Date.now(), x, y, size };
        setTargets(prev => [...prev, newTarget]);
        
        const nextTime = Math.max(400, 900 - (score * 30));
        timerRef.current = setTimeout(spawnTarget, nextTime);
    };

    const hitTarget = (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        playSound('click');
        setScore(s => s + 1);
        setTargets(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div ref={containerRef} className="relative h-full flex flex-col items-center justify-center p-6 bg-slate-900/50 overflow-hidden group cursor-crosshair">
            <div className="absolute top-4 left-4 flex items-center gap-2 text-red-400 pointer-events-none z-10">
                 <Target size={18} /> <span className="text-xs font-bold uppercase">Precision Aim</span>
             </div>
             {!playing ? (
                 <div className="text-center relative z-20">
                     <div className="text-5xl font-bold text-white mb-2">{score}</div>
                     <div className="text-xs text-slate-500 uppercase mb-6">Targets Hit</div>
                     <button onClick={startGame} className="px-6 py-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg font-bold hover:bg-red-500 hover:text-white transition-all">Start Training</button>
                 </div>
             ) : (
                 targets.map(t => (
                     <div 
                        key={t.id}
                        onMouseDown={(e) => hitTarget(e, t.id)}
                        className="absolute rounded-full bg-red-500 border-2 border-white shadow-[0_0_15px_rgba(239,68,68,0.8)] cursor-pointer z-30 hover:scale-95 transition-transform"
                        style={{ left: t.x, top: t.y, width: t.size, height: t.size, animation: 'pop-in 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}
                     >
                         <div className="absolute inset-0 rounded-full animate-ping opacity-50 bg-red-400 pointer-events-none"></div>
                     </div>
                 ))
             )}
             <style jsx>{`@keyframes pop-in { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
        </div>
    );
};

// --- GAME 8: CHROMA MATCH (Color Logic) ---
const ChromaMatch = () => {
    const [gridSize, setGridSize] = useState(2);
    const [score, setScore] = useState(0);
    const [diffIndex, setDiffIndex] = useState(0);
    const [baseColor, setBaseColor] = useState({ h: 200, s: 80, l: 50 });

    const generateLevel = (currentScore) => {
        const newSize = Math.min(6, Math.floor(Math.sqrt(currentScore + 4)));
        const newDiff = Math.floor(Math.random() * (newSize * newSize));
        const hue = Math.floor(Math.random() * 360);
        setGridSize(newSize);
        setDiffIndex(newDiff);
        setBaseColor({ h: hue, s: 80, l: 50 });
    };

    const handleBlockClick = (i) => {
        if (i === diffIndex) {
            playSound('ping');
            setScore(s => s + 1);
            generateLevel(score + 1);
        } else {
            playSound('shatter');
            setScore(0);
            generateLevel(0);
        }
    };

    useEffect(() => generateLevel(0), []);

    return (
        <div className="relative h-full flex flex-col items-center justify-center p-6 bg-slate-900/50">
            <div className="absolute top-4 left-4 flex items-center gap-2 text-pink-400 pointer-events-none">
                 <Layers size={18} /> <span className="text-xs font-bold uppercase">Chroma Match</span>
            </div>
            <div className="text-center mb-2"><span className="text-white font-bold text-xl">{score}</span></div>
            <div className="grid gap-2 w-48 h-48" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
                {[...Array(gridSize * gridSize)].map((_, i) => {
                    const lightness = i === diffIndex ? baseColor.l + 15 : baseColor.l;
                    return (
                        <div key={i} onClick={() => handleBlockClick(i)} className="rounded-md cursor-pointer hover:scale-95 transition-transform shadow-lg border border-white/10" style={{ backgroundColor: `hsl(${baseColor.h}, ${baseColor.s}%, ${lightness}%)` }} />
                    );
                })}
            </div>
             <div className="text-xs text-slate-500 mt-4">Find the lighter block</div>
        </div>
    );
};

// --- GAME 9: REFLEX PULSE (Reaction) ---
const ReflexPulse = () => {
    const [state, setState] = useState('idle'); 
    const [time, setTime] = useState(0);
    const [count, setCount] = useState(3);
    const startTimeRef = useRef(0);
    const timeoutRef = useRef(null);
    const intervalRef = useRef(null);

    useEffect(() => {
        return () => {
            clearTimeout(timeoutRef.current);
            clearInterval(intervalRef.current);
        };
    }, []);

    const startTest = (e) => {
        e?.stopPropagation();
        setState('countdown');
        setCount(3);
        playSound('click');
        intervalRef.current = setInterval(() => {
            setCount(prev => {
                if (prev === 1) {
                    clearInterval(intervalRef.current);
                    startWaiting();
                    return 0;
                }
                playSound('click');
                return prev - 1;
            });
        }, 1000);
    };

    const startWaiting = () => {
        setState('waiting');
        const delay = 2000 + Math.random() * 3000;
        timeoutRef.current = setTimeout(() => {
            setState('now');
            startTimeRef.current = Date.now();
            playSound('ping');
        }, delay);
    };

    const handleClick = () => {
        if (state === 'waiting') {
            clearTimeout(timeoutRef.current);
            setState('early');
            playSound('shatter');
        } else if (state === 'now') {
            const elapsed = Date.now() - startTimeRef.current;
            setTime(elapsed);
            setState('result');
            playSound('match');
        } else if (state === 'result' || state === 'early') {
            setState('idle');
        }
    };

    return (
        <div 
            onMouseDown={handleClick}
            className={`relative h-full flex flex-col items-center justify-center p-6 cursor-pointer transition-colors duration-300 select-none
                ${state === 'waiting' ? 'bg-red-900/40' : ''}
                ${state === 'now' ? 'bg-green-500' : 'bg-slate-900/50'}
                ${state === 'early' ? 'bg-orange-900/40' : ''}
            `}
        >
             <div className="absolute top-4 left-4 flex items-center gap-2 text-white pointer-events-none z-10">
                 <Zap size={18} /> <span className="text-xs font-bold uppercase">Reflex Pulse</span>
             </div>
             {state === 'idle' && (
                 <div className="text-center animate-fade-in z-20">
                     <Timer size={48} className="text-white mx-auto mb-2" />
                     <button onClick={startTest} className="px-6 py-2 bg-white/10 border border-white/20 rounded-lg text-white font-bold hover:bg-white hover:text-black transition-all">Start Sequence</button>
                 </div>
             )}
             {state === 'countdown' && <div className="text-7xl font-black text-white animate-pulse pointer-events-none">{count}</div>}
             {state === 'waiting' && <div className="text-2xl font-bold text-red-400 tracking-[0.5em] animate-pulse pointer-events-none">WAIT...</div>}
             {state === 'now' && <div className="text-6xl font-black text-white scale-150 pointer-events-none">CLICK!</div>}
             {state === 'result' && (
                 <div className="text-center pointer-events-none">
                     <div className="text-5xl font-bold text-white mb-1">{time}ms</div>
                     <div className="text-green-300 text-xs uppercase">Reaction Time</div>
                     <div className="mt-4 text-white/50 text-sm">Click to reset</div>
                 </div>
             )}
             {state === 'early' && (
                 <div className="text-center pointer-events-none">
                     <AlertTriangle size={32} className="text-orange-400 mx-auto mb-2" />
                     <div className="text-2xl font-bold text-orange-400 mb-1">TOO EARLY</div>
                     <div className="text-slate-400 text-sm">Wait for green signal</div>
                 </div>
             )}
        </div>
    );
};

// --- MAIN COMPONENT ---
const IcePlayground = () => {
  return (
    <section className="w-full py-20 bg-[#0B1121] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4">
        <div className="mb-10 flex flex-col md:flex-row items-end justify-between border-b border-slate-800 pb-6">
            <div>
                <h2 className="text-4xl font-bold text-white">Cryo <span className="text-cyan-400">Playground</span></h2>
                <p className="text-slate-400 mt-2">Interactive diagnostic modules. Status: <span className="text-green-400">Online</span></p>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 auto-rows-[280px] gap-6">
            {/* 1. Memory (Wide) */}
            <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-yellow-500/30 transition-all"><CryoMemory /></div>
            
            {/* 2. Typer */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-green-500/30 transition-all"><FrostTyper /></div>
            
            {/* 3. Paint */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-pink-500/30 transition-all"><FrostCanvas /></div>

            {/* 4. Stabilizer */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-orange-500/30 transition-all"><QuantumStabilizer /></div>

            {/* 5. Hacker */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-blue-500/30 transition-all"><IceHacker /></div>

            {/* 6. Breaker (Wide) */}
            <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-cyan-500/30 transition-all"><IceBreaker /></div>

            {/* 7. Aim */}
            <div className="md:col-span-2 lg:col-span-1 bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-red-500/30 transition-all"><PrecisionAim /></div>

            {/* 8. Chroma */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-pink-500/30 transition-all"><ChromaMatch /></div>

            {/* 9. Reflex (Wide) */}
            <div className="md:col-span-2 lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:border-green-500/30 transition-all"><ReflexPulse /></div>
        </div>
      </div>
      <style jsx>{`
        .rotate-y-180 { transform: rotateY(180deg); }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .animate-burst { animation: burst 0.3s ease-out forwards; }
        @keyframes burst { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>
    </section>
  );
};

export default IcePlayground;
