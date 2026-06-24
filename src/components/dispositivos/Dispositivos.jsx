import React from 'react'
import DeviceRow from './DeviceRow.jsx'
import { useVoltioStore } from '../../lib/store.js'

export default function Dispositivos() {
    const devices = useVoltioStore((state) => state.dispositivos)
    const limiteSubsidio = useVoltioStore((state) => state.limiteSubsidio)
    const tarifaSubsidio = useVoltioStore((state) => state.tarifaSubsidio)
    const diasFacturados = useVoltioStore((state) => state.diasFacturados)
    const totalConsumo = devices.reduce((acc, curr) => acc + (curr.watts * curr.horas / 1000 * diasFacturados), 0);
    const tarifaPlena = useVoltioStore((state) => state.tarifaPlena);
    const totalCosto = totalConsumo > limiteSubsidio ? totalConsumo * tarifaPlena : totalConsumo * tarifaSubsidio;

    const addDevice = () => {
        const nombre = prompt("Ingrese el nombre del dispositivo:");
        const categoria = prompt("Ingrese la categoría del dispositivo:");
        const watts = parseFloat(prompt("Ingrese la potencia en watts:"));
        const horas = parseFloat(prompt("Ingrese las horas de uso por día:"));

        if (nombre && categoria && !isNaN(watts) && !isNaN(horas)) {
            useVoltioStore.getState().addDispositivo(nombre, categoria, watts, horas);
        }
    }

    return (
        <>
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="v-label">Dispositivos</h1>
                    <p className="v-caption">Gestiona los aparatos del hogar</p>
                </div>
                <button onClick={addDevice} className="v-btn v-btn--primary">+ Agregar dispositivo</button>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
                <div className="space-y-3">
                    <div className="v-card">
                        <div className="space-y-2">
                            {devices.map((d, index) => (
                                <DeviceRow index={index} name={d.nombre} category={d.categoria} watts={d.watts} hours={d.horas} kwhMes={(d.watts * d.horas / 1000) * diasFacturados} />
                            ))}
                        </div>
                    </div>
                </div>

                <aside className="space-y-3 lg:sticky lg:top-20">
                    <div className="v-card">
                        <p className="v-meta">Total consumo</p>
                        <p className="v-metric__value">{totalConsumo.toFixed(2)} kWh</p>
                        <p className="v-caption">Proyectado del mes</p>
                    </div>

                    <div className="v-card">
                        <p className="v-meta">Costo mes</p>
                        <p className="v-metric__value">${totalCosto.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</p>
                        <p className="v-caption">Con tarifa vigente</p>
                    </div>

                    <div className="v-card">
                        <p className="v-meta">Dispositivos</p>
                        <p className="v-metric__value">{devices.length}</p>
                        <p className="v-caption">Activos</p>
                    </div>
                </aside>
            </div>
        </>
    )
}
