import React, { useState, useEffect, useRef } from "react";
import { Snowflake, ArrowRight, Play, Wind } from "lucide-react";

// --- Particle Component ---
const IceParticle = ({ delay, left, size }) => (
  <div
    className="absolute rounded-full bg-white animate-float-particle opacity-0"
    style={{
      left: `${left}%`,
      top: '100%',
      width: `${size}px`,
      height: `${size}px`,
      animationDelay: `${delay}s`,
      boxShadow: `0 0 ${size * 2}px rgba(164, 236, 255, 0.8)`
    }}
  />
);

// --- Frost Overlay Component ---
const FreezeOverlay = ({ isFrozen, origin }) => {
  const cx = origin ? origin.x : 50;
  const cy = origin ? origin.y : 50;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden transition-all duration-[1500ms] ease-out ${
        isFrozen ? "opacity-100 backdrop-blur-[8px] pointer-events-auto" : "opacity-0 backdrop-blur-none pointer-events-none"
      }`}
      style={{
        // Expand circle from click origin
        clipPath: isFrozen 
          ? `circle(150% at ${cx}px ${cy}px)` 
          : `circle(0% at ${cx}px ${cy}px)`,
      }}
    >
      {/* Base Tint */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/40 via-blue-900/20 to-slate-900/40 mix-blend-hard-light"></div>

      {/* Texture Layer */}
      <div 
        className="absolute inset-0 opacity-40 mix-blend-overlay animate-pan-slow"
        style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundSize: '300px 300px'
        }}
      ></div>

      {/* Crack Pattern (Scales in) */}
      <div className={`absolute inset-0 transition-transform duration-[2000ms] ease-out ${isFrozen ? 'scale-100 opacity-30' : 'scale-110 opacity-0'}`}>
        <svg className="w-full h-full" preserveAspectRatio="none">
            <defs>
                <pattern id="crackPattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                    <path d="M10,10 L40,50 L20,80 M90,10 L60,40 L80,90" stroke="white" strokeWidth="0.5" fill="none" strokeOpacity="0.5"/>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#crackPattern)" />
        </svg>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(180,240,255,0.15)_100%)] animate-pulse-slow"></div>

      {/* Particles */}
      {isFrozen && (
        <>
           {[...Array(20)].map((_, i) => (
             <IceParticle 
               key={i} 
               delay={Math.random() * 2} 
               left={Math.random() * 100} 
               size={Math.random() * 4 + 2} 
             />
           ))}
        </>
      )}

      {/* Frozen Text */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center z-10 ${isFrozen ? 'opacity-100' : 'opacity-0'}`}>
        <h1 className={`text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-cyan-200 tracking-tighter drop-shadow-[0_0_60px_rgba(6,182,212,0.8)] transition-all duration-500 delay-300 ${isFrozen ? 'scale-100 translate-y-0' : 'scale-150 translate-y-10'}`}>
          FROZEN
        </h1>
        <p className={`text-cyan-200/70 text-xl mt-4 font-light tracking-[0.5em] uppercase transition-all duration-700 delay-500 ${isFrozen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            System Halted
        </p>
      </div>
    </div>
  );
};

const Hero = () => {
  const [isFrozen, setIsFrozen] = useState(false);
  const [freezeOrigin, setFreezeOrigin] = useState(null);
  const buttonRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    return () => {
      if (audioCtxRef.current) audioCtxRef.current.close();
    }
  }, []);

  // --- Sound Logic ---
  const playCrackSound = () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    // Noise Buffer (Crack sound)
    const bufferSize = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1000;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.8, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Low thud oscillator
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(100, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.2);
    
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.3, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  };

  const handleFreeze = (e) => {
    if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setFreezeOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    }
    setIsFrozen(true);
  };

  const handleThaw = () => {
      playCrackSound();
      setIsFrozen(false);
  };

  return (
    <section className="relative w-full min-h-screen pt-32 pb-20 px-6 text-center overflow-hidden bg-[#0B1121] selection:bg-cyan-500/30">
      
      <FreezeOverlay isFrozen={isFrozen} origin={freezeOrigin} />

      {/* Thaw Button (Appears when frozen) */}
      {isFrozen && (
          <div 
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[60] cursor-pointer animate-bounce-slow" 
            onClick={handleThaw}
          >
              <div className="group flex items-center gap-3 px-8 py-3 rounded-full bg-slate-900/80 border border-cyan-500/30 backdrop-blur-xl shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:bg-red-950/80 hover:border-red-500/50 transition-all duration-300">
                  <Wind className="text-cyan-400 group-hover:text-red-400 animate-pulse" size={20} />
                  <span className="text-cyan-100 font-medium tracking-widest text-xs uppercase group-hover:text-red-100">Initiate Thaw</span>
              </div>
          </div>
      )}

      {/* Background Grid/Glow */}
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_50%_200px,#1e293b,transparent)]"></div>
         <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
      </div>

      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-950/30 text-cyan-400 text-xs font-bold tracking-wider uppercase mb-8">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
        </span>
        Cryo-Engine V.3
      </div>

      {/* Heading */}
      <h1 className="text-5xl md:text-8xl font-bold text-white mb-8 tracking-tighter leading-tight">
        <span className="inline-block text-slate-500">Absolute</span>{" "}
        <span className="inline-block bg-gradient-to-r from-cyan-200 via-white to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(164,236,255,0.3)]">Zero.</span>
      </h1>

      <p className="text-lg text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
        Deploy the ultimate stillness. 
        <span className="text-cyan-400 font-normal"> One click</span> to halt the digital entropy.
      </p>

      {/* --- Action Buttons --- */}
      <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-20 relative z-20">
        
        {/* Freeze Button */}
        <button 
            ref={buttonRef}
            onClick={handleFreeze}
            disabled={isFrozen}
            className={`group relative px-10 py-5 rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden transition-all duration-300 
                ${isFrozen ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(6,182,212,0.3)]'}`}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent opacity-30"></div>

            <div className="relative flex items-center gap-4">
                <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-500/30 group-hover:bg-cyan-500 group-hover:text-white transition-colors duration-300">
                    <Snowflake size={20} className="text-cyan-400 group-hover:text-white group-hover:animate-spin-slow" />
                </div>
                <div className="text-left">
                    <div className="text-white font-bold tracking-wide text-lg">Deep Freeze</div>
                    <div className="text-slate-500 text-xs uppercase tracking-wider group-hover:text-cyan-300 transition-colors">Click to execute</div>
                </div>
                <ArrowRight className="text-slate-600 ml-2 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
        </button>

        {/* Secondary Button */}
        <button 
            disabled={isFrozen}
            className={`px-8 py-5 rounded-2xl border border-slate-800 text-slate-400 font-medium transition-all duration-300 flex items-center gap-3 
            ${isFrozen ? 'opacity-50 cursor-not-allowed' : 'hover:text-white hover:border-slate-600 hover:bg-slate-800/50'}`}
        >
            <Play size={18} className="fill-current" />
            <span>Watch Trailer</span>
        </button>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap justify-center gap-12 border-t border-slate-800/50 pt-12 max-w-5xl mx-auto">
          {[
              { label: "Active Users", value: "2.4M" },
              { label: "Uptime", value: "99.9%" },
              { label: "Latency", value: "<10ms" }
          ].map((stat, i) => (
              <div key={i} className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs text-slate-500 uppercase tracking-widest">{stat.label}</div>
              </div>
          ))}
      </div>

      <style jsx>{`
        @keyframes float-particle {
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 0.8; }
          100% { transform: translateY(-100vh) scale(1.2); opacity: 0; }
        }
        @keyframes pan-slow {
          0% { background-position: 0% 0%; }
          100% { background-position: 100% 100%; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-float-particle { animation: float-particle 4s linear forwards; }
        .animate-pan-slow { animation: pan-slow 20s linear infinite; }
        .animate-spin-slow { animation: spin-slow 3s linear infinite; }
        .animate-pulse-slow { animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
    </section>
  );
};

export default Hero;
