import React, { useContext } from 'react';
import { Stock } from '../stock/StockProvider.jsx';
import { instagram } from '../siteContent.js';
import { Section, WhatsApp } from '../components/ui.jsx';

function Contact() {
  const {data} = useContext(Stock);
  return <Section title="Contacto" className="contact"><div className="actions"><WhatsApp message="Hola, quisiera hacer una consulta.">Escribir por WhatsApp</WhatsApp>
    {data?.email && <a className="button light" href={'mailto:'+data.email}>Escribir por correo</a>}
    <a className="button light" href={instagram}>Instagram @rr_luxcars</a>
  </div></Section>;
}

export { Contact };
