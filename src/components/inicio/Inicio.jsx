import StatsIndex from './StatsIndex.jsx';
import TariffBar from './TariffBar.jsx';

export default function Inicio() {
    // Datos hardcodeados por ahora — en el siguiente paso vienen de lib/store.ts

    const topConsumidores = [
        { nombre: 'Ducha eléctrica', kwh: 52.5 },
        { nombre: 'Nevera', kwh: 49.2 },
        { nombre: 'TV + luces', kwh: 26.8 },
    ];

    const consumoEstimado = topConsumidores.reduce((acc, curr) => acc + curr.kwh, 0);   // kWh
    const limiteSubsidio = 130;    // kWh
    const tarifaSubsidio = 495.33; // $/kWh
    const tarifaPlena = 819.66; // $/kWh
    const consumoSubsidiado = Math.min(consumoEstimado, limiteSubsidio);
    const consumoNormal = Math.max(0, consumoEstimado - limiteSubsidio);
    const costoEstimado = consumoSubsidiado * tarifaSubsidio + consumoNormal * tarifaPlena;
    const diasRestantes = 12;

    const pct = Math.min((consumoEstimado / limiteSubsidio) * 100, 100);
    const pctStr = pct.toFixed(1);
    return (
        <div>
            <StatsIndex
                consumoEstimado={consumoEstimado}
                costoEstimado={costoEstimado}
                diasRestantes={diasRestantes}
                client:load
            />
            <hr className="v-divider" />
            {/* Layout 2 columnas en desktop */}
            <div className="grid gap-8 lg:grid-cols-[1fr_260px]">

                {/* Columna principal */}
                <div className="flex flex-col gap-8">

                    {/* Barra tarifaria */}
                    <TariffBar
                        consumoEstimado={consumoEstimado}
                        limiteSubsidio={limiteSubsidio}
                        tarifaPlena={tarifaPlena}
                        client:load
                    />

                    {/* Historial placeholder */}
                    <section>
                        <p className="v-label mb-3">Historial mensual</p>
                        <p className="v-caption">
                            Registra el consumo real de cada mes en&nbsp;
                            <a href="/historial" className="underline underline-offset-2">
                                historial
                            </a>
                            &nbsp;para activar la predicción.
                        </p>
                    </section>
                    {/* Columna lateral: top consumidores */}
                    <aside>
                        <p className="v-label mb-3">Top consumidores</p>
                        <div className="flex flex-col">
                            {topConsumidores.map((d, i) => (
                                <div className="v-device-row">
                                    <div>
                                        <p className="v-device-row__name">{d.nombre}</p>
                                        <p className="v-device-row__meta">este mes</p>
                                    </div>
                                    <span className="v-device-row__kwh">{d.kwh} kWh</span>
                                </div>
                            ))}
                        </div>
                        <a href="/dispositivos" className="v-btn v-btn--ghost v-btn--sm mt-4 w-full justify-center">
                            ver todos →
                        </a>
                    </aside>
                </div>
            </div>
        </div>
    )
}
