import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Stock } from '../stock/StockProvider.jsx';
import { Brand } from './SiteBrand.jsx';
import { ButtonLink } from './ui.jsx';
import { nav, instagram } from '../siteContent.js';

function Footer() {
  const { data } = useContext(Stock);
  return (
    <footer className="site-footer lux-footer">
      <div className="lux-footer-band">
        <div className="shell footer-cta" data-reveal>
          <div>
            <h2>¿Pensando en cambiar tu auto?</h2>
            <p>Pedí una cotización para venderlo o entregarlo en permuta.</p>
          </div>
          <ButtonLink to="/vende-tu-auto" style="gold">Cotizá tu auto <span aria-hidden="true">↗</span></ButtonLink>
        </div>
      </div>
      <div className="shell">
        <div className="footer-columns">
          <div className="footer-identity">
            <Brand />
            <p>Luxury &amp; Performance Cars</p>
          </div>
          <nav aria-label="Navegación del pie">
            <h3>Explorá</h3>
            <ul>{nav.map(([path, title]) => <li key={path}><Link to={path}>{title}</Link></li>)}</ul>
          </nav>
          <div>
            <h3>Conectemos</h3>
            <ul>
              {data?.phone && <li><a href={'https://wa.me/' + data.phone}>WhatsApp</a></li>}
              {data?.email && <li><a href={'mailto:' + data.email}>{data.email}</a></li>}
              <li><a href={instagram}>@rr_luxcars <span aria-hidden="true">↗</span></a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} RR LuxCars</small>
          <a className="footer-credit" href="https://lbcodeworks.com.ar/">
            <img src="/assets/lb-codeworks.png" alt="" width="58" height="58" loading="lazy" />
            <span>Desarrollado por <strong>LB CodeWorks</strong></span>
          </a>
          <a href="#inicio-pagina">Volver arriba <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
