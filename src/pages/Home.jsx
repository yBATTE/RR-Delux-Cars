import React from 'react';
import { Link } from 'react-router-dom';
import { instagram, services } from '../siteContent.js';
import { Availability, ButtonLink, EmptyStock } from '../components/ui.jsx';
import { Cards } from '../components/Cards.jsx';

const heroImage = 'https://res.cloudinary.com/du8auncx0/image/upload/f_auto,q_auto,w_1800/v1796310516/empresas/rr-delux-cars/ufkjxa92hosesfl15r3n.jpg';

function Home() {
  return <div className="lux-home">
    <section className="lux-hero">
      <img className="lux-hero-image" src={heroImage} alt="" fetchPriority="high" />
      <div className="shell lux-hero-inner">
        <div className="lux-hero-copy">
          <h1>Luxury &amp;<br /> Performance<br /> <em>Cars</em></h1>
          <p>Encontrá tu próximo auto acá.</p>
          <div className="actions">
            <ButtonLink to="/vehiculos" style="gold">Ver vehículos <span aria-hidden="true">↗</span></ButtonLink>
            <ButtonLink to="/vende-tu-auto" style="outline">Cotizá tu auto <span aria-hidden="true">↗</span></ButtonLink>
          </div>
        </div>
        <a className="lux-hero-social" href={instagram}>@rr_luxcars <span aria-hidden="true">↗</span></a>
      </div>
    </section>

    <nav className="lux-quick" aria-label="Accesos rápidos">
      <div className="shell">{services.slice(0, 3).map(([title, , path]) => (
        <Link to={path} key={path}>{title} <span aria-hidden="true">↗</span></Link>
      ))}</div>
    </nav>

    <section className="shell section home-stock">
      <div className="section-heading" data-reveal>
        <div><p className="eyebrow">Nuestro catálogo</p><h2>Últimos ingresos</h2></div>
        <Link to="/vehiculos" className="lux-link">Ver todos los vehículos <span aria-hidden="true">→</span></Link>
      </div>
      <Availability>{cars => cars.length
        ? <Cards cars={[...cars].sort((a,b) => b.date - a.date).slice(0,6)} />
        : <EmptyStock />}</Availability>
    </section>

    <section className="lux-services">
      <div className="shell section">
        <h2 data-reveal>Servicios para tu auto</h2>
        <div className="service-grid">
          {services.slice(3).map(([title, body, path]) => (
            <Link className="service-card" data-reveal key={path} to={path}>
              <h3>{title}</h3><p>{body}</p><span className="service-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  </div>;
}

export { Home };
