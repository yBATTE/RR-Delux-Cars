import React from 'react';
import { services } from '../siteContent.js';
import { Section, WhatsApp } from '../components/ui.jsx';

function Services() {
  return <Section title="Tu auto, en las mejores manos" eyebrow="Servicios"><div className="services-detail">{services.slice(3).map(([title,body,path])=><article id={path.split('#')[1]} key={path}><div><h2>{title}</h2><p>{body}</p><WhatsApp message={'Hola, quisiera pedir presupuesto por '+title.toLowerCase()+'.'}>Solicitar presupuesto</WhatsApp></div></article>)}</div></Section>;
}

export { Services };
