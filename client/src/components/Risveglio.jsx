import { useEffect, useRef, useState } from 'react';
import { API, SERVER } from '../api';

// Prima di mostrare il gestionale controlla che il server sia acceso.
// Sul piano gratuito di Render il server si mette in pausa quando nessuno lo usa e per riaccendersi
// può impiegare fino a un minuto: in quel tempo mostra il logo e un messaggio, invece di una pagina nera.
// Se il server risponde subito, la schermata non compare nemmeno.

const OGNI = 4000;          // ogni quanto riprova (ms)
const ATTESA_MAX = 180000;  // dopo 3 minuti smette e propone di riprovare
const RITARDO = 800;        // la schermata compare solo se il server non risponde entro questo tempo

async function serverAcceso() {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(`${API}/ping`, { cache: 'no-store', signal: ctrl.signal });
    return r.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

export default function Risveglio({ children }) {
  const [stato, setStato] = useState('controllo'); // controllo | attesa | pronto | errore
  const [secondi, setSecondi] = useState(0);
  const [tentativo, setTentativo] = useState(0);
  const inizio = useRef(0);

  useEffect(() => {
    let finito = false;
    inizio.current = Date.now();
    setSecondi(0);
    const mostra = setTimeout(() => !finito && setStato('attesa'), RITARDO);
    const orologio = setInterval(() => setSecondi(Math.floor((Date.now() - inizio.current) / 1000)), 1000);

    // Se il gestionale è pubblicato a parte e il server non risponde, lo apre anche "come un browser"
    // (riquadro invisibile): è il modo più sicuro per far ripartire un servizio gratuito di Render.
    let riquadro = null;
    const sveglia = () => {
      if (!SERVER || riquadro) return;
      riquadro = document.createElement('iframe');
      riquadro.src = SERVER + '/';
      riquadro.title = 'Avvio del server';
      riquadro.setAttribute('aria-hidden', 'true');
      riquadro.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
      document.body.appendChild(riquadro);
    };

    (async () => {
      while (!finito) {
        if (await serverAcceso()) { finito = true; riquadro?.remove(); setStato('pronto'); break; }
        sveglia();
        if (Date.now() - inizio.current > ATTESA_MAX) { finito = true; setStato('errore'); break; }
        await new Promise((r) => setTimeout(r, OGNI));
      }
    })();

    return () => { finito = true; clearTimeout(mostra); clearInterval(orologio); riquadro?.remove(); };
  }, [tentativo]);

  if (stato === 'pronto') return children;
  if (stato === 'controllo') return null; // per meno di un secondo: niente schermata se il server è già acceso

  const lungo = secondi >= 70;
  return (
    <div className="risveglio" role="status" aria-live="polite">
      <img src="/logo.png" alt="" className="risveglio-logo" />
      <h1>ACR Parrocchia Sant'Achille</h1>
      {stato === 'errore' ? (
        <>
          <p className="risveglio-testo">Il server non ha risposto.</p>
          <p className="risveglio-nota">Controlla la connessione e riprova tra qualche istante.</p>
          <button className="primary" onClick={() => { setStato('attesa'); setTentativo((n) => n + 1); }}>Riprova</button>
        </>
      ) : (
        <>
          <div className="risveglio-cerchio" aria-hidden="true" />
          <p className="risveglio-testo">Caricamento del server…</p>
          <p className="risveglio-nota">
            {lungo
              ? 'Ci sta mettendo più del solito, ancora un momento…'
              : 'Il server era in pausa e si sta riaccendendo: può volerci fino a un minuto. Non chiudere la pagina.'}
          </p>
          <div className="risveglio-barra" aria-hidden="true"><i style={{ width: `${Math.min(100, (secondi / 60) * 100)}%` }} /></div>
          <small className="risveglio-tempo">{secondi} s</small>
        </>
      )}
    </div>
  );
}
