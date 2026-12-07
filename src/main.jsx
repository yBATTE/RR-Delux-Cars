import React, { useEffect, useState, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { carPath, facts, getStock, normalizeText, officialLogo, price } from '../inventory.js';
import './site.css';

const nav = [['/','Inicio'],['/vehiculos','Vehículos'],['/vende-tu-auto','Vendé tu auto'],['/financiacion','Financiación'],['/servicios','Servicios'],['/contacto','Contacto']];
const services = [
  ['Usados y 0 km','Explorá el catálogo.','/vehiculos'],
  ['Permutas','Consultá por entregar tu auto como parte de pago.','/vende-tu-auto'],
  ['Financiación','Consultá por el vehículo que te interesa.','/financiacion'],
  ['Detailing','Pedí un presupuesto para el cuidado de tu auto.','/servicios#detailing'],
  ['Chapa y pintura','Consultá por trabajos de chapa y pintura.','/servicios#chapa'],
];
const Stock = createContext(null);
const recent = car => car.date > 0 && car.date <= Date.now() && Date.now() - car.date < 30 * 86400000;

function StockProvider({children}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({data:null, error:false});
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort('timeout'),10000);
    let current = true;
    setState({data:null,error:false});
    getStock(controller.signal).then(data => { if (current) setState({data,error:false}); })
      .catch(() => { if (current) setState({data:null,error:true}); })
      .finally(()=>clearTimeout(timeout));
    return () => { current = false; clearTimeout(timeout); controller.abort(); };
  }, [attempt]);
  return <Stock.Provider value={{...state, retry:()=>setAttempt(i=>i+1)}}>{children}</Stock.Provider>;
}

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

function Layout() {
  const {data} = useContext(Stock);
  const [menu,setMenu] = useState(false);
  const {pathname,hash} = useLocation();
  useEffect(() => {
    setMenu(false);
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0,0);
    if (!pathname.startsWith('/vehiculos/')) document.title = (nav.find(([path])=>path===pathname)?.[1] || 'Inicio') + ' | RR Delux Cars';
  },[pathname,hash]);
  return <>
    <a className="skip" href="#content">Ir al contenido</a>
    <header><div className="shell header-inner">
      <Link to="/" className="brand" aria-label="RR Delux Cars, inicio"><img src={data?.logo || officialLogo} alt="RR Delux Cars" /></Link>
      <button className="menu" aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>Menú</button>
      <nav id="navigation" aria-label="Principal">{nav.map(([path,title])=><NavLink key={path} to={path} end={path==='/'} className="nav-link">{title}</NavLink>)}</nav>
      <ButtonLink to="/vende-tu-auto" style="gold header-cta">Cotizá tu auto</ButtonLink>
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
    <footer><div className="shell footer-grid"><strong>RR Delux Cars</strong><p>Tu auto, en las mejores manos.</p><Link className="footer-link" to="/contacto">Contacto</Link></div></footer>
  </>;
}

