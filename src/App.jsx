import React, { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { pageSeo } from '../seo/pages.js';
import { nav } from './siteContent.js';
import { ButtonLink, Section } from './components/ui.jsx';
import { Brand } from './components/SiteBrand.jsx';
import { Footer } from './components/Footer.jsx';
import { useScrollReveal } from './hooks/useScrollReveal.js';
import { Home } from './pages/Home.jsx';
import { Catalog } from './pages/Catalog.jsx';
import { Vehicle } from './pages/Vehicle.jsx';
import { Lead } from './pages/Lead.jsx';
import { Services } from './pages/Services.jsx';
import { Contact } from './pages/Contact.jsx';

function App() {
  const [menu,setMenu] = useState(false);
  const {pathname,hash} = useLocation();
  useScrollReveal(pathname);
  useEffect(() => {
    setMenu(false);
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0,0);
    if (!pathname.startsWith('/vehiculos/')) document.title = pageSeo[pathname]?.[0] || 'Página no disponible | RR LuxCars';
  },[pathname,hash]);
  return <>
    <a className="skip" href="#content">Ir al contenido</a>
    <header className="site-header" id="inicio-pagina"><div className="shell header-inner">
      <Brand />
      <button className="menu" aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>Menú</button>
      <nav id="navigation" aria-label="Principal">{nav.map(([path,title])=><NavLink key={path} to={path} end={path==='/'} className="nav-link">{title}</NavLink>)}</nav>
      <ButtonLink to="/contacto" style="outline header-cta">Hablemos <span aria-hidden="true">↗</span></ButtonLink>
    </div></header>
    <main id="content"><Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/vehiculos" element={<Catalog/>}/>
      <Route path="/vehiculos/:slug" element={<Vehicle/>}/>
      <Route path="/vende-tu-auto" element={<Lead key="trade"/>}/>
      <Route path="/financiacion" element={<Lead key="finance" finance/>}/>
      <Route path="/servicios" element={<Services/>}/>
      <Route path="/contacto" element={<Contact/>}/>
      <Route path="*" element={<Section title="Página no disponible"><ButtonLink to="/vehiculos">Volver al catálogo</ButtonLink></Section>}/>
    </Routes></main>
    <Footer />
  </>;
}

export { App };
