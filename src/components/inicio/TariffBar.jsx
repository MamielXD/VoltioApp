const TariffBar = ({ consumoEstimado, limiteSubsidio, tarifaPlena, diasFacturados, diasRestantes }) => {
  const pct = Math.min((consumoEstimado / limiteSubsidio) * 100, 100);
  const pctStr = pct.toFixed(1);

  return (
    <section>
    <p className="v-label mb-3">Tarifa y límite subsidiado</p>
  
    <div className="flex justify-between items-baseline mb-2">
      <span className="v-meta">Consumo actual: {diasFacturados - diasRestantes} días</span>
      <span className="v-meta">{consumoEstimado} / {limiteSubsidio} kWh</span>
    </div>
  
    <div className="v-tariff-track">
      <div
        className={`v-tariff-fill ${
          pct >= 80 && pct < 100 ? "v-tariff-fill--near" : ""
        } ${pct >= 100 ? "v-tariff-fill--over" : ""}`}
        style={{ width: `${pctStr}%` }}
      ></div>
    </div>
  
    <div className="flex justify-between mt-2">
      <span className="v-caption">0 kWh</span>
      <span className="v-caption">Tramo subsidiado</span>
      <span className="v-caption">{limiteSubsidio} kWh</span>
    </div>
  
    {pct >= 80 && pct < 100 && (
      <p className="v-tariff-warn mt-3">
        Al ritmo actual superarás los {limiteSubsidio} kWh — el exceso se factura a ${tarifaPlena}/kWh.
      </p>
    )}
    {pct >= 100 && (
      <p className="v-tariff-warn v-tariff-warn--critical mt-3">
        Ya superaste el tramo subsidiado — el exceso se factura a ${tarifaPlena}/kWh.
      </p>
    )}
  </section>
  )
}

export default TariffBar





