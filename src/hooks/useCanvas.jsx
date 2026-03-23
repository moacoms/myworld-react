import { useRef, useEffect, useCallback } from 'react';
import { MAP_CONFIG } from '../data';

const { TILE_SIZE } = MAP_CONFIG;

export function useCanvas(width, height) {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current) {
      ctxRef.current = canvasRef.current.getContext('2d');
    }
  }, []);

  const clear = useCallback(() => {
    if (ctxRef.current && canvasRef.current) {
      ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, []);

  const drawRect = useCallback((x, y, w, h, color) => {
    if (ctxRef.current) {
      ctxRef.current.fillStyle = color;
      ctxRef.current.fillRect(x, y, w, h);
    }
  }, []);

  const drawEmoji = useCallback((emoji, x, y, size = 20) => {
    if (ctxRef.current) {
      ctxRef.current.font = `${size}px serif`;
      ctxRef.current.textAlign = 'center';
      ctxRef.current.textBaseline = 'middle';
      ctxRef.current.fillText(emoji, x + TILE_SIZE / 2, y + TILE_SIZE / 2);
    }
  }, []);

  const drawPixelSprite = useCallback((spriteData, x, y, scale = null) => {
    if (!spriteData || !ctxRef.current) return;

    const spriteSize = spriteData.length || 16;
    // 자동 스케일 계산: 타일에 꽉 차게
    const finalScale = scale ?? (TILE_SIZE / spriteSize);
    const offsetX = x;
    const offsetY = y;

    for (let row = 0; row < spriteData.length; row++) {
      for (let col = 0; col < spriteData[row].length; col++) {
        const color = spriteData[row][col];
        if (color && color !== 0) {
          ctxRef.current.fillStyle = color;
          ctxRef.current.fillRect(
            offsetX + col * finalScale,
            offsetY + row * finalScale,
            finalScale,
            finalScale
          );
        }
      }
    }
  }, []);

  const drawStrokeRect = useCallback((x, y, w, h, color) => {
    if (ctxRef.current) {
      ctxRef.current.strokeStyle = color;
      ctxRef.current.strokeRect(x, y, w, h);
    }
  }, []);

  const drawCircle = useCallback((x, y, radius, color) => {
    if (ctxRef.current) {
      ctxRef.current.fillStyle = color;
      ctxRef.current.beginPath();
      ctxRef.current.arc(x, y, radius, 0, Math.PI * 2);
      ctxRef.current.fill();
    }
  }, []);

  const setAlpha = useCallback((alpha) => {
    if (ctxRef.current) {
      ctxRef.current.globalAlpha = alpha;
    }
  }, []);

  const resetAlpha = useCallback(() => {
    if (ctxRef.current) {
      ctxRef.current.globalAlpha = 1;
    }
  }, []);

  const save = useCallback(() => {
    if (ctxRef.current) {
      ctxRef.current.save();
    }
  }, []);

  const restore = useCallback(() => {
    if (ctxRef.current) {
      ctxRef.current.restore();
    }
  }, []);

  return {
    canvasRef,
    ctxRef,
    clear,
    drawRect,
    drawEmoji,
    drawPixelSprite,
    drawStrokeRect,
    drawCircle,
    setAlpha,
    resetAlpha,
    save,
    restore,
  };
}

// 캔버스에 픽셀 스프라이트 그리기 (프리뷰용)
export function drawPixelSpriteOnCanvas(context, spriteData, x, y, scale = 10) {
  if (!spriteData || !context) return;

  for (let row = 0; row < spriteData.length; row++) {
    for (let col = 0; col < spriteData[row].length; col++) {
      const color = spriteData[row][col];
      if (color && color !== 0) {
        context.fillStyle = color;
        context.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  }
}

// 색상 어둡게 만들기
export function darken(hex, amount) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${Math.floor(r * (1 - amount))},${Math.floor(g * (1 - amount))},${Math.floor(b * (1 - amount))})`;
}

export default useCanvas;
