import { useVoltioStore } from '../../lib/store.js';
import StatsIndex from './StatsIndex.jsx';
import TariffBar from './TariffBar.jsx';

export default function Inicio() {
    //Store
    const dispositivos = useVoltioStore((state) => state.dispositivos);
    const topConsumidores = [...dispositivos].sort((a, b) => (b.watts * b.horas) - (a.watts * a.horas)).slice(0, 3);
    const limiteSubsidio = useVoltioStore((state) => state.limiteSubsidio);   // kWh
    const tarifaSubsidio = useVoltioStore((state) => state.tarifaSubsidio);   // $/kWh
    const tarifaPlena = useVoltioStore((state) => state.tarifaPlena);   // $/kWh
    const proximaLectura = new Date(useVoltioStore((state => state.proximaLectura)))
    const diasRestantes = (Math.ceil(proximaLectura - new Date()) / (1000 * 60 * 60 * 24)).toFixed(0);
    const cargoFijo = useVoltioStore((state) => state.cargoFijo)
    const diasFacturados = useVoltioStore((state) => state.diasFacturados);
    //Calculos
    const consumoEstimadoHoy = dispositivos.reduce((acc, curr) => acc + (curr.watts * curr.horas / 1000 * (diasFacturados - diasRestantes)), 0);
    const consumoSubsidiado = Math.min(consumoEstimadoHoy, limiteSubsidio);
    const consumoNormal = Math.max(0, consumoEstimadoHoy - limiteSubsidio);
    const costoEstimado = consumoSubsidiado * tarifaSubsidio + consumoNormal * tarifaPlena;

    return (
        <div>
            <StatsIndex
                consumoEstimado={consumoEstimadoHoy}
                costoEstimado={costoEstimado}
                cargoFijo={cargoFijo}
                diasRestantes={diasRestantes}
                client:load
            />
            <hr className="v-divider" />
            <div className="grid gap-8 lg:grid-rows-[1fr_260px]">

                {/* Columna principal */}
                <div className="flex flex-col gap-8">

                    {/* Barra tarifaria */}
                    <TariffBar
                        consumoEstimado={consumoEstimadoHoy}
                        limiteSubsidio={limiteSubsidio}
                        tarifaPlena={tarifaPlena}
                        diasFacturados={diasFacturados}
                        diasRestantes={diasRestantes}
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
                    {/* Top consumidores */}
                    <aside>
                        <p className="v-label mb-3">Top consumidores</p>
                        <div className="flex flex-col">
                            {topConsumidores.map((d, i) => (
                                <div className="v-device-row">
                                    <div>
                                        <p className="v-device-row__name">{d.nombre}</p>
                                        <p className="v-device-row__meta">este mes</p>
                                    </div>
                                    <span className="v-device-row__kwh">{(d.watts * d.horas / 1000 * diasFacturados).toFixed(1)} kWh</span>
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
