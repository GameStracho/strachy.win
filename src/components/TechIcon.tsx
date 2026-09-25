import React from 'react';
import * as DeveloperIcons from 'developer-icons';

interface TechIconProps {
  name?: string;
  size?: number;
  className?: string;
}

// Build a normalized lookup table for all developer-icons (lowercase alphanumeric)
const normalizedIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {};
for (const [key, value] of Object.entries(DeveloperIcons)) {
  if (typeof value === 'function' && key !== 'DeveloperIcons') {
    normalizedIcons[key.toLowerCase().replace(/[^a-z0-9]/g, '')] = value as React.ComponentType<{ size?: number; className?: string }>;
  }
}

// Aliases mapping common tech names to developer-icons keys
const aliases: Record<string, string> = {
  'c#': 'csharp',
  'cs': 'csharp',
  'c++': 'cplusplus',
  'cpp': 'cplusplus',
  'tailwind': 'tailwindcss',
  'node': 'nodejs',
  'postgres': 'postgresql',
  'js': 'javascript',
  'ts': 'typescript',
  'github': 'githubdark',
  'next': 'nextjs',
  'vue': 'vuejs',
  'vite': 'vitejs',
  'bun': 'bunjs',
};

// Custom SVGs for technologies not present in developer-icons
const GodotIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 128 128"
    className={className}
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill="#478cbf"
      d="M13.086 53.422v30.723c.059 0 .113.003.168.007L32.09 85.97a2.027 2.027 0 011.828 1.875l.582 8.316 16.426 1.172 1.133-7.672a2.03 2.03 0 012.007-1.734h19.868a2.03 2.03 0 012.007 1.734l1.133 7.672 16.43-1.172.578-8.316a2.027 2.027 0 011.828-1.875l18.828-1.817c.055-.004.11-.007.168-.007V81.69h.008V53.42c2.652-3.335 5.16-7.019 7.086-10.116-2.941-5.008-6.543-9.48-10.395-13.625a101.543 101.543 0 00-10.316 6.004c-1.64-1.633-3.484-2.965-5.3-4.36-1.782-1.43-3.79-2.48-5.696-3.703.566-4.223.848-8.379.96-12.719-4.913-2.476-10.155-4.113-15.456-5.293-2.117 3.559-4.055 7.41-5.738 11.176-2-.332-4.047-.508-6.094-.508-2.047 0-4.094.176-6.094.508C50.21 11.73 48.273 7.88 46.156 4.32c-5.3 1.18-10.543 2.817-15.457 5.293.113 4.34.395 8.496.961 12.72-1.906 1.222-3.914 2.272-5.695 3.702-1.816 1.395-3.66 2.727-5.3 4.36a101.543 101.543 0 00-10.317-6.004C6.516 38.535 2.914 43.007-.027 48.016c1.926 3.097 4.434 6.781 7.086 10.117h.008v-.004a44.62 44.62 0 006.02-4.707z"
    />
    <path
      fill="#fff"
      d="M114.906 84.145s-.172-1.04-.27-1.028l-18.823 1.817a3.062 3.062 0 00-2.77 2.84l-.516 7.413-14.566 1.04-.988-6.72a3.089 3.089 0 00-3.04-2.62H54.067a3.089 3.089 0 00-3.039 2.62l-.988 6.72-14.566-1.04-.516-7.414a3.058 3.058 0 00-2.77-2.84l-18.835-1.816c-.094-.012-.168 1.028-.266 1.028l-.024 4.074 15.954 2.574.52 7.477a3.084 3.084 0 002.843 2.847l20.059 1.434c.078.004.152.008.226.008a3.087 3.087 0 003.031-2.621l1.02-6.915h14.57l1.02 6.915a3.088 3.088 0 003.254 2.613l20.062-1.434a3.084 3.084 0 002.844-2.847l.52-7.477 15.945-2.586zm0 0"
    />
    <circle cx="44" cy="62" r="10" fill="#fff" />
    <circle cx="44" cy="62" r="6" fill="#414042" />
    <circle cx="84" cy="62" r="10" fill="#fff" />
    <circle cx="84" cy="62" r="6" fill="#414042" />
  </svg>
);

const OpenGLIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill="#5586A4"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M3.607 13.88c1.32 1.197 3.862 2.008 6.781 2.008 2.375 0 4.503-.481 5.923-1.325-1.555 1.413-4.328 2.41-7.495 2.41C3.947 16.972 0 14.745 0 11.999c0-2.747 3.948-4.973 8.818-4.972 3.179.001 5.96 1.001 7.511 2.425-1.421-.85-3.558-1.34-5.941-1.34-2.828 0-5.303.761-6.655 1.897.01-.004.019-.008.028-.013.253-.119.548-.179.885-.179.336 0 .631.06.885.179.253.12.465.28.635.48.171.201.298.431.383.691.086.26.128.531.128.812 0 .282-.042.553-.128.813-.085.26-.212.49-.383.691-.17.2-.382.359-.635.477-.254.117-.549.176-.885.176-.337 0-.632-.059-.885-.176a2.2 2.2 0 0 1-.154-.08" />
  </svg>
);

const DotNetIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill="#512BD4"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M24 8.77h-2.468v7.565h-1.425V8.77h-2.462V7.53H24zm-6.852 7.565h-4.821V7.53h4.63v1.24h-3.205v2.494h2.953v1.234h-2.953v2.604h3.396zm-6.708 0H8.882L4.78 9.863a2.896 2.896 0 0 1-.258-.51h-.036c.032.189.048.592.048 1.21v5.772H3.157V7.53h1.659l3.965 6.07c.105.158.204.34.298.546h.024c-.036-.23-.054-.644-.054-1.244V7.53h1.391v8.805zM1.72 15.112c.504 0 .912.408.912.912s-.408.911-.912.911a.912.912 0 1 1 0-1.823z" />
  </svg>
);

const FallbackIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

export const TechIcon: React.FC<TechIconProps> = ({ name = '', size = 16, className = '' }) => {
  if (!name) return <FallbackIcon size={size} className={className} />;

  const raw = name.toLowerCase().trim();
  const normalized = raw.replace(/[^a-z0-9]/g, '');

  if (raw === 'godot' || raw === 'godot engine' || normalized === 'godot') {
    return <GodotIcon size={size} className={className} />;
  }

  if (raw === 'opengl' || normalized === 'opengl') {
    return <OpenGLIcon size={size} className={className} />;
  }

  if (raw === '.net' || raw === 'dotnet' || normalized === 'dotnet' || normalized === 'net') {
    return <DotNetIcon size={size} className={className} />;
  }

  // Check aliases
  const mappedKey = aliases[raw] || aliases[normalized] || normalized;
  const Component = normalizedIcons[mappedKey];

  if (Component) {
    return <Component size={size} className={className} />;
  }

  return <FallbackIcon size={size} className={className} />;
};

export default TechIcon;
