import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { normalizeText } from '../../inventory.js';
import { Availability, EmptyStock, Section } from '../components/ui.jsx';
import { Cards } from '../components/Cards.jsx';

const recent = car => car.date > 0 && car.date <= Date.now() && Date.now() - car.date < 30 * 86400000;
const sortOptions = [['','Más recientes'],['low','Menor precio'],['high','Mayor precio'],['km','Menor kilometraje'],['year','Año más reciente']];
const filters = [['brand','Marca'],['model','Modelo'],['currency','Moneda'],['transmission','Transmisión'],['fuel','Combustible'],['condition','Condición']];
const ranges = [['yearMin','Año desde','year',1],['yearMax','Año hasta','year',-1],['priceMin','Precio mín.','price',1],['priceMax','Precio máx.','price',-1],['kmMax','Kilómetros hasta','km',-1]];
function Catalog() {
  return <div className="lux-catalog"><Section title="Encontrá tu próximo auto." eyebrow="Nuestro catálogo" className="catalog"><Availability>{cars=><CatalogResults cars={cars}/>}</Availability></Section></div>;
}
function CatalogResults({cars}) {
  const [params,setParams] = useSearchParams();
  const [expanded, setExpanded] = useState(() =>
    typeof window === 'undefined' || window.matchMedia('(min-width: 761px)').matches,
  );
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 761px)');
    const sync = () => setExpanded(desktop.matches);
    desktop.addEventListener('change', sync);
    return () => desktop.removeEventListener('change', sync);
  }, []);
  const current = key => params.get(key) || '';
  const change = (key,value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key,value); else next.delete(key);
    if (key === 'brand') next.delete('model');
    if (key === 'currency') {next.delete('priceMin');next.delete('priceMax');}
    setParams(next,{replace:true});
  };
  const state = current('stock');
  const order = current('orden');
  const terms = normalizeText(current('q')).trim().split(/\s+/);
  const selected = cars.filter(car=>{
    if (state==='used' && car.condition!=='Usado' || state==='new' && car.condition!=='0 km' || state==='recent' && !recent(car)) return false;
    const text = normalizeText([car.name,car.brand,car.model,car.version,car.year].join(' '));
    return terms.every(term=>text.includes(term))
      && filters.every(([key])=>!current(key)||current(key)===car[key])
      && ranges.every(([key,,attr,sign])=>!current(key)||(attr==='price'&&!current('currency'))||(car[attr]!==null&&(attr!=='price'||car.price>0)&&car[attr]*sign>=Number(current(key))*sign));
  }).sort((a,b)=>{
    if (order==='km') return (a.km??Infinity)-(b.km??Infinity);
    if (order==='year') return (b.year??0)-(a.year??0);
    if (order==='low'||order==='high') {
      const priced = bCar => bCar.price>0 && ['USD','ARS'].includes(bCar.currency);
      if (!priced(a)||!priced(b)) return Number(priced(b))-Number(priced(a))||b.date-a.date;
      return a.currency.localeCompare(b.currency)||(order==='low'?a.price-b.price:b.price-a.price);
    }
    return b.date-a.date;
  });
  const back = '/vehiculos' + (params.size ? '?' + params : '');
  return <div className="catalog-layout">
    <details open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary>Filtros y orden</summary><div id="filter-fields">
        {filters.map(([key,label])=>{
          const source = key==='model' && current('brand') ? cars.filter(c=>c.brand===current('brand')) : cars;
          const values = [...new Set(source.map(c=>c[key]).filter(Boolean))].sort();
          return (values.length || key === 'brand' || key === 'currency') ? <label key={key}>{label}<select value={current(key)} onChange={e=>change(key,e.target.value)}><option value="">Todos</option>{values.map(value=><option key={value}>{value}</option>)}</select></label> : null;
        })}
        {ranges.map(([key,label,attr])=>cars.some(car=>car[attr]!==null) && <label key={key}>{label}<input type="number" min="0" value={current(key)} disabled={attr==='price'&&!current('currency')} onChange={e=>change(key,e.target.value)}/></label>)}
        {!current('currency') && <p className="hint">Elegí una moneda para filtrar por precio.</p>}
        <label>Ordenar<select value={order} onChange={e=>change('orden',e.target.value)}>{sortOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      </div>
      <button className="text-link clear-filters" onClick={()=>setParams({}, {replace:true})}>Limpiar filtros</button>
    </details>
    <div className="results">
      <div className="catalog-search">
        <label><span className="sr">Buscar vehículo</span><input type="search" value={current('q')} onChange={e=>change('q',e.target.value)} placeholder="Buscar marca, modelo o versión…"/></label>
      </div>
      <div className="tabs">{[['','Todos'],...(cars.some(c=>c.condition==='Usado')?[['used','Usados']]:[]),...(cars.some(c=>c.condition==='0 km')?[['new','0 km']]:[]),['recent','Últimos ingresos']].map(([value,label])=><button type="button" aria-pressed={state===value} key={value} onClick={()=>change('stock',value)}>{label}</button>)}</div>

      <p id="count" className="muted" aria-live="polite">{selected.length} {selected.length===1?'vehículo encontrado':'vehículos encontrados'}{['low','high'].includes(order)&&!current('currency')?' · Precios agrupados por moneda':''}</p>
      <div className="active">{[...params].filter(([key])=>!['stock','orden'].includes(key)).map(([key,value])=><button type="button" key={key} aria-label={'Quitar '+value} onClick={()=>change(key,'')}>{value} ×</button>)}</div>
      {selected.length ? <Cards cars={selected} back={back}/> : cars.length ? <p className="state">No hay vehículos que coincidan con estos filtros.</p> : <EmptyStock />}
    </div>
  </div>;
}

export { Catalog };
