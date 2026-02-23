/**
 * Gradient Animation Presets
 * Pre-defined gradient animations with keyframes for the website builder
 */

import { KeyframeDefinition } from '@/types/builder';

export interface GradientPreset {
  name: string;
  gradient: string;
  backgroundSize: string;
  animation: string;
  keyframes: KeyframeDefinition;
}

export const GRADIENT_PRESETS: Record<string, GradientPreset> = {
  aurora: {
    name: 'Aurora Borealis',
    gradient: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
    backgroundSize: '400% 400%',
    animation: 'gradient-aurora 15s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  oceanWave: {
    name: 'Ocean Wave',
    gradient: 'linear-gradient(45deg, #1a2980, #26d0ce, #1a2980)',
    backgroundSize: '200% 200%',
    animation: 'gradient-ocean 8s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  sunset: {
    name: 'Sunset Glow',
    gradient: 'linear-gradient(135deg, #f093fb, #f5576c, #f093fb)',
    backgroundSize: '200% 200%',
    animation: 'gradient-sunset 10s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  forest: {
    name: 'Forest Mist',
    gradient: 'linear-gradient(60deg, #134e5e, #71b280, #134e5e)',
    backgroundSize: '200% 200%',
    animation: 'gradient-forest 12s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  purpleHaze: {
    name: 'Purple Haze',
    gradient: 'linear-gradient(-45deg, #667eea, #764ba2, #6B8DD6, #8E37D7)',
    backgroundSize: '400% 400%',
    animation: 'gradient-purple 12s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  fire: {
    name: 'Fire',
    gradient: 'linear-gradient(45deg, #f12711, #f5af19, #f12711)',
    backgroundSize: '200% 200%',
    animation: 'gradient-fire 6s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  midnight: {
    name: 'Midnight',
    gradient: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    backgroundSize: '200% 200%',
    animation: 'gradient-midnight 15s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
  rainbow: {
    name: 'Rainbow',
    gradient: 'linear-gradient(90deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8b00ff, #ff0000)',
    backgroundSize: '400% 100%',
    animation: 'gradient-rainbow 8s linear infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '100%': { backgroundPosition: '100% 50%' },
    },
  },
  calm: {
    name: 'Calm',
    gradient: 'linear-gradient(180deg, #a8edea, #fed6e3, #a8edea)',
    backgroundSize: '100% 200%',
    animation: 'gradient-calm 10s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '50% 0%' },
      '50%': { backgroundPosition: '50% 100%' },
      '100%': { backgroundPosition: '50% 0%' },
    },
  },
  neon: {
    name: 'Neon',
    gradient: 'linear-gradient(-45deg, #00ff87, #60efff, #ff00ea, #00ff87)',
    backgroundSize: '400% 400%',
    animation: 'gradient-neon 5s ease infinite',
    keyframes: {
      '0%': { backgroundPosition: '0% 50%' },
      '50%': { backgroundPosition: '100% 50%' },
      '100%': { backgroundPosition: '0% 50%' },
    },
  },
};

/**
 * Get all preset keys for display in UI
 */
export function getPresetKeys(): string[] {
  return Object.keys(GRADIENT_PRESETS);
}

/**
 * Get a preset by key
 */
export function getPreset(key: string): GradientPreset | undefined {
  return GRADIENT_PRESETS[key];
}

/**
 * Generate keyframes CSS from a keyframes definition
 */
export function keyframesToCSS(name: string, keyframes: KeyframeDefinition): string {
  const steps = Object.entries(keyframes)
    .map(([percent, props]) => {
      const cssProps = Object.entries(props)
        .map(([key, value]) => {
          // Convert camelCase to kebab-case
          const kebabKey = key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
          return `${kebabKey}: ${value}`;
        })
        .join('; ');
      return `  ${percent} { ${cssProps}; }`;
    })
    .join('\n');
  
  return `@keyframes ${name} {\n${steps}\n}`;
}

/**
 * Get the keyframes name from an animation string
 * e.g., "gradient-aurora 15s ease infinite" -> "gradient-aurora"
 */
export function getKeyframeNameFromAnimation(animation: string): string | null {
  const match = animation.match(/^([\w-]+)/);
  return match ? match[1] : null;
}
