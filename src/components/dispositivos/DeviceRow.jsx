import { useVoltioStore } from "../../lib/store";

export default function DeviceRow({ index, name, category, watts, hours, kwhMes }) {
    const removeDevice = () => {
        useVoltioStore.getState().removeDispositivo(index);
    }
    return (
        <div className="v-device-row">
            <div className="flex flex-col">
                <p className="v-device-row__name">{name}</p>
                <p className="v-device-row__meta">{category} · {watts.toFixed(0)}W · {hours}h/día</p>
                <button onClick={removeDevice} className="v-device-row__meta v-btn--ghost v-btn--sm">Borrar</button>
            </div>
            <div className="text-right">
                <p className="v-device-row__kwh">{kwhMes.toFixed(2)}</p>
                <p className="v-device-row__meta">kWh/mes</p>
            </div>
        </div>
    );
}