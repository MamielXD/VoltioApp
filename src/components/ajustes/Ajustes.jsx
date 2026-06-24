import { useState, useEffect } from 'react'
import { useVoltioStore } from '../../lib/store'

export default function Ajustes() {
    const setTarifas  = useVoltioStore((state) => state.setTarifas)
    const limiteSubsidio = useVoltioStore((state) => state.limiteSubsidio);   // kWh
    const tarifaSubsidio = useVoltioStore((state) => state.tarifaSubsidio);   // $/kWh
    const tarifaPlena = useVoltioStore((state) => state.tarifaPlena);   // $/kWh
    const cargoFijo = useVoltioStore((state) => state.cargoFijo)

    const [tSubsidio, setTSubsidio] = useState(tarifaSubsidio)
    const [tPlena, setTPlena] = useState(tarifaPlena)
    const [cFijo, setCFijo] = useState(cargoFijo)
    const [limite, setLimite] = useState(limiteSubsidio)
    const [mensaje, setMensaje] = useState("")

    useEffect(() => {
        setTSubsidio(tarifaSubsidio)
        setTPlena(tarifaPlena)
        setCFijo(cargoFijo)
        setLimite(limiteSubsidio)
    }, [tarifaSubsidio, tarifaPlena, cargoFijo, limiteSubsidio])

    const updatePrices = () => {
        setTarifas(tSubsidio, tPlena, limite, cFijo)
        setMensaje("✔ Tarifas actualizadas")
        setTimeout(() => setMensaje(""), 3000)
    }
    return (
        <>
            <div>
                <h1 className="v-label">Ajustes</h1>
                <p className="v-caption">Actualiza tarifas y parámetros de cálculo</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="v-card">
                    <h2 className="v-meta">Tarifas (Enel)</h2>
                    <div className="space-y-3 mt-2">
                        <label className="block">
                            <span className="v-label">Tarifa subsidiada ($/kWh)</span>
                            <input className="v-input mt-1 w-full" type="number" value={tSubsidio} onChange={(e) => setTSubsidio(Number(e.target.value))} />
                        </label>
                        <label className="block">
                            <span className="v-label">Tarifa plena ($/kWh)</span>
                            <input className="v-input mt-1 w-full" type="number" value={tPlena} onChange={(e) => setTPlena(Number(e.target.value))} />
                        </label>
                    </div>
                </div>

                <div className="v-card">
                    <h2 className="v-meta">Límites y cargos</h2>
                    <div className="space-y-3 mt-2">
                        <label className="block">
                            <span className="v-label">Cargo fijo ($/mes)</span>
                            <input className="v-input mt-1 w-full" type="number" value={cFijo} onChange={(e) => setCFijo(Number(e.target.value))} />
                        </label>
                        <label className="block">
                            <span className="v-label">Consumo subsidiado (kWh)</span>
                            <input className="v-input mt-1 w-full" type="number" value={limite} onChange={(e) => setLimite(Number(e.target.value))} />
                        </label>
                    </div>
                </div>
            </div>

            <div className="v-card">
                <button onClick={updatePrices} className="v-btn v-btn--primary" >
                    Guardar cambios
                </button>
                <p className="v-caption">Los valores se actualizan cada mes según CREG. Revisa tu factura de Enel para confirmar.</p>
            </div>
        </>
    )
}
