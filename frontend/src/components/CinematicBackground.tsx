'use client';
import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
}

interface Petal {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  rotation: number;
}

export default function CinematicBackground() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [petals, setPetals] = useState<Petal[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Generate sparkle particles
    const generatedParticles = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
      duration: Math.random() * 6 + 4,
      opacity: Math.random() * 0.5 + 0.2,
    }));
    setParticles(generatedParticles);

    // Generate falling flower petals
    const generatedPetals = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 14 + 10,
      delay: Math.random() * 8,
      duration: Math.random() * 12 + 10,
      rotation: Math.random() * 360,
    }));
    setPetals(generatedPetals);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Dynamic Grid Overlay */}
      <div className="absolute inset-0 grid-overlay opacity-30"></div>

      {/* Aurora glow blobs */}
      <div className="aurora-glow aurora-rose"></div>
      <div className="aurora-glow aurora-gold"></div>

      {/* Sparkle sparkles */}
      {particles.map((p) => (
        <span
          key={`sparkle-${p.id}`}
          className="absolute rounded-full bg-gradient-to-r from-amber-200 to-rose-200 shadow-[0_0_8px_rgba(255,251,235,0.8)] animate-pulse"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: p.opacity,
          }}
        />
      ))}

      {/* Falling flower petals */}
      {petals.map((p) => (
        <svg
          key={`petal-${p.id}`}
          className="absolute text-[#F8E8EE]/40 dark:text-[#B76E79]/20"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            top: `-5%`,
            animation: `fall ${p.duration}s linear infinite`,
            animationDelay: `${p.delay}s`,
            transform: `rotate(${p.rotation}deg)`,
          }}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          {/* Path of organic petal */}
          <path d="M12,2 C12,2 6,8 6,13 C6,17.5 9.5,21 14,21 C18.5,21 21,17.5 21,13 C21,8 12,2 12,2 Z" />
        </svg>
      ))}

      {/* Embedded CSS for falling animation */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fall {
          0% {
            top: -10%;
            transform: translateX(0px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 0.8;
          }
          90% {
            opacity: 0.8;
          }
          100% {
            top: 110%;
            transform: translateX(100px) rotate(360deg);
            opacity: 0;
          }
        }
      ` }} />
    </div>
  );
}
