import { useState, useEffect, useMemo, useCallback } from "react";

// 초를 시:분:초 형식의 문자열로 변환하는 헬퍼 함수
const formatTime = (timeInSeconds: number) => {
  const hours = Math.floor(timeInSeconds / 3600);
  const minutes = Math.floor((timeInSeconds % 3600) / 60);
  const seconds = timeInSeconds % 60;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  // 10분 이상일 경우 hh:mm:ss, 아닐 경우 mm:ss
  if (timeInSeconds >= 600) {
    return `${hh}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
};


export default function Stopwatch() {
  // 🟢 상태
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  // 🟢 타이머 동작
  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);

    return () => clearInterval(id);
  }, [running]);


  // 🟢 핸들러
  const start = useCallback(() => {
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    setRunning(false);
  }, []);
  
  const reset = useCallback(() => {
    setRunning(false);
    setSeconds(0);
    setLaps([]);
  }, []);

  const lap = useCallback(() => {
    if (running) {
        setLaps(prev => [...prev, seconds]);
    }
  }, [running, seconds]);

  // 🟢 키보드 단축키
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Space') {
            e.preventDefault();
            setRunning(r => !r);
        } else if (e.key.toLowerCase() === 'r') {
            reset();
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reset]);


  // 🟢 표시 문자열 (mm:ss 또는 hh:mm:ss)
  const display = useMemo(() => formatTime(seconds), [seconds]);

  return (
    <div className="w-full flex flex-col items-center p-6">
      <div className="w-80 p-4 border rounded">
        <h1 className="text-xl font-bold mb-2">⏱ Stopwatch</h1>

        {/* 시간 표시 */}
        <div className="mb-2" style={{ fontSize: 40, textAlign: "center" }}>
          {display}
        </div>

        {/* 버튼들 */}
        <div className="mb-2" style={{ textAlign: "center" }}>
          <button className="btn btn-primary mr-2" onClick={start} disabled={running}>
            시작
          </button>
          <button className="btn btn-outline mr-2" onClick={pause} disabled={!running}>
            일시정지
          </button>
          <button className="btn mr-2" onClick={lap} disabled={!running}>
            랩
          </button>
          <button className="btn" onClick={reset}>
            리셋
          </button>
        </div>
        
        {/* 상태 표시 */}
        <p className="text-sm" style={{ textAlign: "center" }}>
          상태: {running ? "동작 중" : "정지"} (Space: 시작/정지, R: 리셋)
        </p>

        {/* 랩타임 목록 */}
        {laps.length > 0 && (
            <ul className="mt-4 list-decimal list-inside text-center">
                {laps.map((lapTime, index) => (
                    <li key={index}>
                        Lap {index + 1}: {formatTime(lapTime)}
                    </li>
                ))}
            </ul>
        )}
      </div>
    </div>
  );
}