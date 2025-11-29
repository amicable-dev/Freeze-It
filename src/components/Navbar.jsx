import React, { useState, useEffect, useRef } from "react";
import { Snowflake, Zap, Wind, Menu, X } from "lucide-react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeEffect, setActiveEffect] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const audioContextRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    
    const initAudio = () => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
    };
    window.addEventListener('click', initAudio, { once: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener('click', initAudio);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  // --- SCROLL TO TOP FUNCTION ---
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // --- SOUND EFFECTS ---
  const playSnowfallSound = () => {
    const ctx = audioContextRef.current;
    if (!ctx || ctx.state === 'suspended') ctx?.resume();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 1.5); 

    filter.type = 'lowpass';
    filter.frequency.value = 600;

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  };

  const playZapSound = () => {
    const ctx = audioContextRef.current;
    if (!ctx || ctx.state === 'suspended') ctx?.resume();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.1); 
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3); 

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  };

  const playWindSound = () => {
    const ctx = audioContextRef.current;
    if (!ctx || ctx.state === 'suspended') ctx?.resume();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5; 
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1;
    filter.frequency.setValueAtTime(200, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(600, ctx.currentTime + 0.8); 
    filter.frequency.linearRampToValueAtTime(200, ctx.currentTime + 1.5); 

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 1.5);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start();
  };

  const triggerEffect = (type, duration, soundFn) => {
      if (isAnimating) return;
      soundFn();
      setActiveEffect(type);
      setIsAnimating(true);
      setTimeout(() => {
          setActiveEffect(null);
          setIsAnimating(false);
      }, duration);
  }

  const ControlButton = ({ icon: Icon, label, onClick, activeColor, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`group relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]'}`}
    >
        <div className="absolute inset-0 bg-slate-800/50 border border-slate-700 rounded-xl backdrop-blur-sm transition-colors group-hover:border-cyan-500/30 group-hover:bg-slate-800"></div>
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50"></div>
        <Icon size={20} className={`relative z-10 text-slate-400 transition-colors duration-300 ${disabled ? '' : `group-hover:${activeColor}`}`} />
        <span className="absolute -bottom-8 opacity-0 group-hover:opacity-100 text-[10px] uppercase tracking-wider text-cyan-400 transition-opacity duration-300 whitespace-nowrap pointer-events-none font-medium">
            {label}
        </span>
    </button>
  );

  return (
    <>
      <nav 
        className={`fixed top-0 w-full z-50 transition-all duration-500 border-b ${
            scrolled 
            ? "bg-[#0B1121]/80 backdrop-blur-md border-slate-800/50 py-3" 
            : "bg-transparent border-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between">

            {/* Logo (Clickable -> Scroll to Top) */}
            <div 
                onClick={scrollToTop}
                className="flex items-center gap-3 group cursor-pointer transition-transform hover:scale-105"
                title="Back to Top"
            >
              <div className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 group-hover:border-cyan-400/50 transition-colors">
                <Snowflake className="text-cyan-400 group-hover:animate-spin-slow" size={20} />
              </div>
              <div className="flex flex-col">
                  <span className="text-xl font-bold text-white tracking-tight leading-none">FreezeIt</span>
                  <span className="text-[10px] text-cyan-500/70 font-medium uppercase tracking-widest leading-none mt-1">System Active</span>
              </div>
            </div>

            {/* Control Deck */}
            <div className="flex items-center gap-3 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800/50 backdrop-blur-md">
                <ControlButton icon={Snowflake} label="Cryo" activeColor="text-cyan-300" onClick={() => triggerEffect('snowfall', 3000, playSnowfallSound)} disabled={isAnimating} />
                <div className="w-px h-6 bg-slate-800 mx-1"></div>
                <ControlButton icon={Zap} label="Surge" activeColor="text-yellow-300" onClick={() => triggerEffect('zap', 1200, playZapSound)} disabled={isAnimating} />
                <div className="w-px h-6 bg-slate-800 mx-1"></div>
                <ControlButton icon={Wind} label="Vent" activeColor="text-teal-300" onClick={() => triggerEffect('wind', 2000, playWindSound)} disabled={isAnimating} />
            </div>
          </div>
        </div>
      </nav>

      {/* --- FULL SCREEN EFFECTS --- */}
      {activeEffect === 'snowfall' && (
        <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px] transition-opacity duration-500"></div>
          {[...Array(60)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-snowfall"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                animationDelay: `${Math.random() * 1}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              <div className="w-1.5 h-1.5 bg-white rounded-full blur-[1px] shadow-[0_0_10px_rgba(164,236,255,0.8)]" />
            </div>
          ))}
        </div>
      )}

      {activeEffect === 'zap' && (
        <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
          <div className="absolute inset-0 bg-blue-900/10 mix-blend-overlay animate-flash"></div>
          <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-full h-2 bg-cyan-400 blur-3xl opacity-50 animate-ping"></div>
          </div>
          {[...Array(15)].map((_, i) => (
            <Zap
              key={i}
              size={Math.random() * 60 + 40}
              className="absolute text-cyan-300 animate-zap-strike"
              style={{
                left: `${Math.random() * 90}%`,
                top: `${Math.random() * 90}%`,
                filter: 'drop-shadow(0 0 20px rgba(6,182,212,0.9))',
                transform: `rotate(${Math.random() * 360}deg)`,
                animationDelay: `${Math.random() * 0.3}s`
              }}
            />
          ))}
        </div>
      )}

      {activeEffect === 'wind' && (
        <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute h-[2px] bg-gradient-to-r from-transparent via-teal-200/50 to-transparent animate-wind-blow"
              style={{
                width: `${Math.random() * 300 + 200}px`,
                top: `${Math.random() * 100}%`,
                left: '-300px',
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${0.5 + Math.random() * 0.5}s`
              }}
            />
          ))}
        </div>
      )}

      <style jsx>{`
        @keyframes snowfall {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(110vh) translateX(${Math.random() * 100 - 50}px); opacity: 0; }
        }
        @keyframes flash {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
        @keyframes zap-strike {
          0% { opacity: 0; transform: scale(0.5); }
          50% { opacity: 1; transform: scale(1.2); }
          100% { opacity: 0; transform: scale(1.5); }
        }
        @keyframes wind-blow {
          0% { transform: translateX(0); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateX(150vw); opacity: 0; }
        }
        .animate-snowfall { animation: snowfall linear forwards; }
        .animate-flash { animation: flash 0.2s ease-out; }
        .animate-zap-strike { animation: zap-strike 0.3s ease-out forwards; }
        .animate-wind-blow { animation: wind-blow linear forwards; }
        .animate-spin-slow { animation: spin 4s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
};

export default Navbar;
