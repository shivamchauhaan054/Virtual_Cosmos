import React, { useEffect, useRef } from 'react';
import * as PIXI from 'pixi.js';
import useGameStore from '../store/gameStore';

const Canvas = ({ username }) => {
  const canvasRef = useRef(null);
  const avatarsRef = useRef({});       // Remote player PIXI.Graphics
  const targetPositionsRef = useRef({}); // Interpolation targets (world coords)

  useEffect(() => {
    // ── PixiJS Init ───────────────────────────────────────────────────────
    const pixiApp = new PIXI.Application({
      resizeTo: window,
      backgroundColor: 0x050510, // Match cosmos-dark
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    canvasRef.current.appendChild(pixiApp.view);

    const world = new PIXI.Container();
    pixiApp.stage.addChild(world);

    // ── Grid (Modern Space Lattice) ─────────────────────────────
    const grid = new PIXI.Graphics();
    const WORLD_SIZE = 5000;
    const GRID_STEP = 200;

    // Draw subtle dots as a spatial lattice
    grid.beginFill(0x8b5cf6, 0.1);
    for (let x = 0; x <= WORLD_SIZE; x += GRID_STEP) {
      for (let y = 0; y <= WORLD_SIZE; y += GRID_STEP) {
        grid.drawCircle(x, y, 1.5);
      }
    }
    grid.endFill();
    world.addChild(grid);

    // ── Local Player ────────────────────────────────────────────────────
    let playerWorldX = WORLD_SIZE / 2;
    let playerWorldY = WORLD_SIZE / 2;

    const localAvatar = new PIXI.Container();
    const localSprite = new PIXI.Sprite();
    const localGlow = new PIXI.Graphics();

    localAvatar.addChild(localGlow);
    localAvatar.addChild(localSprite);

    // Setup Local Sprite
    localSprite.anchor.set(0.5);
    localSprite.width = 40;
    localSprite.height = 40;

    const drawLocalGlow = () => {
      localGlow.clear();
      localGlow.beginFill(0x8b5cf6, 0.4);
      localGlow.drawCircle(0, 0, 24);
      localGlow.endFill();
    };
    drawLocalGlow();

    // Load Local Avatar Texture
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(username)}`;
    PIXI.Assets.load(avatarUrl).then(texture => {
      localSprite.texture = texture;
    });

    localAvatar.x = playerWorldX;
    localAvatar.y = playerWorldY;
    world.addChild(localAvatar);

    // ── Keyboard Input ────────────────────────────────────────────────────
    const keys = {};
    const handleKeyDown = (e) => { keys[e.code] = true; };
    const handleKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const speed = 4.5;
    let lastEmitTime = 0;

    // ── Main Ticker ───────────────────────────────────────────────────────
    pixiApp.ticker.add(() => {
      const sw = pixiApp.screen.width;
      const sh = pixiApp.screen.height;
      let moved = false;

      // ── Local Player Movement ──────────────────────────────────────────
      if (keys['ArrowUp'] || keys['KeyW']) { playerWorldY = Math.max(20, playerWorldY - speed); moved = true; }
      if (keys['ArrowDown'] || keys['KeyS']) { playerWorldY = Math.min(WORLD_SIZE - 20, playerWorldY + speed); moved = true; }
      if (keys['ArrowLeft'] || keys['KeyA']) { playerWorldX = Math.max(20, playerWorldX - speed); moved = true; }
      if (keys['ArrowRight'] || keys['KeyD']) { playerWorldX = Math.min(WORLD_SIZE - 20, playerWorldX + speed); moved = true; }

      if (moved) {
        localAvatar.x = playerWorldX;
        localAvatar.y = playerWorldY;

        const now = performance.now();
        if (now - lastEmitTime > 50) {
          useGameStore.getState().movePlayer({ x: playerWorldX, y: playerWorldY });
          lastEmitTime = now;
        }
      }

      // ── Camera Follow & State Sync ─────────────────────────────────────
      const targetCamX = sw / 2 - playerWorldX;
      const targetCamY = sh / 2 - playerWorldY;

      // Smooth camera easing
      world.x += (targetCamX - world.x) * 0.12;
      world.y += (targetCamY - world.y) * 0.12;

      // Synchronize camera state with Zustand store for React overlays
      useGameStore.getState().setCamera({ x: world.x, y: world.y });

      // ── Remote Player Interpolation ───────────────────────────────────
      Object.keys(avatarsRef.current).forEach(id => {
        const avatar = avatarsRef.current[id];
        const target = targetPositionsRef.current[id];
        if (!target) return;

        avatar.x += (target.x - avatar.x) * 0.18;
        avatar.y += (target.y - avatar.y) * 0.18;
      });
    });

    // ── Zustand Sync (native subscribe) ──────────────────────────────────
    const handleStateChange = (state) => {
      const { players, nearbyPlayers, socket } = state;
      if (!socket) return;

      const currentIds = new Set();
      players.forEach((player) => {
        if (player.id === socket.id) return;
        currentIds.add(player.id);

        if (!avatarsRef.current[player.id]) {
          const container = new PIXI.Container();
          const sprite = new PIXI.Sprite();
          const glow = new PIXI.Graphics();

          sprite.anchor.set(0.5);
          sprite.width = 40;
          sprite.height = 40;

          container.addChild(glow);
          container.addChild(sprite);

          // Store references in the container for easy updates
          container.sprite = sprite;
          container.glow = glow;

          world.addChild(container);
          avatarsRef.current[player.id] = container;
          targetPositionsRef.current[player.id] = { ...player.position };

          // Load texture
          const remoteUrl = player.avatarUrl || `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(player.username)}`;
          PIXI.Assets.load(remoteUrl).then(texture => {
            if (avatarsRef.current[player.id]) {
              avatarsRef.current[player.id].sprite.texture = texture;
            }
          });
        } else {
          targetPositionsRef.current[player.id] = { ...player.position };
        }

        const isNearby = nearbyPlayers.includes(player.id);
        const container = avatarsRef.current[player.id];
        const glow = container.glow;

        glow.clear();
        if (isNearby) {
          // Soft purple glow for nearby nodes
          glow.beginFill(0xa855f7, 0.4);
          glow.drawCircle(0, 0, 24);
          glow.endFill();
        } else {
          // Subtle grey core for distant nodes
          glow.beginFill(0xffffff, 0.1);
          glow.drawCircle(0, 0, 20);
          glow.endFill();
        }
      });

      // Cleanup disconnected nodes
      Object.keys(avatarsRef.current).forEach((id) => {
        if (!currentIds.has(id)) {
          world.removeChild(avatarsRef.current[id]);
          avatarsRef.current[id].destroy({ children: true });
          delete avatarsRef.current[id];
          delete targetPositionsRef.current[id];
        }
      });
    };

    const unsubscribe = useGameStore.subscribe(handleStateChange);
    handleStateChange(useGameStore.getState());

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      unsubscribe();
      if (canvasRef.current && pixiApp.view.parentNode) {
        canvasRef.current.removeChild(pixiApp.view);
      }
      pixiApp.destroy(true, { children: true, texture: true, baseTexture: true });
    };
  }, [username]);

  return <div ref={canvasRef} className="fixed inset-0 w-full h-full bg-cosmos-dark" />;
};

export default Canvas;
