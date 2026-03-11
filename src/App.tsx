import { useState, useEffect, useRef } from "react";

type Mode = "2k" | "vo2_4x3" | "vo2_5x3" | "aerob";

const DEFAULT_2K = 470;

const MODES = {
  "2k": {
    label: "2K Test",
    factor: 1.0,
    spm: "30–34",
    damper: "5–6",
    vo2min: 8,
    intensity: 1.05,
    interval: 0
  },
  "vo2_4x3": {
    label: "4×3 VO₂",
    factor: 0.95,
    spm: "26–28",
    damper: "4–5",
    vo2min: 12,
    intensity: 0.92,
    interval: 180
  },
  "vo2_5x3": {
    label: "5×3 VO₂",
    factor: 0.93,
    spm: "27–29",
    damper: "4–5",
    vo2min: 15,
    intensity: 0.95,
    interval: 180
  },
  "aerob": {
    label: "Aerob / Technik",
    factor: 1.1,
    spm: "20–24",
    damper: "3–4",
    vo2min: 0,
    intensity: 0.75,
    interval: 0
  }
};

function format(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function App() {
  const [mode, setMode] = useState<Mode>("2k");
  const [time2k, setTime2k] = useState(DEFAULT_2K);
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);

  const config = MODES[mode];
  const basePace = time2k / 4;
  const targetPace = basePace * config.factor;

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = window.setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h1>Rowing Performance Coach</h1>

      <select value={mode} onChange={e => setMode(e.target.value as Mode)}>
        {Object.entries(MODES).map(([key, val]) => (
          <option key={key} value={key}>
            {val.label}
          </option>
        ))}
      </select>

      <div style={{ marginTop: 20 }}>
        <label>2K Zeit (Sekunden): </label>
        <input
          type="number"
          value={time2k}
          onChange={e => setTime2k(Number(e.target.value))}
        />
      </div>

      <div style={{ marginTop: 20 }}>
        <strong>Ziel Pace /500m:</strong> {format(Math.round(targetPace))}
      </div>

      <div>
        <strong>SPM:</strong> {config.spm}
      </div>

      <div>
        <strong>Damper:</strong> {config.damper}
      </div>

      <div style={{ marginTop: 20, fontSize: 40 }}>
        {format(timer)}
      </div>

      <button onClick={() => setRunning(true)}>Start</button>
      <button onClick={() => setRunning(false)}>Pause</button>
      <button onClick={() => setTimer(0)}>Reset</button>
    </div>
  );
}