function catalogPhotoStyle(frame) {
  if (!frame) return undefined;
  const position = `${frame.x}% ${frame.y}%`;
  return { objectFit: frame.fit, objectPosition: position, transformOrigin: position, transform: `scale(${frame.zoom})` };
}
function Cards({cars, back}) {
  return <div className="grid">{cars.map(car=><article className="card" key={car.slug}>
    <Link to={carPath(car)} state={back ? {back} : null}>
      <div className="card-photo" style={car.catalogPhotoProfile && { aspectRatio: car.catalogPhotoProfile.aspectRatio, backgroundColor: car.catalogPhotoProfile.backgroundColor }}>{car.photos[0] ? <img style={catalogPhotoStyle(car.catalogFrame)} src={car.photos[0]} alt={car.name} loading="lazy"/> : <span>Foto pendiente</span>}</div>
      <div className="card-copy">
        {car.demo && <p className="demo-label">Unidad de muestra</p>}
        <h3>{[car.brand,car.model].filter(Boolean).join(' ') || car.name}</h3>
        {car.version && <p className="version">{car.version}</p>}
        <div className="spec">{facts(car).slice(0,4).map(([label,value])=><span key={label}>{value}</span>)}</div>
        <strong>{price(car)}</strong><span className="button card-button">Ver detalle</span>
      </div>
    </Link>
  </article>)}</div>;
}
function Home() {
  return <>
    <section className="hero"><div className="shell hero-inner">
      <div className="hero-copy">
      <p className="eyebrow">Exclusividad · Potencia · Estilo</p><h1>Encontrá tu<br/> próximo vehículo.</h1>
      <p>Usados y 0 km, permutas y financiación.</p>
      <div className="actions"><ButtonLink to="/vehiculos" style="gold">Ver vehículos</ButtonLink><ButtonLink to="/vende-tu-auto" style="outline">Cotizá tu auto</ButtonLink></div>
      </div>
      <div className="hero-photo"><img src="https://res.cloudinary.com/du8auncx0/image/upload/f_auto,q_auto,w_1200/v1796310516/empresas/rr-delux-cars/ufkjxa92hosesfl15r3n.jpg" alt="" fetchPriority="high"/></div>
    </div></section>
    <section className="shell section home-stock"><div className="section-heading"><h2>Últimos ingresos</h2><Link to="/vehiculos" className="text-link">Ver catálogo completo</Link></div>
      <Availability>{cars => cars.length ? <Cards cars={[...cars].sort((a,b)=>b.date-a.date).slice(0,6)}/> : <p className="state">No hay vehículos publicados.</p>}</Availability>
    </section>
    <section className="dark-section"><div className="shell section"><h2>Cómo podemos ayudarte</h2>
      <div className="service-grid">{services.map(([title,body,path])=><Link className="service-card" key={title} to={path}><h3>{title}</h3><p>{body}</p></Link>)}</div>
    </div></section>
  </>;
}

