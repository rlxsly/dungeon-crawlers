import React, { useRef, useEffect } from 'react';
import { HeroClass, Pet, Enemy } from '../types/game';
import { drawHeroSprite, drawPetSprite, drawEnemySprite } from '../utils/spriteRenderer';

interface HeroPreviewCanvasProps {
  heroId: HeroClass;
  skinId?: string;
  scale?: number;
  width?: number;
  height?: number;
  className?: string;
}

export const HeroPreviewCanvas: React.FC<HeroPreviewCanvasProps> = ({
  heroId,
  skinId,
  scale = 2.5,
  width = 96,
  height = 96,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 8;

      drawHeroSprite(ctx, heroId, cx, cy, 18, {
        facingRight: true,
        scale,
        skinId,
        animTime: Date.now() / 1000,
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [heroId, skinId, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block ${className}`}
    />
  );
};

interface PetPreviewCanvasProps {
  pet: Pet;
  scale?: number;
  width?: number;
  height?: number;
  className?: string;
}

export const PetPreviewCanvas: React.FC<PetPreviewCanvasProps> = ({
  pet,
  scale = 2.5,
  width = 96,
  height = 96,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 8;

      drawPetSprite(ctx, pet, cx, cy, {
        facingRight: true,
        scale,
        animTime: Date.now() / 1000,
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [pet, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block ${className}`}
    />
  );
};

interface EnemyPreviewCanvasProps {
  enemy: Enemy;
  scale?: number;
  width?: number;
  height?: number;
  className?: string;
}

export const EnemyPreviewCanvas: React.FC<EnemyPreviewCanvasProps> = ({
  enemy,
  scale = 2.0,
  width = 96,
  height = 96,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 8;

      const dummyEnemy = { ...enemy, x: cx, y: cy };
      drawEnemySprite(ctx, dummyEnemy, {
        facingRight: true,
        scale,
        animTime: Date.now() / 1000,
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [enemy, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block ${className}`}
    />
  );
};

interface BossPreviewCanvasProps {
  bossType: Enemy['type'];
  bossName?: string;
  scale?: number;
  width?: number;
  height?: number;
  className?: string;
}

export const BossPreviewCanvas: React.FC<BossPreviewCanvasProps> = ({
  bossType,
  bossName = 'Boss',
  scale = 1.6,
  width = 120,
  height = 120,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const dummyBoss: Enemy = {
      id: `preview_${bossType}`,
      name: bossName,
      x: canvas.width / 2,
      y: canvas.height / 2 + 4,
      radius: 32,
      hp: 1000,
      maxHp: 1000,
      speed: 0,
      color: '#ef4444',
      type: bossType,
      isBoss: true,
      facingRight: true,
      statuses: [],
      attackCooldown: 1,
      attackTimer: 0,
      shootPattern: 'radial',
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 4;

      dummyBoss.x = cx;
      dummyBoss.y = cy;

      drawEnemySprite(ctx, dummyBoss, {
        facingRight: true,
        scale,
        animTime: Date.now() / 1000,
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [bossType, bossName, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block ${className}`}
    />
  );
};

