import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  className?: string;
  variant?: 'blue' | 'white' | 'dark' | 'clinical';
  stacked?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  variant = 'blue',
  stacked = false
}) => {
  const dimensions = {
    sm: { icon: 28, text: 'text-sm tracking-widest', sub: 'text-[9px]' },
    md: { icon: 38, text: 'text-lg tracking-[0.2em]', sub: 'text-[10px]' },
    lg: { icon: 48, text: 'text-2xl tracking-[0.25em]', sub: 'text-xs' },
    xl: { icon: 64, text: 'text-3xl tracking-[0.25em]', sub: 'text-sm' },
    '2xl': { icon: 96, text: 'text-4xl tracking-[0.3em]', sub: 'text-base' }
  }[size];

  const textColor = {
    blue: 'text-[#0F172A]',
    white: 'text-white',
    dark: 'text-[#0F172A]',
    clinical: 'text-[#1E293B]'
  }[variant];

  const dotColor = variant === 'white' ? 'text-cyan-300' : 'text-[#2563EB]';
  const containerBg = variant === 'white' 
    ? 'bg-slate-900/80 border-slate-700/60 shadow-lg shadow-black/20' 
    : 'bg-[#0B1329] border-[#1E293B] shadow-md shadow-blue-950/20';

  return (
    <div className={`inline-flex ${stacked ? 'flex-col items-center text-center space-y-2' : 'items-center space-x-3'} ${className}`}>
      {/* Authentic ossify.ai Bone + Vertebral Column O-Loop Emblem */}
      <div
        className={`relative shrink-0 rounded-2xl p-1.5 flex items-center justify-center overflow-hidden border ${containerBg}`}
        style={{ width: dimensions.icon, height: dimensions.icon }}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full drop-shadow-md"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Bone Natural Ivory Gradient */}
            <linearGradient id="ossifyBoneIvory" x1="20" y1="20" x2="60" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5F2EB" />
              <stop offset="40%" stopColor="#E2DDD2" />
              <stop offset="80%" stopColor="#C4BCA8" />
              <stop offset="100%" stopColor="#9E947D" />
            </linearGradient>

            {/* Vertebrae Bone Ivory Gradient */}
            <linearGradient id="ossifyVertebraeIvory" x1="60" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDFBF7" />
              <stop offset="35%" stopColor="#E8E2D4" />
              <stop offset="75%" stopColor="#C5BCAB" />
              <stop offset="100%" stopColor="#8C826F" />
            </linearGradient>

            {/* Circuit Cyan Glow */}
            <linearGradient id="circuitCyanGrad" x1="0" y1="60" x2="120" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.9" />
            </linearGradient>

            {/* Ambient Inner Dark Radial */}
            <radialGradient id="emblemGlow" cx="60" cy="60" r="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0B1329" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* Background Ambient Radial */}
          <circle cx="60" cy="60" r="54" fill="url(#emblemGlow)" />

          {/* Thin Outer Orbital Circles */}
          <circle cx="60" cy="60" r="52" stroke="#38BDF8" strokeWidth="0.8" strokeDasharray="3 4" opacity="0.4" />
          <circle cx="60" cy="60" r="46" stroke="#2563EB" strokeWidth="1" opacity="0.35" />

          {/* Glowing Orbital Nodes at 12 and 6 o'clock */}
          <circle cx="60" cy="8" r="3.2" fill="#38BDF8" />
          <circle cx="60" cy="8" r="5" fill="#38BDF8" opacity="0.3" />
          <circle cx="60" cy="112" r="3.2" fill="#38BDF8" />
          <circle cx="60" cy="112" r="5" fill="#38BDF8" opacity="0.3" />

          {/* Left Circuit Micro-traces */}
          <path d="M8 60 H 26 M14 50 H 28 M14 70 H 28 M4 44 H 16 M4 76 H 16" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
          <circle cx="8" cy="60" r="2" fill="#38BDF8" />
          <circle cx="14" cy="50" r="1.8" fill="#38BDF8" />
          <circle cx="14" cy="70" r="1.8" fill="#38BDF8" />
          <circle cx="4" cy="44" r="1.5" fill="#38BDF8" />
          <circle cx="4" cy="76" r="1.5" fill="#38BDF8" />

          {/* Right Circuit Micro-traces */}
          <path d="M112 60 H 94 M106 50 H 92 M106 70 H 92 M116 44 H 104 M116 76 H 104" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
          <circle cx="112" cy="60" r="2" fill="#38BDF8" />
          <circle cx="106" cy="50" r="1.8" fill="#38BDF8" />
          <circle cx="106" cy="70" r="1.8" fill="#38BDF8" />
          <circle cx="116" cy="44" r="1.5" fill="#38BDF8" />
          <circle cx="116" cy="76" r="1.5" fill="#38BDF8" />

          {/* LEFT HALF: Anatomical Long Bone (Femur) */}
          {/* Main Bone Shaft & Epiphyses Loop */}
          <path
            d="M 60 20
               C 44 20 32 30 31 46
               C 30 54 35 58 35 60
               C 35 62 30 66 31 74
               C 32 90 44 100 60 100
               C 51 92 46 80 46 60
               C 46 40 51 28 60 20 Z"
            fill="url(#ossifyBoneIvory)"
            stroke="#5C5343"
            strokeWidth="0.8"
          />

          {/* Upper Epiphysis Bulb (Femoral Head & Trochanter Sculpting) */}
          <path
            d="M 52 22 C 48 16 54 12 59 16 C 61 13 67 15 65 21"
            fill="#F7F5EE"
            stroke="#6E6451"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <ellipse cx="55" cy="18" rx="4" ry="3" fill="#E8E2D4" />

          {/* Lower Epiphysis Bulb (Femoral Condyles Sculpting) */}
          <path
            d="M 52 98 C 48 104 54 108 59 104 C 61 107 67 105 65 99"
            fill="#F7F5EE"
            stroke="#6E6451"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <ellipse cx="55" cy="102" rx="4" ry="3" fill="#E8E2D4" />

          {/* Bone Shading & Cortical Highlights */}
          <path
            d="M 37 46 C 36 54 39 58 39 60 C 39 62 36 66 37 74"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* RIGHT HALF: Segmented Articulated Vertebral Column */}
          {/* Vertebra 1 (Cervical/Upper) */}
          <path d="M 60 20 C 68 20 77 24 81 29 L 74 34 C 70 30 65 26 60 25 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />
          <circle cx="83" cy="29" r="1.8" fill="#38BDF8" />
          
          {/* Vertebra 2 */}
          <path d="M 66 28 C 75 32 83 37 86 43 L 78 47 C 75 42 69 37 63 34 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />
          <circle cx="88" cy="43" r="1.8" fill="#38BDF8" />

          {/* Vertebra 3 (Thoracic / Mid Upper) */}
          <path d="M 71 39 C 80 44 87 50 88 56 L 79 58 C 78 53 73 47 67 44 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />
          <circle cx="90" cy="56" r="2.2" fill="#38BDF8" />

          {/* Vertebra 4 (Apex / Mid Column) */}
          <path d="M 72 57 C 82 59 88 61 88 64 L 79 66 C 79 63 74 61 68 60 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />
          <circle cx="90" cy="64" r="2.2" fill="#38BDF8" />

          {/* Vertebra 5 (Thoraco-Lumbar) */}
          <path d="M 71 65 C 80 70 87 76 88 82 L 79 80 C 78 75 73 69 67 67 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />
          <circle cx="88" cy="82" r="1.8" fill="#38BDF8" />

          {/* Vertebra 6 (Lumbar Lower) */}
          <path d="M 66 78 C 75 83 83 88 86 92 L 78 89 C 75 85 69 80 63 77 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />
          <circle cx="83" cy="92" r="1.8" fill="#38BDF8" />

          {/* Vertebra 7 (Sacral Base) */}
          <path d="M 60 96 C 68 96 77 92 81 87 L 74 84 C 70 87 65 91 60 92 Z" fill="url(#ossifyVertebraeIvory)" stroke="#5C5343" strokeWidth="0.7" />

          {/* Intervertebral Discs Highlights */}
          <line x1="68" y1="28" x2="74" y2="34" stroke="#60A5FA" strokeWidth="1" opacity="0.8" />
          <line x1="72" y1="40" x2="79" y2="47" stroke="#60A5FA" strokeWidth="1" opacity="0.8" />
          <line x1="74" y1="56" x2="81" y2="60" stroke="#60A5FA" strokeWidth="1" opacity="0.8" />
          <line x1="74" y1="67" x2="81" y2="72" stroke="#60A5FA" strokeWidth="1" opacity="0.8" />
          <line x1="69" y1="79" x2="76" y2="84" stroke="#60A5FA" strokeWidth="1" opacity="0.8" />
        </svg>
      </div>

      {/* Brand Text: o s s i f y . a i */}
      {showText && (
        <div className="flex flex-col">
          <div className={`font-black font-sans lowercase ${dimensions.text} ${textColor} tracking-[0.18em]`}>
            ossify<span className={dotColor}>.ai</span>
          </div>
          {stacked && (
            <span className={`text-slate-400 font-medium tracking-normal ${dimensions.sub}`}>
              Advanced Radiological Densitometry
            </span>
          )}
        </div>
      )}
    </div>
  );
};
