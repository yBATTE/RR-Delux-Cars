import React, { useContext, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Stock } from '../stock/StockProvider.jsx';
import { Section } from '../components/ui.jsx';

function Lead({finance=false}) {
  const {data} = useContext(Stock);
  const [query] = useSearchParams();
  const title = finance?'Consultá por financiación':'Vendé o permutá tu auto';
  const fields = finance ? [
    {label:'Vehículo de interés', placeholder:'Ej. Volkswagen Golf', required:true},
    {label:'Entrega inicial estimada', placeholder:'Ej. USD 5.000'},
  ] : [
    {label:'Marca y modelo', placeholder:'Ej. Volkswagen Golf', required:true},
    {label:'Año', placeholder:'Ej. 2018', type:'number', min:1900, max:new Date().getFullYear()+1, required:true},
    {label:'Kilometraje', placeholder:'Ej. 89000', type:'number', min:0, required:true},
    {label:'Versión', placeholder:'Ej. Highline 1.4 TSI'},
  ];
  const interest = query.get('vehiculo')||'';
  function submit(event) {
    event.preventDefault();
    const opening = finance ? 'Hola, RR LuxCars. Quisiera consultar por financiación.' :
      'Hola, RR LuxCars. Quisiera cotizar mi auto para venderlo o entregarlo en permuta.';
    const body = [opening, ...(!finance&&interest?['Vehículo de interés: '+interest]:[]),
      ...[...new FormData(event.currentTarget)].filter(([,value])=>value.trim()).map(([label,value])=>label+': '+value.trim()+(label==='Kilometraje'?' km':''))];
    window.location.href='https://wa.me/'+(data?.phone || '')+'?text='+encodeURIComponent(body.join('\n'));
  }
  return <Section title={title} className="form-page"><form id="lead" onSubmit={submit}>
    <p className="lead-intro">Completá los datos y abrí WhatsApp con tu consulta lista para enviar.</p>
    <div className="form-grid">
      {fields.map(({label,placeholder,required,type='text',min,max})=><label key={label}>{label}
        <input name={label} defaultValue={label==='Vehículo de interés'?interest:''}
          type={type} min={min} max={max} placeholder={placeholder} required={required}/>
      </label>)}
    </div>
    <label>Observaciones (opcional)<textarea rows="2" name="Observaciones"/></label>
    <button type="submit" className="button whatsapp-button">Continuar en WhatsApp</button>
    {!data?.phone && <p className="hint lead-hint">Elegí el contacto de RR LuxCars en WhatsApp.</p>}
  </form></Section>;
}

export { Lead };
