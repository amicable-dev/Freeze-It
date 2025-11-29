import React, { useState, useEffect } from "react";
import { Linkedin, Github, ArrowRight, Snowflake, Terminal, Cpu, Globe, Server, ExternalLink } from "lucide-react";

const IceParticle = ({ delay, left, size, duration }) => (
  <div
    className="absolute rounded-full bg-white animate-float-particle opacity-0 pointer-events-none"
    style={{
      left: `${left}%`,
      top: '100%',
      width: `${size}px`,
      height: `${size}px`,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      boxShadow: `0 0 ${size * 2}px rgba(164, 236, 255, 0.8)`
    }}
  />
);

const Connect = () => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
      duration: 10 + Math.random() * 10
    }));
    setParticles(newParticles);
  }, []);

  return (
    <section className="relative w-full py-32 overflow-hidden">
      
      {/* --- BACKGROUND WRAPPER --- */}
      <div className="absolute inset-0 w-full h-full">
        <div className="absolute inset-0 pointer-events-none opacity-20">
            <div
            className="absolute inset-0"
            style={{
                backgroundImage: `
                linear-gradient(rgba(103, 232, 249, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(103, 232, 249, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: "50px 50px",
                animation: "grid-move 20s linear infinite",
            }}
            ></div>
        </div>

        <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse-slow"></div>
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]"></div>
        </div>

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {particles.map(p => (
                <IceParticle key={p.id} {...p} />
            ))}
        </div>
      </div>

      {/* --- CONTENT CONTAINER --- */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="relative bg-slate-900/40 border border-slate-700/50 backdrop-blur-2xl p-8 md:p-16 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] group">
            
            {/* Top Highlight Border */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent opacity-70"></div>
            
            <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-16">
            
            {/* LEFT: VISION & COPY */}
            <div className="max-w-2xl text-center lg:text-left">
                
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-8 shadow-[0_0_15px_rgba(34,211,238,0.2)] animate-fade-in">
                <Snowflake size={14} className="animate-spin-slow" />
                The Architect's Vision
                </div>
                
                {/* Heading */}
                <h2 className="text-5xl md:text-6xl font-bold text-white mb-8 leading-tight tracking-tight drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                Freezing the <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-300 animate-gradient-x drop-shadow-[0_0_20px_rgba(6,182,212,0.5)]">
                    Digital Entropy.
                </span>
                </h2>
                
                <div className="space-y-6 text-lg text-slate-300 leading-relaxed font-light">
                <p>
                    In a world of constant chaos, we engineered the impossible: 
                    <span className="text-cyan-200 font-medium drop-shadow-sm"> Absolute Stillness.</span>
                </p>
                <p>
                    We built this infrastructure to lock down critical systems with cryo-precision. 
                    Your uptime isn't just maintained—it's <span className="text-white font-semibold">frozen in perfection</span> at 99.99%.
                </p>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start mt-12">
                <button className="group relative px-8 py-4 bg-cyan-500 text-slate-950 rounded-xl font-bold overflow-hidden transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(6,182,212,0.6)]">
                    <div className="absolute inset-0 bg-white/40 translate-y-full group-hover:translate-y-0 transition-transform duration-300 skew-y-12"></div>
                    <span className="relative z-10 flex items-center gap-2">
                    Start Free Trial <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
                    </span>
                </button>
                
                <button className="px-8 py-4 bg-slate-800/50 text-white border border-slate-600 rounded-xl font-semibold hover:bg-slate-800 hover:border-cyan-500/50 transition-all flex items-center gap-2 group">
                    Read Manifesto <ExternalLink size={16} className="opacity-50 group-hover:opacity-100 transition-opacity"/>
                </button>
                </div>
            </div>

            {/* RIGHT: CONNECT & TERMINAL */}
            <div className="flex flex-col items-center lg:items-end gap-8 w-full lg:w-auto">
                
                {/* Glowing Socials */}
                <div className="flex flex-col items-center lg:items-end gap-4">
                <div className="text-cyan-500/70 text-[10px] uppercase tracking-[0.2em] font-bold">Establish Uplink</div>
                <div className="flex gap-4">
                    {/* LinkedIn */}
                    <a 
                    href="https://www.linkedin.com/in/raghav-singh-8a3589263/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group relative p-4 bg-slate-900/80 border border-slate-700 rounded-2xl transition-all duration-300 hover:border-cyan-400 hover:shadow-[0_0_30px_cyan] hover:-translate-y-1"
                    >
                    <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity"></div>
                    <Linkedin size={28} className="text-slate-400 group-hover:text-cyan-300 transition-colors relative z-10" />
                    </a>

                    {/* GitHub */}
                    <a 
                    href="https://github.com/amicable-dev" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group relative p-4 bg-slate-900/80 border border-slate-700 rounded-2xl transition-all duration-300 hover:border-blue-500 hover:shadow-[0_0_30px_#3b82f6] hover:-translate-y-1"
                    >
                    <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity"></div>
                    <Github size={28} className="text-slate-400 group-hover:text-blue-300 transition-colors relative z-10" />
                    </a>
                </div>
                </div>

                {/* Holographic Terminal */}
                <div className="w-full max-w-sm bg-black/60 rounded-2xl border border-slate-800 overflow-hidden backdrop-blur-md shadow-2xl relative group-hover:border-slate-700/80 transition-colors">
                {/* Scanline effect */}
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[size:100%_4px] pointer-events-none opacity-20"></div>
                
                {/* Header */}
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">root@cryo-core:~</span>
                </div>
                
                {/* Content */}
                <div className="p-5 font-mono text-xs space-y-4 relative">
                    <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-2"><Globe size={12} className="text-blue-400"/> NETWORK</span>
                    <span className="text-white">GLOBAL_MESH_V4</span>
                    </div>
                    <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-2"><Cpu size={12} className="text-purple-400"/> CPU_LOAD</span>
                    <span className="text-cyan-400">0.001% (IDLE)</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                    <span className="flex items-center gap-2"><Server size={12} className="text-orange-400"/> NODES</span>
                    <span className="text-white">ACTIVE_LOCKED</span>
                    </div>
                    
                    <div className="pt-2 text-green-400 animate-pulse">
                    {`>`} _ Connection Secure. Ready for Input.
                    </div>
                </div>
                </div>

            </div>

            </div>
        </div>
      </div>

      {/* --- ANIMATION STYLES --- */}
      <style jsx>{`
        @keyframes grid-move {
          0% { transform: translateY(0); }
          100% { transform: translateY(50px); }
        }
        @keyframes float-particle {
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 0.8; }
          100% { transform: translateY(-100vh) scale(1.2); opacity: 0; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
        @keyframes gradient-x {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-float-particle { animation: float-particle 10s linear infinite; }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animate-gradient-x { background-size: 200% 200%; animation: gradient-x 5s ease infinite; }
        .animate-fade-in { animation: fadeIn 1s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
};

export default Connect;
