import React, { useState } from 'react';
import { catalogPhotoStyle } from './photoFrame.js';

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

export { Gallery };
