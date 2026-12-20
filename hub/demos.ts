export type DemoCategory = 'studio' | 'wasm' | '3d' | 'physics' | 'ai';
export type DemoFilter = 'all' | DemoCategory;
export type ArtworkKind =
  | 'forest' | 'studio' | 'crystal' | 'neon' | 'track' | 'blocks'
  | 'dungeon' | 'wasm' | 'physics' | 'ai' | 'space' | 'cinematic'
  | 'nature' | 'geometry' | 'chart';

export interface Demo {
  title: string;
  description: string;
  href: string;
  categories: readonly DemoCategory[];
  tags: readonly string[];
  label: string;
  art: ArtworkKind;
  accent: string;
  image?: string;
  featured?: boolean;
}

export const demos: readonly Demo[] = [
  {
    title: 'Fox Odyssey: The Ancient Grove',
    description: 'Explore an atmospheric 3D realm with spirit companions, realm portals, quests, combat, and local save progression.',
    href: 'examples/fox-odyssey/index.html',
    categories: ['3d', 'physics'],
    tags: ['adventure', 'rpg', 'three.js', 'mobile'],
    label: 'Featured adventure',
    art: 'forest',
    accent: '#f4b860',
    image: 'images/fox-odyssey-key-art.jpg',
    featured: true
  },
  {
    title: 'Kairo Studio',
    description: 'Build and inspect scenes in the browser with a hierarchy, entity inspector, animation tools, and integrated play mode.',
    href: 'editor/index.html',
    categories: ['studio'],
    tags: ['editor', 'level design', 'inspector', 'tools'],
    label: 'Web editor',
    art: 'studio',
    accent: '#a78bfa'
  },
  {
    title: 'Gem Hunter — EasyScript',
    description: 'A complete 3D quest built with Kairo’s beginner-friendly scripting API, collectibles, particles, and chaser bots.',
    href: 'examples/easy-script-game/index.html',
    categories: ['3d', 'studio'],
    tags: ['beginner', 'scripting', 'quest', 'learn'],
    label: 'Beginner API',
    art: 'crystal',
    accent: '#818cf8'
  },
  {
    title: 'Neon Blitz',
    description: 'Roll through a neon arena, chain orb pickups, dash past spinning hazards, and chase a persistent high score.',
    href: 'examples/neon-blitz/index.html',
    categories: ['3d', 'physics'],
    tags: ['arcade', 'score', 'particles', 'mobile'],
    label: 'Arena arcade',
    art: 'neon',
    accent: '#22d3ee'
  },
  {
    title: 'Neon Drift',
    description: 'A synthwave racing sandbox with Cannon physics, nitro, skid trails, collectible rings, and synthesized engine audio.',
    href: 'examples/car-game/index.html',
    categories: ['3d', 'physics'],
    tags: ['racing', 'drifting', 'audio', 'synthwave'],
    label: 'Arcade racer',
    art: 'track',
    accent: '#f472b6'
  },
  {
    title: 'Mobile Racing Prototype',
    description: 'A touch-friendly racing experiment focused on responsive steering, chase cameras, and lightweight web gameplay.',
    href: 'examples/racing-game/index.html',
    categories: ['3d', 'physics'],
    tags: ['racing', 'mobile', 'touch', 'prototype'],
    label: 'Mobile experiment',
    art: 'track',
    accent: '#fb923c'
  },
  {
    title: 'Stickman 3D',
    description: 'A 2.5D platformer with a procedural character rig, animation, collectibles, physics, and touch controls.',
    href: 'examples/stickman-game/index.html',
    categories: ['3d', 'physics'],
    tags: ['platformer', 'animation', 'character', 'mobile'],
    label: '3D platformer',
    art: 'blocks',
    accent: '#34d399'
  },
  {
    title: '2.5D Platformer',
    description: 'A compact physics platforming sample with responsive movement, hazards, and a side-on 3D camera.',
    href: 'examples/platformer-2.5d/index.html',
    categories: ['3d', 'physics'],
    tags: ['platformer', 'cannon', 'movement', 'sample'],
    label: 'Physics sample',
    art: 'blocks',
    accent: '#60a5fa'
  },
  {
    title: 'Fox’s Puzzle Quest',
    description: 'Solve fifty puzzle-platforming levels with crate pushing, lasers, and a pure TypeScript game controller.',
    href: 'examples/fox-game/index.html',
    categories: ['3d', 'physics'],
    tags: ['puzzle', 'levels', 'typescript', 'fox'],
    label: '50 puzzle levels',
    art: 'forest',
    accent: '#fb923c'
  },
  {
    title: 'Procedural Dungeon',
    description: 'Generate connected dungeon spaces from code and explore a compact procedural-level generation sample.',
    href: 'examples/procgen-dungeon/index.html',
    categories: ['3d', 'ai'],
    tags: ['procedural', 'generation', 'dungeon', 'algorithm'],
    label: 'Procedural tech',
    art: 'dungeon',
    accent: '#c084fc'
  },
  {
    title: 'Babylon Mobile FPS',
    description: 'A first-person shooter sample with virtual joysticks, projectiles, Havok physics, and glTF assets.',
    href: 'examples/babylon-shooter/index.html',
    categories: ['3d', 'physics'],
    tags: ['fps', 'babylon', 'havok', 'mobile'],
    label: 'Babylon + Havok',
    art: 'physics',
    accent: '#f87171'
  },
  {
    title: 'Go Infinite Runner',
    description: 'An infinite runner rendered by a Go WebAssembly software renderer with mobile touch input.',
    href: 'examples/go-runner/index.html',
    categories: ['wasm', '3d'],
    tags: ['go', 'webassembly', 'runner', 'software renderer'],
    label: 'Go + WASM',
    art: 'wasm',
    accent: '#00add8'
  },
  {
    title: 'Go Physics Car',
    description: 'A drivable car simulation powered by a Go WebAssembly physics backend and a cinematic camera.',
    href: 'examples/go-car-game/index.html',
    categories: ['wasm', 'physics'],
    tags: ['go', 'webassembly', 'car', 'physics'],
    label: 'Hybrid physics',
    art: 'track',
    accent: '#00add8'
  },
  {
    title: 'Go + Three.js Fox',
    description: 'A hybrid adventure with Go WebAssembly gameplay and collisions alongside Three.js models and animation.',
    href: 'examples/go-fox/index.html',
    categories: ['wasm', '3d'],
    tags: ['go', 'webassembly', 'three.js', 'hybrid'],
    label: 'Hybrid runtime',
    art: 'wasm',
    accent: '#38bdf8'
  },
  {
    title: 'Go Software 3D Renderer',
    description: 'Explore vertex transformation and rasterization written in Go and rendered to an HTML canvas.',
    href: 'examples/go-wasm/index.html',
    categories: ['wasm', '3d'],
    tags: ['go', 'webassembly', 'rasterization', 'graphics'],
    label: 'Software renderer',
    art: 'geometry',
    accent: '#00add8'
  },
  {
    title: 'Go + Raylib System Tester',
    description: 'Exercise 2D physics, 3D drawing, and ECS stress scenarios in a Go and Raylib WebAssembly test suite.',
    href: 'examples/go-raylib-tester/index.html',
    categories: ['wasm', 'physics'],
    tags: ['go', 'raylib', 'webassembly', 'testing'],
    label: 'System tester',
    art: 'wasm',
    accent: '#00add8'
  },
  {
    title: '10K Entity Asteroid Swarm',
    description: 'A structure-of-arrays WebAssembly simulation that renders thousands of moving asteroids with instancing.',
    href: 'examples/wasm-asteroid-swarm/index.html',
    categories: ['wasm', '3d', 'physics'],
    tags: ['webassembly', 'ecs', 'instancing', 'benchmark'],
    label: 'WASM / SoA',
    art: 'space',
    accent: '#38bdf8'
  },
  {
    title: 'Babylon.js + Havok',
    description: 'A high-fidelity physics playground combining Babylon.js rendering with Havok WebAssembly simulation.',
    href: 'examples/babylon-havok/index.html',
    categories: ['physics', '3d'],
    tags: ['babylon', 'havok', 'webassembly', 'rigid bodies'],
    label: 'Physics lab',
    art: 'physics',
    accent: '#a78bfa'
  },
  {
    title: 'AI Pathfinding Lab',
    description: 'Paint obstacles, compare pathfinding algorithms, and inspect behavior-tree execution in an interactive grid.',
    href: 'examples/ai-pathfinding/index.html',
    categories: ['ai'],
    tags: ['a*', 'dijkstra', 'behavior tree', 'algorithm'],
    label: 'AI playground',
    art: 'ai',
    accent: '#34d399'
  },
  {
    title: 'Sci-Fi Environment Explorer',
    description: 'Walk through a neon space station with drones, emissive materials, particles, and synthesized audio.',
    href: 'examples/scifi-explorer/index.html',
    categories: ['3d', 'ai'],
    tags: ['space', 'environment', 'neon', 'exploration'],
    label: '3D environment',
    art: 'space',
    accent: '#818cf8'
  },
  {
    title: 'The Arrival',
    description: 'A real-time sci-fi short with camera choreography, bloom, a drifting starfield, subtitles, and an awakening monolith.',
    href: 'examples/the-arrival/index.html',
    categories: ['3d', 'ai'],
    tags: ['cinematic', 'cutscene', 'bloom', 'camera'],
    label: 'Real-time cinematic',
    art: 'cinematic',
    accent: '#7dd3fc'
  },
  {
    title: 'Cinematic Cutscene Demo',
    description: 'A focused example of timed camera shots, scene animation, and cutscene sequencing with the Kairo API.',
    href: 'examples/cutscene-demo/index.html',
    categories: ['3d', 'ai'],
    tags: ['cinematic', 'camera', 'timeline', 'sample'],
    label: 'Cutscene system',
    art: 'cinematic',
    accent: '#c084fc'
  },
  {
    title: 'Cinematic Cherry Blossoms',
    description: 'A quiet animation scene demonstrating keyframe interpolation and a falling petal particle system.',
    href: 'examples/cherry-blossoms/index.html',
    categories: ['3d', 'ai'],
    tags: ['animation', 'particles', 'nature', 'cinematic'],
    label: 'Animation study',
    art: 'nature',
    accent: '#f9a8d4'
  },
  {
    title: 'High-Quality PBR Render',
    description: 'A Three.js rendering sample with physically based materials, soft shadows, and skeletal glTF animation.',
    href: 'examples/high-quality-render/index.html',
    categories: ['3d', 'ai'],
    tags: ['pbr', 'gltf', 'shadows', 'three.js'],
    label: 'Rendering sample',
    art: 'geometry',
    accent: '#e2e8f0'
  },
  {
    title: 'Procedural Geometry Library',
    description: 'Create terrain, instanced grass, trees, rocks, clouds, and primitives through reusable geometry helpers.',
    href: 'examples/geometry-showcase/index.html',
    categories: ['3d', 'ai'],
    tags: ['geometry', 'instancing', 'terrain', 'library'],
    label: '@kairo/geometry',
    art: 'geometry',
    accent: '#4ade80'
  },
  {
    title: 'Engine Architecture Explainer',
    description: 'A narrated visual explanation of engine frame cycles, ECS memory layouts, and architecture trade-offs.',
    href: 'examples/gdp-explainer/index.html',
    categories: ['ai'],
    tags: ['architecture', 'ecs', 'audio', 'explainer'],
    label: 'Interactive explainer',
    art: 'chart',
    accent: '#fbbf24'
  },
  {
    title: 'Super Easy Starter',
    description: 'A minimal starting point for creating 3D entities and rigid bodies with the high-level KairoApp API.',
    href: 'examples/easy-game/index.html',
    categories: ['physics', 'ai'],
    tags: ['beginner', 'starter', 'physics', 'api'],
    label: 'Starter sample',
    art: 'blocks',
    accent: '#94a3b8'
  }
];

/** Filter by category and by all whitespace-separated search terms. */
export function filterDemos(query: string, category: DemoFilter): Demo[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return demos.filter(demo => {
    if (category !== 'all' && !demo.categories.includes(category)) return false;
    if (terms.length === 0) return true;
    const haystack = [demo.title, demo.description, demo.label, ...demo.tags, ...demo.categories]
      .join(' ')
      .toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}
