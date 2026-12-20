import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    allowedHosts: ['.monkeycode-ai.live', '.e2b.app']
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        racing: 'examples/racing-game/index.html',
        main: 'index.html',
        stickman: 'examples/stickman-game/index.html',
        easy: 'examples/easy-game/index.html',
        cherry: 'examples/cherry-blossoms/index.html',
        gowasm: 'examples/go-wasm/index.html',
        gorunner: 'examples/go-runner/index.html',
        hqrender: 'examples/high-quality-render/index.html',
        foxgame: 'examples/fox-game/index.html',
        gofox: 'examples/go-fox/index.html',
        gdp: 'examples/gdp-explainer/index.html',
        babylonhavok: 'examples/babylon-havok/index.html',
        babylonshooter: 'examples/babylon-shooter/index.html',
        goraylib: 'examples/go-raylib-tester/index.html',
        editor: 'editor/index.html',
        aipathfinding: 'examples/ai-pathfinding/index.html',
        scifiexplorer: 'examples/scifi-explorer/index.html',
        gocargame: 'examples/go-car-game/index.html',
        cargame: 'examples/car-game/index.html',
        wasmswarm: 'examples/wasm-asteroid-swarm/index.html',
        platformer25d: 'examples/platformer-2.5d/index.html',
        procgendungeon: 'examples/procgen-dungeon/index.html',
        cutscenedemo: 'examples/cutscene-demo/index.html',
        arrival: 'examples/the-arrival/index.html',
        geometryshowcase: 'examples/geometry-showcase/index.html',
        easyscriptgame: 'examples/easy-script-game/index.html',
        foxodyssey: 'examples/fox-odyssey/index.html',
        neonblitz: 'examples/neon-blitz/index.html'
      },
      output: {
        codeSplitting: {
          groups: [
            { name: 'preload', test: /vite[\\/]preload-helper/, priority: 4 },
            // Optional Babylon code must stay out of the common initial chunk.
            { name: 'babylon', test: /node_modules[\\/]@babylonjs[\\/]/, priority: 3 },
            { name: 'three', test: /node_modules[\\/]three[\\/]/, priority: 2 },
            { name: 'vendor', test: /node_modules[\\/]/, priority: 1 }
          ]
        }
      }
    }
  },
  resolve: {
    alias: {
      '@kairo/core': '/packages/core/src/index.ts',
      '@kairo/ecs': '/packages/ecs/src/index.ts',
      '@kairo/renderer': '/packages/renderer/src/index.ts',
      '@kairo/physics': '/packages/physics/src/index.ts',
      '@kairo/geometry': '/packages/geometry/src/index.ts',
      '@kairo/animation': '/packages/animation/src/index.ts',
      '@kairo/audio': '/packages/audio/src/index.ts',
      '@kairo/input': '/packages/input/src/index.ts',
      '@kairo/ai': '/packages/ai/src/index.ts',
      '@kairo/network': '/packages/network/src/index.ts',
      '@kairo/assets': '/packages/assets/src/index.ts',
      '@kairo/plugins': '/packages/plugins/src/index.ts',
      '@kairo/ui': '/packages/ui/src/index.ts',
      '@kairo/tools': '/packages/tools/src/index.ts',
      '@kairo/events': '/packages/events/src/index.ts',
      '@kairo/serialization': '/packages/serialization/src/index.ts',
      '@kairo/math': '/packages/math/src/index.ts',
      '@kairo/procedural': '/packages/procedural/src/index.ts'
    }
  }
});
