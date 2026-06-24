import { create } from "zustand"
import { persist } from "zustand/middleware";

export const useVoltioStore = create(
    persist(
        (set) => ({
            //Estado

            dispositivos: [
                { nombre: 'Ducha eléctrica', categoria: 'Baño', watts: 3600, horas: 0.5 },
                { nombre: 'Nevera', categoria: 'Cocina', watts: 110, horas: 12 },
                { nombre: 'Bombillo Sala', categoria: 'Sala', watts: 35, horas: 7 },
                { nombre: 'Television', categoria: 'Sala', watts: 45, horas: 6 },
            ],
            limiteSubsidio: 130,
            tarifaSubsidio: 507.331,
            tarifaPlena: 875.8926,
            cargoFijo: 37504,
            diasFacturados: 31,
            proximaLectura: '2026-07-18', // 18 de julio de 2026
            //Acciones

            setTarifas: (subsidio, plena, limite, fijo) =>
                set({ tarifaSubsidio: subsidio, tarifaPlena: plena, limiteSubsidio: limite, cargoFijo: fijo }),

            addDispositivo: (nombre, categoria, watts, horas) =>
                set((state) => ({
                    dispositivos: [...state.dispositivos, { nombre, categoria, watts, horas }],
                })),

            updateDispositivo: (index, kwh) =>
                set((state) => ({
                    dispositivos: state.dispositivos.map((d, i) =>
                        i === index ? { ...d, kwh } : d
                    ),
                })),

            removeDispositivo: (index) =>
                set((state) => ({
                    dispositivos: state.dispositivos.filter((_, i) => i !== index),
                })),
        }),
        {
            name: "voltio-storage"
        }
    )
)