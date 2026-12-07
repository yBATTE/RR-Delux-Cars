import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function Brand() {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <Link to="/" className="rr-brand" aria-label="RR LuxCars, inicio">
      {imageFailed
        ? <span className="rr-brand-fallback" aria-hidden="true">RR <strong>LuxCars</strong></span>
        : <span className="rr-brand-mark"><img src="/assets/rr-luxcars-logo.png" alt="" onError={() => setImageFailed(true)} /></span>}
    </Link>
  );
}

export { Brand };
