import React from "react";
import { Snowflake, Github, Linkedin, Twitter } from "lucide-react";

const Footer = () => {
  
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const socialLinks = [
    { icon: Github, url: "https://github.com/amicable-dev" },
    { icon: Linkedin, url: "https://www.linkedin.com/in/raghav-singh-8a3589263/" },
    { icon: Twitter, url: "https://twitter.com/" }
  ];

  return (
    <footer className="relative w-full bg-[#0B1121] border-t border-slate-800 text-slate-400 py-10 overflow-hidden">
      
      {/* Glow Effect */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-32 bg-cyan-900/5 blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-6 relative z-10">
        
        {/* Logo / Scroll To Top */}
        <div 
            onClick={scrollToTop} 
            className="flex items-center gap-3 group cursor-pointer transition-transform hover:scale-105"
        >
          <div className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900 border border-slate-700 group-hover:border-cyan-500/50 transition-colors shadow-lg">
            <Snowflake className="text-cyan-400 group-hover:animate-[spin_8s_linear_infinite]" size={20} />
          </div>
          <span className="text-xl font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors">FreezeIt</span>
        </div>

        {/* Social Links */}
        <div className="flex gap-4">
          {socialLinks.map((item, i) => (
            <a 
              key={i}
              href={item.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2.5 rounded-full bg-slate-800/50 border border-slate-700 hover:border-cyan-500/50 hover:bg-cyan-950/30 hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all duration-300"
            >
              <item.icon size={18} />
            </a>
          ))}
        </div>

        <div className="text-xs text-slate-600 font-medium tracking-wide mt-2">
          © 2025 FREEZEIT SYSTEMS. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
