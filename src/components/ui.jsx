import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { instagram } from '../siteContent.js';
import { Stock } from '../stock/StockProvider.jsx';

function ButtonLink({to, children, style=''}) {
  return <Link className={'button ' + style} to={to}>{children}</Link>;
}
function WhatsApp({children, message}) {
  const {data} = useContext(Stock);
  return data?.phone ? <a className="button gold" href={'https://wa.me/'+data.phone+'?text='+encodeURIComponent(message)}>{children}</a> : null;
}
function Section({title, eyebrow, children, className=''}) {
  return <section className={'shell section '+className}><div className="intro">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1></div>{children}</section>;
}
function Availability({children}) {
  const {data,error,retry} = useContext(Stock);
  if (error) return <p className="state" role="alert">No pudimos cargar el catálogo. <button className="text-link" onClick={retry}>Reintentar</button></p>;
  if (!data) return <p className="state" role="status">Cargando vehículos…</p>;
  return children(data.vehicles);
}

function EmptyStock() {
  return <div className="lux-empty">
    <h3>Por el momento no hay unidades publicadas.</h3>
    <a className="button outline" href={instagram}>Seguinos en Instagram <span aria-hidden="true">↗</span></a>
  </div>;
}

export { ButtonLink, WhatsApp, Section, Availability, EmptyStock };
