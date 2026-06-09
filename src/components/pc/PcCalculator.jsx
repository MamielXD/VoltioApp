import { useState } from "react";

export default function EnergyCalc() {
  const [cpu, setCpu] = useState(65);
  const [gpu, setGpu] = useState(0);
  const [monitor, setMonitor] = useState(100);
  const [router, setRouter] = useState(12);

  const idle = cpu + gpu + monitor + router;
  const carga = idle * 2.5;   // ejemplo
  const mixto = (idle + carga) / 2;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="v-label">CPU (W)</span>
          <input className="v-input" type="number" value={cpu} onChange={e => setCpu(+e.target.value)} />
        </label>
        <label>
          <span className="v-label">GPU (W)</span>
          <input className="v-input" type="number" value={gpu} onChange={e => setGpu(+e.target.value)} />
        </label>
        <label>
          <span className="v-label">Monitor (W)</span>
          <input className="v-input" type="number" value={monitor} onChange={e => setMonitor(+e.target.value)} />
        </label>
        <label>
          <span className="v-label" >Router (W)</span>
          <input className="v-input" type="number" value={router} onChange={e => setRouter(+e.target.value)} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="v-card text-center">
          <p className="v-label">Idle</p>
          <p className="v-metric__value">{idle} W</p>
        </article>
        <article className="v-card text-center">
          <p className="v-label">Carga</p>
          <p className="v-metric__value">{carga} W</p>
        </article>
        <article className="v-card text-center">
          <p className="v-label">Mixto</p>
          <p className="v-metric__value">{mixto} W</p>
        </article>
      </div>
    </div>
  );
}
