import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { facts, price } from '../../inventory.js';
import { Gallery } from '../components/Gallery.jsx';
import { Availability, ButtonLink, Section, WhatsApp } from '../components/ui.jsx';
import { Cards } from '../components/Cards.jsx';

function Vehicle() {
  const {slug} = useParams();
  return <Availability>{cars=>{
    const car = cars.find(car=>car.slug===slug);
    return car ? <VehicleDetail key={car.slug} car={car} cars={cars}/> : <Section title="Vehículo no disponible"><ButtonLink to="/vehiculos">Volver al catálogo</ButtonLink></Section>;
  }}</Availability>;
}
function VehicleDetail({car,cars}) {
  const {state} = useLocation();
  const [copied,setCopied] = useState('');
  const href = window.location.href;
  const parameters = '?vehiculo='+encodeURIComponent(car.name);
  const specs = facts(car);
  useEffect(()=>{document.title = car.name+' | RR LuxCars';},[car.name]);
  const related = cars.filter(item=>item.slug!==car.slug).sort((a,b)=>Number(b.brand===car.brand)-Number(a.brand===car.brand)).slice(0,3);
  async function share() {
    try {
      if (navigator.share) await navigator.share({title:car.name,url:href});
      else {await navigator.clipboard.writeText(href);setCopied('Enlace copiado.');}
    } catch(error) { if (error.name!=='AbortError') setCopied(href); }
  }
  return <section className="shell section detail">
    <Link to={state?.back||'/vehiculos'} className="text-link">Volver a vehículos</Link>
    {car.demo && <p className="demo-note">Unidad de muestra · Datos ilustrativos</p>}
    <div className="detail-top"><Gallery car={car}/><div className="car-info"><h1>{car.name}</h1><p className="price">{price(car)}</p>
      <dl>{specs.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="detail-actions"><WhatsApp message={'Hola, me interesa '+car.name+'. '+href}>Consultar por WhatsApp</WhatsApp>
        <ButtonLink to={'/financiacion'+parameters}>Consultar financiación</ButtonLink>
        <ButtonLink to={'/vende-tu-auto'+parameters} style="light">Ofrecer mi auto en permuta</ButtonLink>
        <button className="text-link" onClick={share}>Compartir vehículo</button><span id="share-status" role="status">{copied}</span>
      </div>
    </div></div>
    {car.description && <div className="detail-copy"><section><h2>Descripción</h2><p className="description">{car.description}</p></section></div>}
    {related.length>0 && <><h2>También te puede interesar</h2><Cards cars={related} back={state?.back}/></>}
  </section>;
}

export { Vehicle };
