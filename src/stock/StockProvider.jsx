import React, { useEffect, useState, createContext } from 'react';
import { getStock } from '../../inventory.js';

const Stock = createContext(null);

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

export { Stock, StockProvider };
