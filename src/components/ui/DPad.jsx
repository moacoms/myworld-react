import { useRef, useCallback } from 'react';
import './DPad.css';

function DPad({ onMove }) {
  const intervalRef = useRef(null);

  // 터치/클릭 시작 - 연속 이동
  const handleStart = useCallback((dx, dy) => {
    onMove(dx, dy); // 첫 이동 즉시 실행

    // 연속 이동 시작
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      onMove(dx, dy);
    }, 120);
  }, [onMove]);

  // 터치/클릭 종료
  const handleEnd = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // 버튼 핸들러 생성
  const createHandlers = (dx, dy) => ({
    onMouseDown: (e) => { e.preventDefault(); handleStart(dx, dy); },
    onMouseUp: handleEnd,
    onMouseLeave: handleEnd,
    onTouchStart: (e) => { e.preventDefault(); handleStart(dx, dy); },
    onTouchEnd: handleEnd,
  });

  return (
    <div className="dpad-8dir">
      {/* 상단 행: 좌상, 상, 우상 */}
      <div className="dpad-row">
        <button className="dpad-btn corner" {...createHandlers(-1, -1)}>↖</button>
        <button className="dpad-btn" {...createHandlers(0, -1)}>▲</button>
        <button className="dpad-btn corner" {...createHandlers(1, -1)}>↗</button>
      </div>

      {/* 중간 행: 좌, 빈칸, 우 */}
      <div className="dpad-row">
        <button className="dpad-btn" {...createHandlers(-1, 0)}>◀</button>
        <div className="dpad-center" />
        <button className="dpad-btn" {...createHandlers(1, 0)}>▶</button>
      </div>

      {/* 하단 행: 좌하, 하, 우하 */}
      <div className="dpad-row">
        <button className="dpad-btn corner" {...createHandlers(-1, 1)}>↙</button>
        <button className="dpad-btn" {...createHandlers(0, 1)}>▼</button>
        <button className="dpad-btn corner" {...createHandlers(1, 1)}>↘</button>
      </div>
    </div>
  );
}

export default DPad;
