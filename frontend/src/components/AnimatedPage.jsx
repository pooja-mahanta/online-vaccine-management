import { useState } from "react";

export default function AnimatedPage({ children, title }) {
  const [particles] = useState(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 5 + 2,
      color: `hsl(${Math.random() * 60 + 200}, 80%, 70%)`,
      delay: Math.random() * 5
    }))
  );

  return (
    <div className="relative min-h-screen overflow-hidden
      bg-gradient-to-br from-[#020617] via-blue-900 to-purple-900">

      {/* GRADIENT ORBS */}
      <div className="absolute w-[700px] h-[700px] -top-64 -left-64 bg-blue-500/20 rounded-full blur-3xl" />
      <div className="absolute w-[600px] h-[600px] -bottom-64 -right-64 bg-purple-500/20 rounded-full blur-3xl" />

      {/* FLOATING PARTICLES */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full animate-float"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              "--delay": `${p.delay}s`
            }}
          />
        ))}
      </div>

      {/* CONTENT */}
      <div className="relative z-10 pt-32 pb-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto">

          {title && (
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-10">
              {title}
            </h1>
          )}

          <div className="bg-white/10 backdrop-blur-xl rounded-3xl
                          p-8 md:p-10 border border-white/20 shadow-2xl">
            {children}
          </div>

        </div>
      </div>
    </div>
  );
}
