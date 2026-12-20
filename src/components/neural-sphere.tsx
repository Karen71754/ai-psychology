"use client";

import { useEffect, useRef } from "react";

type Point3D = { x: number; y: number; z: number };

function createNodes(count: number): Point3D[] {
  const points: Point3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;
    points.push({ x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius });
  }
  return points;
}

export function NeuralSphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const ctx = context;
    const isSmallScreen = window.matchMedia("(max-width: 640px)").matches;
    const nodes = createNodes(isSmallScreen ? 132 : 190);
    const links: Array<[number, number, number]> = [];
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        if (distance < 0.235) links.push([i, j, distance]);
      }
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let rotation = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let visible = true;
    let lastFrameTime = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      const ratio = Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.32;
      targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.24;
    };
    const onPointerLeave = () => { targetX = 0; targetY = 0; };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const draw = (timestamp = 0) => {
      frame = 0;
      if (!visible) return;
      if (!reducedMotion && timestamp - lastFrameTime < 1000 / 30) {
        frame = requestAnimationFrame(draw);
        return;
      }
      lastFrameTime = timestamp;
      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      const centerY = height * 0.49;
      const radius = Math.min(width * 0.36, height * 0.39, 220);
      const angle = rotation;
      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const tilt = 0.16 + pointerY;
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);
      const projected = nodes.map((point) => {
        const x = point.x * cosY - point.z * sinY;
        const z = point.x * sinY + point.z * cosY;
        const y = point.y * cosX - z * sinX;
        const depth = point.y * sinX + z * cosX;
        const perspective = 2.65 / (2.65 - depth * 0.42);
        return {
          x: centerX + (x * cosY + y * pointerX * 0.18) * radius * perspective,
          y: centerY + y * radius * perspective,
          depth,
          scale: perspective,
        };
      });


      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-0.34 + pointerX * 0.35);
      ctx.strokeStyle = "rgba(143,166,184,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.19, radius * 0.39, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(0.92);
      ctx.strokeStyle = "rgba(143,166,184,0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.12, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      for (const [from, to, distance] of links) {
        const a = projected[from];
        const b = projected[to];
        const depth = (a.depth + b.depth) * 0.5;
        const alpha = Math.max(0.035, (depth + 1.15) * 0.105) * (1 - distance * 1.7);
        ctx.strokeStyle = `rgba(190,198,205,${alpha})`;
        ctx.lineWidth = 0.55 + (depth + 1) * 0.28;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      const ordered = projected.map((point, index) => ({ ...point, index })).sort((a, b) => a.depth - b.depth);
      for (const point of ordered) {
        const front = (point.depth + 1) / 2;
        const dot = 0.85 + front * 1.35;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${Math.round(174 + front * 81)},${Math.round(181 + front * 74)},${Math.round(188 + front * 67)},${0.32 + front * 0.68})`;
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.arc(point.x, point.y, dot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;


      if (!reducedMotion) {
        rotation += 0.0028;
        pointerX += (targetX - pointerX) * 0.035;
        pointerY += (targetY - pointerY) * 0.035;
        frame = requestAnimationFrame(draw);
      }
    };

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reducedMotion && !frame) frame = requestAnimationFrame(draw);
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }, { threshold: 0.05 });
    visibilityObserver.observe(canvas);

    if (reducedMotion) draw(0);
    else frame = requestAnimationFrame(draw);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div className="neural-sphere-stage" role="img" aria-label="Анимированная трёхмерная нейросфера из светящихся нейронных связей">
      <div className="neural-sphere-aura" />
      <canvas ref={canvasRef} className="neural-sphere-canvas" />
      <div className="neural-sphere-caption"><span /> ЖИВОЕ ПРОСТРАНСТВО APHEYA</div>
    </div>
  );
}
