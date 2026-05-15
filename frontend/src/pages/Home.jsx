import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  /* ---------------- MOUSE EFFECT ---------------- */
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  /* ---------------- STATS ANIMATION ---------------- */
  const [displayedStats, setDisplayedStats] = useState({
    vaccines: 0,
    appointments: 0,
    reminders: 0,
    stock: 0
  });

  useEffect(() => {
    const targetStats = { vaccines: 42, appointments: 128, reminders: 96, stock: 27 };
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;

    Object.keys(targetStats).forEach((key) => {
      let current = 0;
      const target = targetStats[key];
      const increment = target / steps;

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        setDisplayedStats(prev => ({
          ...prev,
          [key]: Math.floor(current)
        }));
      }, interval);
    });
  }, []);

  /* ---------------- COMPLEX MEDICAL ELEMENTS FLOW ---------------- */
  const [medicalElements] = useState(() => {
    const createMedicalElement = (type, id) => {
      const medicalTypes = {
        stethoscope: {
          icon: "🩺",
          label: "Stethoscope",
          color: "hsl(200, 100%, 70%)",
          size: 60 + Math.random() * 40,
          isComplex: true
        },
        syringe: {
          icon: "💉",
          label: "Syringe",
          color: "hsl(0, 100%, 70%)",
          size: 50 + Math.random() * 30,
          isComplex: true
        },
        pill: {
          icon: "💊",
          label: "Medication",
          color: "hsl(120, 100%, 70%)",
          size: 40 + Math.random() * 20,
          isComplex: false
        },
        heart: {
          icon: "💓",
          label: "Heart Rate",
          color: "hsl(340, 100%, 70%)",
          size: 45 + Math.random() * 25,
          isComplex: false
        },
        dna: {
          icon: "🧬",
          label: "DNA",
          color: "hsl(280, 100%, 70%)",
          size: 55 + Math.random() * 35,
          isComplex: true
        },
        bacteria: {
          icon: "🦠",
          label: "Microbe",
          color: "hsl(160, 100%, 70%)",
          size: 48 + Math.random() * 32,
          isComplex: true
        },
        clipboard: {
          icon: "📋",
          label: "Medical Chart",
          color: "hsl(220, 100%, 70%)",
          size: 52 + Math.random() * 28,
          isComplex: false
        },
        hospital: {
          icon: "🏥",
          label: "Hospital",
          color: "hsl(180, 100%, 70%)",
          size: 65 + Math.random() * 35,
          isComplex: false
        },
        ambulance: {
          icon: "🚑",
          label: "Ambulance",
          color: "hsl(20, 100%, 70%)",
          size: 58 + Math.random() * 32,
          isComplex: false
        },
        testTube: {
          icon: "🧪",
          label: "Test Tube",
          color: "hsl(140, 100%, 70%)",
          size: 42 + Math.random() * 28,
          isComplex: true
        }
      };
      
      const element = medicalTypes[type];
      const duration = 80 + Math.random() * 40; // 80-120 seconds
      const delay = Math.random() * 20;
      const pathType = Math.floor(Math.random() * 3); // 0, 1, or 2
      const rotationSpeed = (Math.random() * 2 - 1) * 0.5; // -0.5 to 0.5 deg per second
      
      return {
        id: `${type}-${id}`,
        ...element,
        duration,
        delay,
        pathType,
        rotationSpeed,
        startX: Math.random() * 120 - 10, // Start slightly off-screen
        startY: Math.random() * 120 - 10,
        endX: Math.random() * 120 - 10,
        endY: Math.random() * 120 - 10,
        opacity: 0.15 + Math.random() * 0.2 // 0.15-0.35
      };
    };
    
    const elements = [];
    const types = Object.keys({
      stethoscope: true,
      syringe: true,
      pill: true,
      heart: true,
      dna: true,
      bacteria: true,
      clipboard: true,
      hospital: true,
      ambulance: true,
      testTube: true
    });
    
    // Create 40 medical elements
    for (let i = 0; i < 40; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      elements.push(createMedicalElement(type, i));
    }
    
    return elements;
  });

  /* ---------------- BACKGROUND PARTICLES ---------------- */
  const [particles] = useState(() => 
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      speed: Math.random() * 2 + 1,
      color: `hsl(${Math.random() * 60 + 200}, 80%, ${Math.random() * 30 + 60}%)`,
      delay: Math.random() * 10
    }))
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      
      {/* 🩺 COMPLEX MEDICAL ELEMENTS FLOW BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {medicalElements.map((element) => (
          <div
            key={element.id}
            className="absolute flex items-center justify-center medical-element"
            style={{
              left: `${element.startX}%`,
              top: `${element.startY}%`,
              width: `${element.size}px`,
              height: `${element.size}px`,
              opacity: element.opacity,
              // ✅ Use separate properties to avoid the shorthand warning
              animationName: `medical-flow-${element.pathType}`,
              animationDuration: `${element.duration}s`,
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
              animationDelay: `${element.delay}s`,
              fontSize: `${element.size * 0.6}px`,
              filter: `
                drop-shadow(0 0 ${element.size * 0.1}px ${element.color})
                drop-shadow(0 0 ${element.size * 0.2}px rgba(255, 255, 255, 0.3))
              `,
              transformOrigin: 'center',
              zIndex: element.isComplex ? 1 : 0
            }}
          >
            <div 
              className="relative"
              style={{
                animationName: 'medical-rotate',
                animationDuration: `${20 + Math.random() * 20}s`,
                animationTimingFunction: 'linear',
                animationIterationCount: 'infinite',
                animationDelay: `${element.delay}s`
              }}
            >
              {element.icon}
              {/* Subtle glow effect */}
              <div 
                className="absolute inset-0 rounded-full opacity-30"
                style={{
                  background: element.color,
                  filter: 'blur(10px)',
                  transform: 'scale(1.2)'
                }}
              />
              {/* Hover label */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs text-white/70 opacity-0 hover:opacity-100 transition-opacity duration-300 whitespace-nowrap bg-black/40 px-2 py-1 rounded backdrop-blur-sm">
                {element.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 💊 FLOATING MEDICAL SYMBOLS - Extra Layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => {
          const symbols = ["➕", "⚕️", "⚕️", "💉", "🩺", "💊", "❤️", "🩸", "🌡️", "🦠"];
          const symbol = symbols[Math.floor(Math.random() * symbols.length)];
          const size = 20 + Math.random() * 30;
          const opacity = 0.1 + Math.random() * 0.15;
          
          return (
            <div
              key={`symbol-${i}`}
              className="absolute flex items-center justify-center text-white/20"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${size}px`,
                opacity: opacity,
                animation: `symbol-float ${30 + Math.random() * 30}s ease-in-out infinite ${Math.random() * 10}s`,
                filter: 'blur(1px)'
              }}
            >
              {symbol}
            </div>
          );
        })}
      </div>

      {/* 🌟 ANIMATED STARS BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 80 }).map((_, i) => (
          <div
            key={`star-${i}`}
            className="absolute rounded-full bg-white/40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              animation: `twinkle ${Math.random() * 3 + 2}s infinite ${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* ✨ FLUID GRADIENT BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-[800px] h-[800px] -top-64 -left-64 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-full animate-rotate-slow blur-3xl"></div>
        <div className="absolute w-[600px] h-[600px] -bottom-64 -right-64 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 rounded-full animate-rotate-reverse blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-pink-500/5 via-purple-500/5 to-blue-500/5 rounded-full animate-pulse-slow blur-2xl"></div>
      </div>

      {/* 🌊 WAVY LAYER */}
      <div className="absolute inset-0 opacity-30">
        <div className="wave-container">
          <div className="wave wave1" style={{ background: 'linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.05), transparent)' }}></div>
          <div className="wave wave2" style={{ background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.05), transparent)' }}></div>
          <div className="wave wave3" style={{ background: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.05), transparent)' }}></div>
        </div>
      </div>

      {/* 🩸 MEDICAL PATTERNS - Crosses and Plus Signs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        {Array.from({ length: 15 }).map((_, i) => {
          const isCross = Math.random() > 0.5;
          const size = 30 + Math.random() * 70;
          const rotation = Math.random() * 360;
          const color = `hsl(${Math.random() * 60 + 200}, 70%, 60%)`;
          
          return (
            <div
              key={`pattern-${i}`}
              className="absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${size}px`,
                height: `${size}px`,
                transform: `rotate(${rotation}deg)`,
                animation: `pattern-drift ${50 + Math.random() * 50}s linear infinite ${Math.random() * 10}s`,
                background: isCross ? 
                  `linear-gradient(0deg, transparent 45%, ${color} 45%, ${color} 55%, transparent 55%),
                   linear-gradient(90deg, transparent 45%, ${color} 45%, ${color} 55%, transparent 55%)` :
                  `linear-gradient(0deg, transparent 40%, ${color} 40%, ${color} 60%, transparent 60%),
                   linear-gradient(90deg, transparent 40%, ${color} 40%, ${color} 60%, transparent 60%)`
              }}
            />
          );
        })}
      </div>

      {/* ✨ FLOATING PARTICLES */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full animate-float-particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: p.color,
              boxShadow: `0 0 ${p.size * 2}px ${p.size}px ${p.color}20`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${10 + p.speed}s`
            }}
          />
        ))}
      </div>

      {/* ✨ MOUSE FOLLOW EFFECT */}
      <div 
        className="fixed w-96 h-96 rounded-full pointer-events-none z-0 transition-all duration-100 ease-out mix-blend-screen opacity-30"
        style={{
          transform: `translate(${mousePosition.x - 192}px, ${mousePosition.y - 192}px)`,
          background: `radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, rgba(168, 85, 247, 0.08) 30%, transparent 70%)`,
        }}
      />

      {/* ---------------- HERO SECTION ---------------- */}
      <div className="relative z-20 px-6 py-24 md:px-16 md:py-32">
        
        {/* ANIMATED GRADIENT TEXT */}
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
            
            {/* LEFT CONTENT */}
            <div className="lg:w-1/2 space-y-8">
              {/* MAIN HEADLINE WITH GLOW */}
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 blur-xl opacity-20 animate-pulse"></div>
                <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 relative">
                  <span className="block text-white animate-gradient-text">
                    Modern Healthcare
                  </span>
                  <span className="block text-white mt-4">
                    Made <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 animate-shimmer">
                      Intelligent
                    </span>
                  </span>
                </h1>
                
                {/* ANIMATED UNDERLINE */}
                <div className="h-1 w-48 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 rounded-full mb-8 animate-slide-glow"></div>
                
                <p className="text-xl text-gray-300 mb-10 leading-relaxed">
                  Your complete solution for <span className="font-semibold text-cyan-300">vaccine management</span>, 
                  appointment scheduling, and medical inventory tracking — 
                  all secured with enterprise-grade encryption.
                </p>
              </div>

              {/* GLOWING BUTTONS */}
              <div className="flex flex-wrap gap-6">
                <button
                  onClick={() => navigate(token ? "/dashboard" : "/register")}
                  className="group relative px-8 py-4 text-white rounded-2xl font-semibold text-lg overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 animate-gradient-flow"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative z-10 flex items-center gap-3">
                    Get Started Free 
                    <span className="group-hover:translate-x-2 transition-transform">→</span>
                  </span>
                </button>

                <button
                  onClick={() => navigate("/vaccines")}
                  className="group relative px-8 py-4 bg-white/10 backdrop-blur-lg border border-white/20 text-white rounded-2xl font-semibold text-lg hover:bg-white/20 transition-all duration-300"
                >
                  <span className="flex items-center gap-3">
                    Explore Vaccines
                    <span className="group-hover:rotate-180 transition-transform duration-500">🔍</span>
                  </span>
                </button>
              </div>

              {/* TRUST BADGES WITH GLOW */}
              <div className="flex items-center gap-8 mt-12 pt-8 border-t border-white/20">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-400 rounded-xl blur animate-pulse"></div>
                    <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                      <span className="text-2xl">🛡️</span>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-white">HIPAA Compliant</div>
                    <div className="text-sm text-gray-400">Secure & Private</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-orange-400 rounded-xl blur animate-pulse"></div>
                    <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center">
                      <span className="text-2xl">⚡</span>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-white">Real-time Sync</div>
                    <div className="text-sm text-gray-400">Instant Updates</div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT - 3D CARD */}
            <div className="lg:w-1/2 flex justify-center">
              <div className="relative group perspective-1000">
                {/* CARD GLOW */}
                <div className="absolute -inset-8 bg-gradient-to-r from-cyan-500/30 via-blue-500/30 to-purple-500/30 rounded-3xl blur-3xl group-hover:blur-4xl transition-all duration-1000"></div>
                
                {/* MAIN CARD */}
                <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-10 w-full max-w-md border border-white/20 transform group-hover:scale-[1.02] transition-all duration-500 group-hover:rotate-y-5">
                  
                  {/* FLOATING ICON */}
                  <div className="relative mb-8">
                    <div className="absolute inset-0 bg-cyan-400/30 rounded-full animate-ping"></div>
                    <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-cyan-400 via-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-2xl animate-float">
                      <span className="text-4xl">🏥</span>
                    </div>
                  </div>

                  <h3 className="text-3xl font-bold text-center mb-4 text-white">
                    Everything You Need
                  </h3>
                  <p className="text-gray-300 text-center mb-8">
                    From appointment scheduling to inventory management — all in one platform.
                  </p>

                  {/* FEATURE LIST */}
                  <div className="space-y-4">
                    {[
                      { icon: "📅", text: "Smart Appointment Booking", color: "cyan" },
                      { icon: "💉", text: "Vaccine Availability Tracker", color: "blue" },
                      { icon: "📊", text: "Real-time Analytics Dashboard", color: "purple" },
                      { icon: "🔔", text: "Automated Reminders", color: "pink" }
                    ].map((item, idx) => (
                      <div 
                        key={idx}
                        className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300 group/item"
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                        <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br from-${item.color}-400/20 to-${item.color}-500/20 flex items-center justify-center group-hover/item:scale-110 transition-transform`}>
                          <div className="absolute inset-0 bg-gradient-to-br from-${item.color}-400/20 to-${item.color}-500/20 rounded-xl blur-sm"></div>
                          <span className="text-2xl relative z-10">{item.icon}</span>
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-white">{item.text}</div>
                        </div>
                        <span className="text-gray-400 group-hover/item:text-cyan-400 transition-colors">→</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- LIVE STATS DASHBOARD ---------------- */}
      <div className="relative z-20 py-20 px-6 md:px-16 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          
          {/* SECTION HEADER */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse"></div>
              <span className="text-sm font-semibold text-cyan-400 uppercase tracking-wider">Live Platform</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Real-time <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Statistics</span>
            </h2>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Our platform in numbers — helping healthcare providers serve better.
            </p>
          </div>

          {/* GLOWING STATS GRID */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { 
                label: "Vaccines Available", 
                value: displayedStats.vaccines, 
                icon: "💉",
                color: "from-cyan-500 to-blue-500",
                description: "Different vaccines"
              },
              { 
                label: "Appointments Booked", 
                value: displayedStats.appointments, 
                icon: "📅",
                color: "from-blue-500 to-purple-500",
                description: "This month"
              },
              { 
                label: "Reminders Sent", 
                value: displayedStats.reminders, 
                icon: "🔔",
                color: "from-green-500 to-emerald-500",
                description: "Automated alerts"
              },
              { 
                label: "Stock Items", 
                value: displayedStats.stock, 
                icon: "📦",
                color: "from-orange-500 to-amber-500",
                description: "Managed inventory"
              }
            ].map((stat, index) => (
              <div
                key={index}
                className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 hover:border-cyan-400/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* GLOW EFFECT */}
                <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-20 transition-opacity duration-500 rounded-2xl" 
                     style={{ background: `linear-gradient(135deg, ${stat.color.split(' ')[1]}, ${stat.color.split(' ')[3]})` }} />
                
                {/* PULSING ICON */}
                <div className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <div className="absolute inset-0 bg-gradient-to-br ${stat.color} rounded-2xl blur-md"></div>
                  <span className="text-3xl relative z-10">{stat.icon}</span>
                </div>

                {/* ANIMATED COUNTER */}
                <div className="mb-2">
                  <div className="text-5xl font-bold text-white">
                    {stat.value}
                    <span className="text-3xl text-cyan-400 ml-1">+</span>
                  </div>
                  <div className="h-1 w-12 bg-gradient-to-r from-white/30 to-transparent rounded-full my-3 animate-expand"></div>
                </div>

                <h3 className="text-xl font-semibold text-white mb-2">{stat.label}</h3>
                <p className="text-gray-300">{stat.description}</p>

                {/* GLOWING BAR */}
                <div className="mt-6 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-expand-width"
                    style={{ 
                      width: `${(stat.value / 150) * 100}%`,
                      animationDelay: `${index * 200}ms`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------- FEATURES GRID ---------------- */}
      <div className="relative z-20 py-24 px-6 md:px-16 bg-gradient-to-b from-transparent to-white/5">
        <div className="max-w-7xl mx-auto">
          
          {/* SECTION HEADER */}
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Powerful <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 animate-gradient-text">Features</span>
            </h2>
            <p className="text-gray-300 text-lg max-w-3xl mx-auto">
              Everything you need to manage healthcare operations efficiently and securely.
            </p>
          </div>

          {/* GLASS CARDS GRID */}
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Live Vaccine Tracking",
                description: "Real-time availability, expiration tracking, and automated restocking alerts.",
                icon: "💉",
                color: "cyan",
                onClick: () => navigate("/vaccines")
              },
              {
                title: "Smart Appointment System",
                description: "Intelligent scheduling, conflict detection, and automated patient reminders.",
                icon: "📅",
                color: "blue",
                onClick: () => token ? navigate("/book") : navigate("/login")
              },
              {
                title: "Inventory Management",
                description: "Comprehensive stock tracking, low-stock alerts, and consumption analytics.",
                icon: "📊",
                color: "purple",
                onClick: () => token ? (user.role === "admin" ? navigate("/manage-stock") : navigate("/ointments")) : navigate("/login")
              },
              {
                title: "Patient Dashboard",
                description: "Personal health records, appointment history, and vaccination certificates.",
                icon: "👤",
                color: "pink",
                onClick: () => token ? navigate("/patient-dashboard") : navigate("/login")
              },
              {
                title: "Analytics & Reports",
                description: "Detailed insights, trend analysis, and exportable reports in multiple formats.",
                icon: "📈",
                color: "orange",
                onClick: () => token && user.role === "admin" ? navigate("/dashboard") : navigate("/login")
              },
              {
                title: "Secure & Compliant",
                description: "HIPAA compliant, end-to-end encryption, and role-based access control.",
                icon: "🔒",
                color: "indigo",
                onClick: () => {}
              }
            ].map((feature, index) => (
              <div
                key={index}
                onClick={feature.onClick}
                className={`group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 cursor-pointer transition-all duration-500 hover:-translate-y-3 hover:border-${feature.color}-400/30 ${
                  feature.onClick ? "hover:shadow-2xl hover:shadow-cyan-500/20" : ""
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* GLOW ON HOVER */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-500"
                     style={{ background: `linear-gradient(135deg, var(--color-${feature.color}-400), var(--color-${feature.color}-600))` }} />

                {/* ICON CONTAINER */}
                <div className={`relative mb-8 inline-flex items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-${feature.color}-400/20 to-${feature.color}-500/20 group-hover:scale-110 transition-transform duration-300`}>
                  <span className="text-3xl">{feature.icon}</span>
                  {/* GLOW RING */}
                  <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-white/30 transition-all duration-300"></div>
                </div>

                {/* CONTENT */}
                <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-300 mb-6">{feature.description}</p>

                {/* LEARN MORE */}
                <div className="flex items-center text-cyan-400 font-semibold group-hover:text-cyan-300 transition-colors">
                  <span>{feature.onClick ? "Explore Feature" : "Coming Soon"}</span>
                  <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
                </div>

                {/* GLOWING DOTS */}
                <div className="absolute top-4 right-4">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((dot) => (
                      <div 
                        key={dot}
                        className="w-2 h-2 rounded-full bg-cyan-400/50 animate-pulse"
                        style={{ animationDelay: `${dot * 0.2}s` }}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------- CTA SECTION ---------------- */}
      <div className="relative z-20 py-24 px-6 md:px-16">
        <div className="max-w-6xl mx-auto text-center">
          
          {/* GLOWING BACKGROUND */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 rounded-3xl blur-3xl"></div>
          
          <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-12 md:p-16 border border-white/20">
            
            {/* FLOATING SPARKLES */}
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="flex gap-2">
                {["✨", "⭐", "🌟"].map((star, i) => (
                  <span 
                    key={i}
                    className="text-3xl animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  >
                    {star}
                  </span>
                ))}
              </div>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Transform Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">Healthcare Management</span>?
            </h2>
            
            <p className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
              Join hundreds of healthcare providers who trust our platform for their daily operations.
            </p>

            <div className="flex flex-wrap gap-6 justify-center">
              <button
                onClick={() => navigate("/register")}
                className="group relative px-10 py-5 text-white rounded-2xl font-bold text-lg overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 animate-gradient-flow"></div>
                <span className="relative z-10 flex items-center gap-3">
                  Start Free Trial 
                  <span className="text-2xl group-hover:rotate-180 transition-transform duration-500">🚀</span>
                </span>
              </button>

              <button
                onClick={() => navigate("/contact")}
                className="group px-10 py-5 bg-white/10 backdrop-blur-lg border border-white/20 text-white rounded-2xl font-bold text-lg hover:bg-white/20 transition-all duration-300"
              >
                <span className="flex items-center gap-3">
                  Schedule a Demo 
                  <span className="group-hover:scale-125 transition-transform">📞</span>
                </span>
              </button>
            </div>

            {/* GLOWING STATS */}
            <div className="mt-12 pt-8 border-t border-white/20">
              <div className="flex flex-wrap items-center justify-center gap-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">4.9/5</div>
                  <div className="text-gray-300">User Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">99.9%</div>
                  <div className="text-gray-300">Uptime</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">24/7</div>
                  <div className="text-gray-300">Support</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="relative z-20 py-12 px-6 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-lg border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur"></div>
                  <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                    <span className="text-xl text-white">🏥</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-white">VaxOintment</div>
              </div>
              <p className="text-gray-400 max-w-md">
                Modern healthcare management platform designed for efficiency and security.
              </p>
            </div>

            <div className="flex gap-8">
              {["🏠", "💼", "📞", "📧"].map((icon, i) => (
                <button
                  key={i}
                  className="relative w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-xl hover:scale-110 hover:bg-white/20 transition-all duration-300 group"
                >
                  <span>{icon}</span>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-cyan-400/50 transition-all duration-300"></div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 text-center">
            <div className="text-gray-400">
              © {new Date().getFullYear()} VaxOintment System. All rights reserved.
              <span className="mx-4">•</span>
              Built with ❤️ for better healthcare
            </div>
            <div className="mt-4 text-sm text-gray-500">
              HIPAA Compliant • GDPR Ready • ISO 27001 Certified
            </div>
          </div>
        </div>
      </footer>

      {/* CSS ANIMATIONS */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.8; }
        }
        
        @keyframes rotate-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes rotate-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.05); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes medical-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes medical-flow-0 {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.2;
          }
          25% {
            transform: translate(100px, 50px) rotate(90deg);
            opacity: 0.4;
          }
          50% {
            transform: translate(50px, 100px) rotate(180deg);
            opacity: 0.2;
          }
          75% {
            transform: translate(-50px, 50px) rotate(270deg);
            opacity: 0.4;
          }
          100% {
            transform: translate(0, 0) rotate(360deg);
            opacity: 0.2;
          }
        }
        
        @keyframes medical-flow-1 {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.3;
          }
          33% {
            transform: translate(150px, -30px) rotate(120deg);
            opacity: 0.2;
          }
          66% {
            transform: translate(-80px, 120px) rotate(240deg);
            opacity: 0.4;
          }
          100% {
            transform: translate(0, 0) rotate(360deg);
            opacity: 0.3;
          }
        }
        
        @keyframes medical-flow-2 {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.25;
          }
          20% {
            transform: translate(120px, 80px) rotate(72deg);
            opacity: 0.35;
          }
          40% {
            transform: translate(-60px, 150px) rotate(144deg);
            opacity: 0.25;
          }
          60% {
            transform: translate(-120px, -30px) rotate(216deg);
            opacity: 0.35;
          }
          80% {
            transform: translate(80px, -100px) rotate(288deg);
            opacity: 0.25;
          }
          100% {
            transform: translate(0, 0) rotate(360deg);
            opacity: 0.25;
          }
        }
        
        @keyframes symbol-float {
          0%, 100% {
            transform: translateY(0) translateX(0) rotate(0deg);
            opacity: 0.1;
          }
          33% {
            transform: translateY(-40px) translateX(30px) rotate(120deg);
            opacity: 0.2;
          }
          66% {
            transform: translateY(20px) translateX(-20px) rotate(240deg);
            opacity: 0.15;
          }
        }
        
        @keyframes pattern-drift {
          0% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(200px, 100px) rotate(90deg);
          }
          50% {
            transform: translate(100px, 200px) rotate(180deg);
          }
          75% {
            transform: translate(-100px, 50px) rotate(270deg);
          }
          100% {
            transform: translate(0, 0) rotate(360deg);
          }
        }
        
        @keyframes float-particle {
          0% { transform: translate(0, 0) scale(1); opacity: 0.8; }
          25% { transform: translate(100px, -50px) scale(1.2); opacity: 1; }
          50% { transform: translate(50px, 100px) scale(1); opacity: 0.8; }
          75% { transform: translate(-50px, 50px) scale(0.8); opacity: 0.6; }
          100% { transform: translate(0, 0) scale(1); opacity: 0.8; }
        }
        
        @keyframes gradient-flow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes gradient-text {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        
        @keyframes slide-glow {
          0% { 
            transform: translateX(-100%);
            box-shadow: 0 0 20px cyan, 0 0 40px blue;
          }
          100% { 
            transform: translateX(0);
            box-shadow: 0 0 10px cyan, 0 0 20px blue;
          }
        }
        
        @keyframes expand-width {
          from { width: 0%; }
          to { width: var(--target-width); }
        }
        
        @keyframes expand {
          from { width: 0%; }
          to { width: 48px; }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        .animate-gradient-text {
          background: linear-gradient(90deg, #ffffff, #22d3ee, #60a5fa, #a855f7);
          background-size: 300% 300%;
          -webkit-background-clip: text;
          background-clip: text;
          animation: gradient-text 3s ease infinite;
        }
        
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          background-size: 1000px 100%;
          -webkit-background-clip: text;
          background-clip: text;
          animation: shimmer 2s infinite linear;
        }
        
        .animate-gradient-flow {
          background-size: 200% 200%;
          animation: gradient-flow 3s ease infinite;
        }
        
        .animate-rotate-slow {
          animation: rotate-slow 60s linear infinite;
        }
        
        .animate-rotate-reverse {
          animation: rotate-reverse 45s linear infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-float-particle {
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
        
        .animate-slide-glow {
          animation: slide-glow 1.5s ease-out;
        }
        
        .animate-expand-width {
          animation: expand-width 1.5s ease-out forwards;
        }
        
        .animate-expand {
          animation: expand 1s ease-out forwards;
        }
        
        .wave-container {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        
        .wave {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 200%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.1), transparent);
          animation: wave-animation 20s linear infinite;
        }
        
        .wave1 {
          animation-delay: 0s;
          opacity: 0.3;
        }
        
        .wave2 {
          animation-delay: -5s;
          opacity: 0.2;
        }
        
        .wave3 {
          animation-delay: -10s;
          opacity: 0.15;
        }
        
        @keyframes wave-animation {
          0% { transform: translateX(0) translateZ(0); }
          100% { transform: translateX(-50%) translateZ(0); }
        }
        
        .perspective-1000 {
          perspective: 1000px;
        }
        
        .group:hover .group-hover\\:rotate-y-5 {
          transform: rotateY(5deg);
        }
        
        .medical-element {
          will-change: transform, opacity;
          transition: opacity 0.3s ease;
        }
        
        .medical-element:hover {
          opacity: 0.6 !important;
        }
      `}</style>
    </div>
  );
}