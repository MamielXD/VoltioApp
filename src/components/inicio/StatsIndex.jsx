import { useState } from "react";

export default function StatsIndex({
    consumoEstimado,
    costoEstimado,
    diasRestantes,
}) {

    return (
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-3 mb-8">
            <div className="v-card v-metric">
                <span className="v-metric__label">Consumo estimado</span>
                <span className="v-metric__value">
                    {consumoEstimado.toFixed(2)}
                    <span className="v-metric__unit">kWh</span>
                </span>
                <span className="v-caption">Mes actual proyectado</span>
            </div>

            <div className="v-card v-metric">
                <span className="v-metric__label">Costo estimado</span>
                <span className="v-metric__value">
                    ${costoEstimado.toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </span>
                <span className="v-caption">Con tarifa vigente</span>
            </div>

            <div className="v-card v-metric">
                <span className="v-metric__label">Días restantes</span>
                <span className="v-metric__value">
                    {diasRestantes}
                    <span className="v-metric__unit">días</span>
                </span>
                <span className="v-caption">Para fin de mes</span>
            </div>
        </div>
    );
}