const sortOptions = [['','Más recientes'],['low','Menor precio'],['high','Mayor precio'],['km','Menor kilometraje'],['year','Año más reciente']];
const filters = [['brand','Marca'],['model','Modelo'],['currency','Moneda'],['transmission','Transmisión'],['fuel','Combustible'],['condition','Condición']];
const ranges = [['yearMin','Año desde','year',1],['yearMax','Año hasta','year',-1],['priceMin','Precio mín.','price',1],['priceMax','Precio máx.','price',-1],['kmMax','Kilómetros hasta','km',-1]];
function Catalog() {
  return <Section title="Vehículos disponibles" eyebrow="Stock" className="catalog"><Availability>{cars=><CatalogResults cars={cars}/>}</Availability></Section>;
}
function CatalogResults({cars}) {
  const [params,setParams] = useSearchParams();
  const [expanded,setExpanded] = useState(()=>!window.matchMedia('(max-width:760px)').matches);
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
    <details open={expanded} onToggle={event=>setExpanded(event.currentTarget.open)}>
      <summary>Filtros</summary><div id="filter-fields">
        {filters.map(([key,label])=>{
          const source = key==='model' && current('brand') ? cars.filter(c=>c.brand===current('brand')) : cars;
          const values = [...new Set(source.map(c=>c[key]).filter(Boolean))].sort();
          return values.length ? <label key={key}>{label}<select value={current(key)} onChange={e=>change(key,e.target.value)}><option value="">Todos</option>{values.map(value=><option key={value}>{value}</option>)}</select></label> : null;
        })}
        {ranges.map(([key,label,attr])=>cars.some(car=>car[attr]!==null) && <label key={key}>{label}<input type="number" min="0" value={current(key)} disabled={attr==='price'&&!current('currency')} onChange={e=>change(key,e.target.value)}/></label>)}
        {!current('currency') && <p className="hint">Elegí una moneda para filtrar por precio.</p>}
      </div>
      <button className="text-link clear-filters" onClick={()=>setParams({}, {replace:true})}>Limpiar filtros</button>
    </details>
    <div className="results">
      <div className="tabs">{[['','Todos'],...(cars.some(c=>c.condition==='Usado')?[['used','Usados']]:[]),...(cars.some(c=>c.condition==='0 km')?[['new','0 km']]:[]),['recent','Últimos ingresos']].map(([value,label])=><button type="button" aria-pressed={state===value} key={value} onClick={()=>change('stock',value)}>{label}</button>)}</div>
      <div className="search-row"><label><span className="sr">Buscar vehículo</span><input type="search" value={current('q')} onChange={e=>change('q',e.target.value)} placeholder="Buscar marca, modelo o año"/></label>
        <label><span className="sr">Ordenar</span><select value={order} onChange={e=>change('orden',e.target.value)}>{sortOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label></div>
      <p id="count" className="muted" aria-live="polite">{selected.length} {selected.length===1?'vehículo encontrado':'vehículos encontrados'}{['low','high'].includes(order)&&!current('currency')?' · Precios agrupados por moneda':''}</p>
      <div className="active">{[...params].filter(([key])=>!['stock','orden'].includes(key)).map(([key,value])=><button type="button" key={key} aria-label={'Quitar '+value} onClick={()=>change(key,'')}>{value} ×</button>)}</div>
      {selected.length ? <Cards cars={selected} back={back}/> : <p className="state">{cars.length?'No hay vehículos que coincidan con estos filtros.':'No hay vehículos publicados por el momento.'}</p>}
    </div>
  </div>;
}
function Gallery({car}) {
  const [index,setIndex] = useState(0);
  const [dialog,setDialog] = useState(null);
  const start = React.useRef(null);
  const photos = car.photos;
  const step = direction=>setIndex(i=>(i+direction+photos.length)%photos.length);
  const arrows = photos.length>1 && <><button className="previous" aria-label="Foto anterior" onClick={()=>step(-1)}>‹</button><button className="next" aria-label="Foto siguiente" onClick={()=>step(1)}>›</button></>;
  const keyboard = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key==='ArrowLeft'?-1:1);
  };
  const swipe = event => {
    const move = event.changedTouches[0].clientX - start.current;
    if (Math.abs(move)>40) step(move<0?1:-1);
  };
  if (!photos.length) return <div className="gallery">Foto pendiente</div>;
  const frame = car.photoFrames?.[photos[index]];
  const profile = car.catalogPhotoProfile;
  return <div>
    <div className="gallery" style={profile && { aspectRatio: profile.aspectRatio, backgroundColor: profile.backgroundColor }} onKeyDown={keyboard} onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={swipe}>
      <button className="gallery-image" onClick={()=>dialog?.showModal()} aria-label="Ampliar foto"><img style={catalogPhotoStyle(frame)} src={photos[index]} alt={car.name}/></button>
      {arrows}<span id="counter">{index+1} / {photos.length}</span>
    </div>
    {photos.length>1 && <div className="thumbs">{photos.map((photo,i)=><button key={photo} aria-label={'Foto '+(i+1)} aria-pressed={i===index} onClick={()=>setIndex(i)}><img src={photo} alt="" loading="lazy"/></button>)}</div>}
    <dialog className="fullscreen" ref={setDialog} onKeyDown={keyboard} onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={swipe}>
      <button className="close" onClick={()=>dialog?.close()}>Cerrar</button><img src={photos[index]} alt={car.name}/>{arrows}
    </dialog>
  </div>;
}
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
  useEffect(()=>{document.title = car.name+' | RR Delux Cars';},[car.name]);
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
    const opening = finance ? 'Hola, RR Delux Cars. Quisiera consultar por financiación.' :
      'Hola, RR Delux Cars. Quisiera cotizar mi auto para venderlo o entregarlo en permuta.';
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
    {!data?.phone && <p className="hint lead-hint">Elegí el contacto de RR Delux Cars en WhatsApp.</p>}
  </form></Section>;
}
function Services() {
  return <Section title="Tu auto, en las mejores manos" eyebrow="Servicios"><div className="services-detail">{services.slice(3).map(([title,body,path])=><article id={path.split('#')[1]} key={path}><div><h2>{title}</h2><p>{body}</p><WhatsApp message={'Hola, quisiera pedir presupuesto por '+title.toLowerCase()+'.'}>Solicitar presupuesto</WhatsApp></div></article>)}</div></Section>;
}
function Contact() {
  const {data} = useContext(Stock);
  return <Section title="Contacto" className="contact"><div className="actions"><WhatsApp message="Hola, quisiera hacer una consulta.">Escribir por WhatsApp</WhatsApp>
    {data?.email && <a className="button light" href={'mailto:'+data.email}>Escribir por correo</a>}
    {!data?.phone && !data?.email && <p className="state">Los datos de contacto estarán disponibles próximamente.</p>}
  </div></Section>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><StockProvider><Layout/></StockProvider></BrowserRouter>);
