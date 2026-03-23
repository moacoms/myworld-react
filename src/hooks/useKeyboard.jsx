import { useEffect, useCallback, useRef, useState } from 'react';

// 8방향 부드러운 이동 지원
export function useKeyboard(onMove, onAttack, enabled = true) {
  const keysPressed = useRef(new Set());
  const moveIntervalRef = useRef(null);
  const lastMoveRef = useRef(0);

  // 현재 눌린 키에서 방향 계산
  const getDirection = useCallback(() => {
    const keys = keysPressed.current;
    let dx = 0;
    let dy = 0;

    // 상하 방향
    if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) dy -= 1;
    if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) dy += 1;

    // 좌우 방향
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) dx += 1;

    // 대각선 키 (Q, E, Z, C 또는 넘패드)
    if (keys.has('q') || keys.has('Q') || keys.has('7')) { dx = -1; dy = -1; } // 좌상
    if (keys.has('e') || keys.has('E') || keys.has('9')) { dx = 1; dy = -1; }  // 우상
    if (keys.has('z') || keys.has('Z') || keys.has('1')) { dx = -1; dy = 1; }  // 좌하
    if (keys.has('c') || keys.has('C') || keys.has('3')) { dx = 1; dy = 1; }   // 우하

    return { dx, dy };
  }, []);

  // 이동 처리 (연속 이동 지원)
  const processMove = useCallback(() => {
    const { dx, dy } = getDirection();
    if (dx !== 0 || dy !== 0) {
      const now = Date.now();
      // 이동 딜레이 (100ms) - 부드러운 이동을 위해
      if (now - lastMoveRef.current >= 100) {
        onMove?.(dx, dy);
        lastMoveRef.current = now;
      }
    }
  }, [getDirection, onMove]);

  const handleKeyDown = useCallback((e) => {
    if (!enabled) return;

    const key = e.key;

    // 방향 키 체크
    const directionKeys = [
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'w', 'W', 'a', 'A', 's', 'S', 'd', 'D',
      'q', 'Q', 'e', 'E', 'z', 'Z', 'c', 'C',
      '1', '3', '7', '9'
    ];

    if (directionKeys.includes(key)) {
      e.preventDefault();
      keysPressed.current.add(key);

      // 첫 번째 이동은 즉시 실행
      if (!moveIntervalRef.current) {
        processMove();
        // 연속 이동 시작
        moveIntervalRef.current = setInterval(processMove, 100);
      }
    }

    // 공격
    if (key === ' ') {
      e.preventDefault();
      onAttack?.();
    }
  }, [enabled, onAttack, processMove]);

  const handleKeyUp = useCallback((e) => {
    const key = e.key;
    keysPressed.current.delete(key);

    // 모든 방향 키가 떼어지면 이동 중지
    const { dx, dy } = getDirection();
    if (dx === 0 && dy === 0) {
      if (moveIntervalRef.current) {
        clearInterval(moveIntervalRef.current);
        moveIntervalRef.current = null;
      }
    }
  }, [getDirection]);

  // 윈도우 포커스 잃으면 키 초기화
  const handleBlur = useCallback(() => {
    keysPressed.current.clear();
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      if (moveIntervalRef.current) {
        clearInterval(moveIntervalRef.current);
      }
    };
  }, [handleKeyDown, handleKeyUp, handleBlur]);
}

export default useKeyboard;
