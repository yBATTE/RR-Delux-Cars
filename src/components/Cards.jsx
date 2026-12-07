import React from 'react';
import { Link } from 'react-router-dom';
import { carPath, facts, price } from '../../inventory.js';
import { catalogPhotoStyle } from './photoFrame.js';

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

export { Cards };
