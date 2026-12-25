/* testo per i confronti di ricerca e filtri: spazi e trattini "che non vanno a capo" diventano normali */
window.semplice = function (t) { return (t || '').replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2010\u2011]/g, '-').replace(/\s+/g, ' ').toLowerCase(); };

/* ==========================================================================
   MUSEO TATTILE STATALE OMERO — main.js
   1. Mega menu  2. Orario di oggi  3. Modalità di accessibilità salvate
   4. Comparsa delle sezioni allo scroll  5. Carosello che scorre da solo
   6. Novità che scorrono (desktop)  7. Foto della Mole in dissolvenza
   8. Pagine interne: moduli, schede, filtri, carrello, copia, audio, linea del tempo
   ========================================================================== */
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. MEGA MENU ---------- */
  var bottoni = document.querySelectorAll('.nav__voce[aria-controls]');
  var velo = document.querySelector('.velo');
  var barraVoci = document.querySelector('.nav__voci');   // con un menu aperto è rossa solo la voce aperta

  function chiudiTutto() {
    bottoni.forEach(function (b) {
      b.setAttribute('aria-expanded', 'false');
      var pannello = document.getElementById(b.getAttribute('aria-controls'));
      if (pannello) pannello.hidden = true;
    });
    if (barraVoci) barraVoci.classList.remove('con-menu-aperto');
    if (velo) velo.hidden = true;
  }

  bottoni.forEach(function (bottone) {
    bottone.addEventListener('click', function () {
      var aperto = bottone.getAttribute('aria-expanded') === 'true';
      chiudiTutto();
      if (!aperto) {
        bottone.setAttribute('aria-expanded', 'true');
        if (barraVoci) barraVoci.classList.add('con-menu-aperto');
        document.getElementById(bottone.getAttribute('aria-controls')).hidden = false;
        if (velo) velo.hidden = false;
      }
    });
  });

  if (velo) velo.addEventListener('click', chiudiTutto);

  // X in alto a sinistra: chiude e riporta il focus sulla voce del menu
  document.querySelectorAll('.mega .mega__chiudi').forEach(function (x) {
    x.addEventListener('click', function () {
      var pannello = x.closest('.mega');
      var voce = document.querySelector('[aria-controls="' + pannello.id + '"]');
      chiudiTutto();
      if (voce) voce.focus();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') chiudiTutto();
  });


  /* ---------- 2. ORARIO DI OGGI (home e Organizza la visita) ----------
     Lunedì chiuso · Mar–Sab 15–18 · Domenica e festivi 10–18 · venerdì dal 1° aprile al 31 ottobre dalle 14
     24, 25 e 31 dicembre chiuso · 1° gennaio 15–18 */
  var giorni = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  var FESTIVI = ['1-6', '4-25', '5-1', '6-2', '8-15', '11-1', '12-8', '12-26'];
  function orarioDi(d) {
    var mese = d.getMonth() + 1, data = mese + '-' + d.getDate(), g = d.getDay();
    if (data === '12-24' || data === '12-25' || data === '12-31') return null;
    if (data === '1-1') return [15, 18];
    if (g === 1) return null;
    if (g === 0 || FESTIVI.indexOf(data) > -1) return [10, 18];
    if (g === 5 && mese >= 4 && mese <= 10) return [14, 18];
    return [15, 18];
  }
  var oggi = new Date();
  var orario = orarioDi(oggi);
  var ora = oggi.getHours() + oggi.getMinutes() / 60;
  var giaChiuso = !orario || ora >= orario[1];

  // dopo la chiusura (o nei giorni di chiusura) si mostra il prossimo giorno di apertura
  var etichetta, mostrato, stato;
  if (giaChiuso) {
    var avanti = 0, prossimo;
    do { avanti++; prossimo = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + avanti); mostrato = orarioDi(prossimo); } while (!mostrato);
    var nome = giorni[prossimo.getDay()];
    etichetta = avanti === 1 ? 'Domani, ' + nome : nome.charAt(0).toUpperCase() + nome.slice(1);
    stato = 'Chiuso, riapre ' + (avanti === 1 ? 'domani' : nome) + ' alle ' + mostrato[0];
  } else {
    mostrato = orario;
    etichetta = 'Oggi, ' + giorni[oggi.getDay()];
    stato = ora < orario[0] ? 'Chiuso, apre oggi alle ' + orario[0] : 'Aperto ora, chiude alle ' + orario[1];
  }

  document.querySelectorAll('[data-oggi-giorno]').forEach(function (el) { el.textContent = etichetta; });
  document.querySelectorAll('[data-oggi-orario]').forEach(function (el) { el.textContent = mostrato[0] + ':00 – ' + mostrato[1] + ':00'; });
  document.querySelectorAll('[data-oggi-stato]').forEach(function (el) {
    el.textContent = stato;
    el.setAttribute('data-aperto', (!giaChiuso && ora >= orario[0]) ? 'si' : 'no');
  });


  /* ---------- 3. MODALITÀ DI ACCESSIBILITÀ ----------
     Salvate nel browser e applicate a <html> su tutte le pagine.
     I controlli hanno data-modalita="contrasto|testo|carattere"
     e data-valore="alto|grande|leggibile". */
  var radice = document.documentElement;
  var modalita = ['contrasto', 'testo', 'carattere'];

  function leggi(nome) {
    try { return localStorage.getItem('omero-' + nome); } catch (e) { return null; }
  }
  function scrivi(nome, valore) {
    try {
      if (valore) localStorage.setItem('omero-' + nome, valore);
      else localStorage.removeItem('omero-' + nome);
    } catch (e) { /* archivio non disponibile */ }
  }

  modalita.forEach(function (nome) {
    var v = leggi(nome);
    if (v) radice.setAttribute('data-' + nome, v);
  });

  // data-valore="" = Standard (spegne la modalità). Tutti i controlli dello stesso tipo restano allineati.
  function aggiornaControlli() {
    document.querySelectorAll('[data-modalita]').forEach(function (c) {
      var nome = c.getAttribute('data-modalita');
      var val = c.getAttribute('data-valore');
      var attuale = radice.getAttribute('data-' + nome) || '';
      c.setAttribute('aria-pressed', attuale === val ? 'true' : 'false');
    });
  }
  document.querySelectorAll('[data-modalita]').forEach(function (controllo) {
    controllo.addEventListener('click', function () {
      var nome = controllo.getAttribute('data-modalita');
      var valore = controllo.getAttribute('data-valore');
      var attivo = (radice.getAttribute('data-' + nome) || '') === valore;
      // un bottone "singolo" (con valore) già attivo si spegne; "Standard" spegne sempre
      var nuovo = (attivo || !valore) ? '' : valore;
      if (nuovo) radice.setAttribute('data-' + nome, nuovo); else radice.removeAttribute('data-' + nome);
      scrivi(nome, nuovo || null);
      aggiornaControlli();
    });
  });
  aggiornaControlli();

  /* ---------- 4. COMPARSA DELLE SEZIONI ALLO SCROLL ----------
     All'apertura si animano solo le sezioni sotto lo schermo: quelle già
     visibili restano ferme. Quando una sezione esce dallo schermo si
     "spegne", così tornando su (o giù) l'animazione riparte. */
  var menoMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Testi che entrano da sinistra, uno dopo l'altro
  var TESTI = 'h1, h2, h3, p, address, .sopratitolo, .link-azione, .link-bianco, .bottone, ' +
              '.statistiche li, .card-info, .modulo-newsletter, .footer__loghi, .footer__social, .footer__legale, ' +
              '.riga, .card-orizzontale, .card-grande, .tabella, .righe-doppie, .voce, .elenco-trattini, .riquadro, .opera, .prodotto, .indice';

  function preparaSezione(sezione) {
    if (sezione.classList.contains('rivela')) return;
    sezione.classList.add('rivela');
    var n = 0;
    sezione.querySelectorAll(TESTI).forEach(function (el) {
      if (el.closest('.entra') || el.closest('.scorrimento') || el.closest('.mega') || el.closest('[data-voce]') || el.closest('dialog') || el.closest('.modulo') || el.closest('.serpentina') || el.closest('.tappa') || el.closest('.cartello') || el.closest('[data-avvicina]') || el.closest('.citazione') || el.closest('[data-ingresso]')) return;
      el.classList.add('entra');
      if (el.closest('.text-center')) el.classList.add('entra--centro');
      el.style.setProperty('--ritardo', Math.min(n * 90, 720) + 'ms');
      n++;
    });
    // Foto che entrano da destra (es. eventi)
    sezione.querySelectorAll('.da-destra').forEach(function (el) {
      el.classList.add('entra', 'entra--destra');
      el.style.setProperty('--ritardo', '150ms');
    });
  }

  if (!menoMovimento && 'IntersectionObserver' in window) {
    var osservatore = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        var sezione = v.target;
        if (!v.isIntersecting) {
          // fuori dallo schermo: si prepara e si spegne (senza transizione)
          preparaSezione(sezione);
          sezione.classList.remove('visibile');
        } else if ((v.intersectionRatio >= 0.12 || v.intersectionRect.height >= 180) && sezione.classList.contains('rivela')) {
          // sezioni alte (es. linea del tempo): basta che se ne vedano 180px
          sezione.classList.add('visibile');
        }
      });
    }, { threshold: [0, 0.01, 0.03, 0.06, 0.12] });

    document.querySelectorAll('main > section, .footer').forEach(function (sezione) {
      if (sezione.hasAttribute('data-anima-sempre') || sezione.getBoundingClientRect().top > window.innerHeight) preparaSezione(sezione);
      osservatore.observe(sezione);
    });
  }


  /* ---------- 5. OPERE CHE SCORRONO ----------
     Le opere vengono duplicate per fare un giro continuo, nei due versi.
     Desktop: scorrono da sole e si possono sempre spostare a destra e a sinistra, anche con il mouse
     sopra un'opera: trackpad o rotella orizzontale, trascinamento, frecce. Dopo un gesto riposano un attimo.
     Telefono: si scorrono con il dito. */
  document.querySelectorAll('[data-carosello]').forEach(function (carosello) {
    var lista = carosello.querySelector('.scorrimento');
    if (!lista) return;

    var originali = Array.prototype.slice.call(lista.children);
    originali.forEach(function (voce) {
      var copia = voce.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('a, button').forEach(function (el) { el.setAttribute('tabindex', '-1'); });
      lista.appendChild(copia);
    });

    var PX_AL_SECONDO = 36;       // da solo
    var PX_SOPRA = 14;            // con il mouse sopra rallenta, ma non si blocca
    var RIPOSO = 2200;            // dopo un gesto aspetta prima di ripartire
    var velocita = 0, posizione = 0, spinta = 0, obiettivo = null;
    var sopra = false, fuoco = false, tocco = false, trascina = false, inVista = false;
    var ultimoGesto = -1e9, ultimo = null, giroCompleto = 0;
    // Desktop: la fila si sposta con transform (sub-pixel, fluido) invece che con scrollLeft (a scatti di 1 px)
    var fluido = window.matchMedia('(min-width: 992px) and (hover: hover)').matches;
    function misura() { giroCompleto = lista.children[originali.length].offsetLeft - lista.children[0].offsetLeft; }
    function disegna() {
      if (!giroCompleto) misura();
      if (!giroCompleto) return;
      var p = ((posizione % giroCompleto) + giroCompleto) % giroCompleto;
      lista.style.setProperty('--scorri', (-p).toFixed(2) + 'px');
    }
    function gesto() { ultimoGesto = performance.now(); velocita = 0; obiettivo = null; }

    if (fluido) {
      lista.classList.add('scorrimento--fluido');
      misura();
      window.addEventListener('resize', function () { misura(); disegna(); });

      // trackpad e rotella: il gesto orizzontale muove le opere, quello verticale la pagina
      lista.addEventListener('wheel', function (e) {
        var dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
        if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
        e.preventDefault();
        if (e.deltaMode === 1) dx *= 24;
        spinta = 0; gesto();
        posizione += dx;
        disegna();
      }, { passive: false });

      // trascinamento con il mouse
      var x0 = 0, p0 = 0, xPrima = 0, tPrima = 0, preso = false;
      lista.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch' || e.button !== 0) return;
        preso = true; trascina = false; x0 = xPrima = e.clientX; p0 = posizione; tPrima = e.timeStamp; spinta = 0; gesto();
      });
      window.addEventListener('pointermove', function (e) {
        if (!preso) return;
        var d = e.clientX - x0;
        if (!trascina && Math.abs(d) > 5) { trascina = true; lista.classList.add('trascina'); }
        if (!trascina) return;
        var dt = Math.max(1, e.timeStamp - tPrima);
        spinta = 0.7 * (-(e.clientX - xPrima) / dt * 1000) + 0.3 * spinta;
        xPrima = e.clientX; tPrima = e.timeStamp;
        posizione = p0 - d; gesto(); disegna();
      });
      window.addEventListener('pointerup', function (e) {
        if (!preso) return;
        preso = false;
        if (!trascina) return;
        if (e.timeStamp - tPrima > 80) spinta = 0;
        gesto();
        setTimeout(function () { trascina = false; lista.classList.remove('trascina'); }, 0);
      });
      window.addEventListener('pointercancel', function () { preso = trascina = false; lista.classList.remove('trascina'); });
      // un trascinamento non apre la scheda dell'opera
      lista.addEventListener('click', function (e) { if (trascina) { e.preventDefault(); e.stopPropagation(); } }, true);
      lista.addEventListener('dragstart', function (e) { e.preventDefault(); });

      // frecce
      carosello.querySelectorAll('[data-sposta]').forEach(function (b) {
        b.addEventListener('click', function () {
          var passo = lista.children[1].offsetLeft - lista.children[0].offsetLeft;
          var da = obiettivo === null ? posizione : obiettivo;
          gesto(); spinta = 0;
          obiettivo = (Math.round(da / passo) + parseInt(b.getAttribute('data-sposta'), 10)) * passo;
        });
      });

      lista.addEventListener('mouseenter', function () { sopra = true; });
      lista.addEventListener('mouseleave', function () { sopra = false; });
      // da tastiera: l'opera con il focus si porta in vista
      lista.addEventListener('focusin', function (e) {
        fuoco = e.target.matches(':focus-visible');
        lista.scrollLeft = 0;
        if (fuoco) { spinta = 0; obiettivo = e.target.closest('li').offsetLeft - lista.children[0].offsetLeft; }
      });
      lista.addEventListener('focusout', function () { fuoco = false; lista.scrollLeft = 0; });
    } else {
      lista.addEventListener('touchstart', function () { tocco = true; }, { passive: true });
      ['touchend', 'touchcancel'].forEach(function (ev) {
        lista.addEventListener(ev, function () { tocco = false; posizione = lista.scrollLeft; ultimoGesto = performance.now(); }, { passive: true });
      });
    }

    function giro(t) {
      if (ultimo === null) ultimo = t;
      var dt = Math.min(64, t - ultimo) / 1000;
      ultimo = t;
      var libero = inVista && !menoMovimento && !fuoco && !tocco && !preso && obiettivo === null && t - ultimoGesto > RIPOSO;
      var meta = libero ? (sopra ? PX_SOPRA : PX_AL_SECONDO) : 0;
      velocita += (meta - velocita) * Math.min(1, dt * 4);     // accelera e frena in circa mezzo secondo
      if (fluido) {
        if (obiettivo !== null) {                               // frecce e focus: arrivo morbido
          posizione += (obiettivo - posizione) * Math.min(1, dt * (menoMovimento ? 60 : 9));
          if (Math.abs(obiettivo - posizione) < 0.4) { posizione = obiettivo; obiettivo = null; ultimoGesto = t; }
          disegna();
        } else if (!preso && Math.abs(spinta) > 8) {            // inerzia dopo il trascinamento
          posizione += spinta * dt;
          spinta *= Math.pow(0.04, dt);
          ultimoGesto = t;
          disegna();
        } else if (velocita > 0.05) {
          posizione += velocita * dt;
          disegna();
        }
      } else if (velocita > 0.05) {
        var mezzo = lista.scrollWidth / 2;
        if (Math.abs(lista.scrollLeft - posizione) > 2) posizione = lista.scrollLeft; // scroll a mano
        posizione += velocita * dt;
        if (posizione >= mezzo) posizione -= mezzo;
        lista.scrollLeft = posizione;
      }
      window.requestAnimationFrame(giro);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (voci) { inVista = voci[0].isIntersecting; }).observe(carosello);
    } else {
      inVista = true;
    }
    window.requestAnimationFrame(giro);
  });

  /* ---------- 6. NOVITÀ SU DESKTOP: SCORRONO DA SOLE E SI SCORRONO A MANO ----------
     Gli eventi stanno in fila, uno per schermata, e girano senza fine. Ogni 5 secondi passa il successivo.
     A mano: trackpad o rotella orizzontale, trascinamento, frecce sulla foto, tastiera.
     Quando il gesto finisce l'evento più vicino si ferma sempre allineato alle colonne della pagina. */
  document.querySelectorAll('[data-novita]').forEach(function (sezione) {
    var pila = sezione.querySelector('.novita__pila');
    var voci = Array.prototype.slice.call(sezione.querySelectorAll('[data-voce]'));
    if (!pila || voci.length < 2) return;
    var n = voci.length, OGNI = 5000;
    var L = 0, posizione = 0, velocita = 0, meta = 0, attuale = -1;
    var inVista = false, preso = false, trascina = false, libero = false, fuoco = false;
    var ultimo = null, ultimoCambio = performance.now(), attesa, verso = 0;
    pila.classList.add('pronta');

    function misura() { L = voci[0].offsetWidth; }
    function modulo(x, m) { return ((x % m) + m) % m; }
    function disegna() {
      if (!L) return;
      voci.forEach(function (v, i) {
        var x = modulo(i * L - posizione + n * L / 2, n * L) - n * L / 2;
        v.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        v.style.visibility = Math.abs(x) < L - 1 ? 'visible' : 'hidden';
      });
      var ora = modulo(Math.round(posizione / L), n);
      if (ora !== attuale) {
        attuale = ora;
        voci.forEach(function (v, i) {
          v.setAttribute('aria-hidden', i === ora ? 'false' : 'true');
          v.querySelectorAll('a:not([aria-hidden="true"])').forEach(function (l) { if (i === ora) l.removeAttribute('tabindex'); else l.setAttribute('tabindex', '-1'); });
        });
      }
    }
    function vai(k) { libero = false; meta = k * L; ultimoCambio = performance.now(); }
    function indice() { return Math.round((libero ? posizione : meta) / L); }
    // fine del gesto: basta un sesto di pagina per passare all'evento accanto
    function aggancia() {
      if (!L) return;
      var k = posizione / L, giu = Math.floor(k), resto = k - giu;
      vai(verso > 0 ? (resto > 0.16 ? giu + 1 : giu) : verso < 0 ? (resto < 0.84 ? giu : giu + 1) : Math.round(k));
    }

    pila.addEventListener('wheel', function (e) {
      var dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;     // il gesto verticale muove la pagina
      e.preventDefault();
      if (e.deltaMode === 1) dx *= 24;
      libero = true; velocita = 0; verso = dx; posizione += dx; ultimoCambio = performance.now();
      disegna();
      clearTimeout(attesa); attesa = setTimeout(aggancia, 130);
    }, { passive: false });

    var x0 = 0, p0 = 0;
    pila.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button')) return;
      preso = true; trascina = false; x0 = e.clientX; p0 = posizione;
    });
    window.addEventListener('pointermove', function (e) {
      if (!preso) return;
      var d = e.clientX - x0;
      if (!trascina && Math.abs(d) > 5) { trascina = true; libero = true; velocita = 0; pila.classList.add('trascina'); }
      if (!trascina) return;
      posizione = p0 - d; verso = -d; ultimoCambio = performance.now();
      disegna();
    });
    function lascia() {
      if (!preso) return;
      preso = false;
      if (!trascina) return;
      aggancia();
      setTimeout(function () { trascina = false; pila.classList.remove('trascina'); }, 0);
    }
    window.addEventListener('pointerup', lascia);
    window.addEventListener('pointercancel', lascia);
    pila.addEventListener('click', function (e) { if (trascina) { e.preventDefault(); e.stopPropagation(); } }, true);
    pila.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var prima = sezione.querySelector('[data-precedente]'), dopo = sezione.querySelector('[data-successiva]');
    if (prima) prima.addEventListener('click', function () { vai(indice() - 1); });
    if (dopo) dopo.addEventListener('click', function () { vai(indice() + 1); });
    pila.addEventListener('focusin', function (e) { fuoco = e.target.matches(':focus-visible'); pila.scrollLeft = 0; });
    pila.addEventListener('focusout', function () { fuoco = false; ultimoCambio = performance.now(); });

    function giro(t) {
      if (!inVista) { ultimo = null; return; }
      var dt = ultimo === null ? 0 : Math.min(0.04, (t - ultimo) / 1000);
      ultimo = t;
      if (!L) misura();
      if (L) {
        if (!menoMovimento && !fuoco && !preso && !libero && t - ultimoCambio > OGNI) vai(indice() + 1);
        if (!libero && (Math.abs(meta - posizione) > 0.2 || Math.abs(velocita) > 1)) {
          if (menoMovimento) { posizione = meta; velocita = 0; }
          else {
            // molla senza rimbalzo: parte piano e arriva piano
            var K = 34;
            velocita += (K * (meta - posizione) - 2 * Math.sqrt(K) * velocita) * dt;
            posizione += velocita * dt;
          }
          disegna();
        } else if (!libero && posizione !== meta) { posizione = meta; velocita = 0; disegna(); }
      }
      window.requestAnimationFrame(giro);
    }
    window.addEventListener('resize', function () {
      var k = L ? Math.round(meta / L) : 0;
      misura(); meta = posizione = k * L; velocita = 0; libero = false;
      disegna();
    });
    misura(); disegna();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        var ora = e[0].isIntersecting;
        if (ora && !inVista) { inVista = true; ultimoCambio = performance.now(); window.requestAnimationFrame(giro); }
        inVista = ora;
      }, { threshold: 0.25 }).observe(pila);
    } else { inVista = true; window.requestAnimationFrame(giro); }
  });

  /* ---------- 7. FOTO IN DISSOLVENZA (Mole) ----------
     Ogni 3 secondi compare la foto successiva. Solo quando è sullo schermo. */
  document.querySelectorAll('[data-dissolvenza]').forEach(function (box) {
    var foto = Array.prototype.slice.call(box.querySelectorAll('img'));
    var credito = box.querySelector('.dissolvenza__credito');
    if (foto.length < 2) return;
    var n = 0;
    var inVista = false;
    foto.forEach(function (f) { f.loading = 'eager'; });  // tutte pronte prima del cambio

    function aggiornaCredito() {
      if (credito) credito.textContent = foto[n].getAttribute('data-credito') || '';
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { inVista = e[0].isIntersecting; }).observe(box);
    } else {
      inVista = true;
    }

    setInterval(function () {
      if (!inVista) return;
      foto[n].classList.remove('attiva');
      n = (n + 1) % foto.length;
      foto[n].classList.add('attiva');
      aggiornaCredito();
    }, 3000);

    aggiornaCredito();
  });

  /* ---------- 8. PAGINE INTERNE ---------- */

  // Avviso breve in basso (es. "IBAN copiato")
  function avviso(testo) {
    var a = document.createElement('div');
    a.className = 'avviso';
    a.setAttribute('role', 'status');
    a.textContent = testo;
    document.body.appendChild(a);
    setTimeout(function () { a.remove(); }, 2600);
  }

  // 8.1 Moduli: controllo dei campi e messaggio di conferma (il sito non invia dati)
  document.querySelectorAll('[data-modulo]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var esito = document.createElement('p');
      esito.className = 'modulo__esito';
      esito.setAttribute('role', 'status');
      esito.textContent = form.getAttribute('data-esito');
      form.replaceWith(esito);
    });
  });

  // 8.2 Schede (In corso / In programma / Passati)
  document.querySelectorAll('[data-schede]').forEach(function (gruppo) {
    var tab = gruppo.querySelectorAll('[role="tab"]');
    var voci = document.querySelectorAll(gruppo.getAttribute('data-schede'));
    tab.forEach(function (t) {
      t.addEventListener('click', function () {
        tab.forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
        var filtro = t.getAttribute('data-filtro');
        voci.forEach(function (v) {
          var mostra = filtro === 'tutti' || v.getAttribute('data-stato') === filtro;
          v.hidden = !mostra;
          v.classList.remove('appare');
          if (mostra) { void v.offsetWidth; v.classList.add('appare'); }
        });
      });
    });
  });

  // 8.3 Filtri e ricerca delle opere
  var griglia = document.querySelector('[data-opere]');
  if (griglia) {
    var opere = griglia.querySelectorAll('[data-opera]');
    var cerca = document.querySelector('#cerca');
    var conteggio = document.querySelector('[data-conteggio]');
    var vuoto = document.querySelector('[data-vuoto]');
    var altre = document.querySelector('[data-altre]');
    var PASSO = 24, mostrate = PASSO;
    function filtra(tieni) {
      if (tieni !== true) mostrate = PASSO;
      var testo = cerca ? semplice(cerca.value.trim()) : '';
      var percorso = (document.querySelector('input[name="percorso"]:checked') || {}).value || '';
      var tipologia = (document.querySelector('input[name="tipologia"]:checked') || {}).value || '';
      var n = 0, visti = 0;
      opere.forEach(function (o) {
        var ok = (!testo || semplice(o.textContent).indexOf(testo) > -1) &&
                 (!percorso || o.getAttribute('data-percorso') === percorso) &&
                 (!tipologia || o.getAttribute('data-tipologia') === tipologia);
        if (ok) n++;
        var vedi = ok && visti < mostrate;
        if (vedi) visti++;
        var era = !o.hidden;
        o.hidden = !vedi;
        if (vedi && !era) { o.classList.remove('appare'); void o.offsetWidth; o.classList.add('appare'); }
      });
      if (conteggio) conteggio.textContent = n + (n === 1 ? ' opera' : ' opere') + (percorso || tipologia || testo ? (n === 1 ? ' trovata' : ' trovate') : '');
      if (vuoto) vuoto.hidden = n > 0;
      if (altre) {
        altre.hidden = n <= visti;
        altre.textContent = 'Mostra altre opere (' + (n - visti) + ')';
      }
    }
    if (altre) altre.addEventListener('click', function () { mostrate += PASSO; filtra(true); });
    // Ordina: come nel museo (ordine originale) o alfabetico
    var originali = Array.prototype.slice.call(opere);
    document.querySelectorAll('input[name="ordine"]').forEach(function (r) {
      r.addEventListener('change', function () {
        var lista = originali.slice();
        var anno = function (o) { var v = o.getAttribute('data-anno'); return v === '' || v === null ? null : parseInt(v, 10); };
        if (r.value === 'az') {
          lista.sort(function (a, b) { return a.getAttribute('data-titolo').localeCompare(b.getAttribute('data-titolo'), 'it'); });
        } else if (r.value === 'recenti' || r.value === 'antiche') {
          var verso = r.value === 'recenti' ? -1 : 1;
          lista.sort(function (a, b) {
            var x = anno(a), y = anno(b);
            if (x === null && y === null) return 0;
            if (x === null) return 1;          // le opere senza data vanno in fondo
            if (y === null) return -1;
            return (x - y) * verso;
          });
        }
        lista.forEach(function (o) { griglia.appendChild(o); });
        opere = griglia.querySelectorAll('[data-opera]');
        filtra();
      });
    });
    filtra();
    if (cerca) cerca.addEventListener('input', filtra);
    document.querySelectorAll('input[name="percorso"], input[name="tipologia"]').forEach(function (i) {
      i.addEventListener('change', filtra);
    });
    filtra();
  }

  // 8.4 Carrello: sta nella sezione "NEGOZIO E CARRELLO" in fondo

  // 8.5 Copia negli appunti (IBAN)
  document.querySelectorAll('[data-copia]').forEach(function (b) {
    b.addEventListener('click', function () {
      var testo = b.getAttribute('data-copia');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(testo).then(function () { avviso('IBAN copiato'); });
      } else {
        avviso(testo);
      }
    });
  });

  // 8.6 Audiodescrizione: il browser legge ad alta voce il testo della pagina
  /* Lettore dell'audiodescrizione: la voce del browser legge la pagina.
     Al primo ascolto compare la barra con il pallino che avanza; si può mettere
     in pausa, riprendere o toccare la barra per spostarsi. */
  var VELOCITA = 14;   // caratteri al secondo, per stimare i tempi
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  document.querySelectorAll('[data-lettore]').forEach(function (box) {
    var b = box.querySelector('[data-leggi]');
    var barra = box.querySelector('.lettore__barra');
    var traccia = box.querySelector('.lettore__traccia');
    var trascorso = box.querySelector('[data-trascorso]');
    var mancante = box.querySelector('[data-mancante]');
    var titolo = b.querySelector('.audio__titolo');
    var cerchio = b.querySelector('.audio__cerchio');
    if (!('speechSynthesis' in window)) { b.disabled = true; titolo.textContent = 'Audio non disponibile in questo browser'; return; }
    var testo = '', inizio = 0, posizione = 0, stato = 'fermo', ultimo = 0, giro = null, gettone = 0;
    // durata stimata dal testo reale della pagina
    var fonte0 = document.getElementById(b.getAttribute('data-leggi')) || document.querySelector('main');
    testo = fonte0.innerText.replace(/\s+/g, ' ').trim();
    var durataEl = b.querySelector('.audio__durata');
    if (durataEl) durataEl.textContent = durataEl.textContent.split(' · ')[0] + ' · circa ' + Math.max(1, Math.round(testo.length / VELOCITA / 60)) + ' min';
    mancante.textContent = '-' + mmss(testo.length / VELOCITA);

    function totale() { return testo.length / VELOCITA; }
    function disegna() {
      var p = testo.length ? Math.min(1, posizione / testo.length) : 0;
      box.style.setProperty('--avanzamento', p);
      traccia.setAttribute('aria-valuenow', Math.round(p * 100));
      traccia.setAttribute('aria-valuetext', Math.round(p * 100) + '%, mancano ' + mmss(totale() * (1 - p)));
      trascorso.textContent = mmss(totale() * p);
      mancante.textContent = '-' + mmss(totale() * (1 - p));
    }
    function scorri(t) {   // tra una parola e l'altra il pallino avanza da solo
      if (stato !== 'parla') return;
      if (ultimo) posizione = Math.min(testo.length, posizione + (t - ultimo) / 1000 * VELOCITA);
      ultimo = t;
      disegna();
      giro = requestAnimationFrame(scorri);
    }
    function aspetto(s) {
      stato = s;
      b.setAttribute('aria-pressed', s === 'parla' ? 'true' : 'false');
      cerchio.textContent = s === 'parla' ? '❚❚' : '▶';
      titolo.textContent = s === 'parla' ? 'In ascolto, clicca per la pausa' : (s === 'pausa' ? 'In pausa, clicca per riprendere' : 'Clicca per ascoltare');
      box.classList.toggle('in-pausa', s === 'pausa');
    }
    function parlaDa(indice) {
      var mio = ++gettone;           // le voci vecchie, se finiscono dopo, non contano più
      window.speechSynthesis.cancel();
      while (indice > 0 && /\S/.test(testo[indice - 1])) indice--;
      inizio = indice; posizione = indice;
      var voce = new SpeechSynthesisUtterance(testo.slice(indice));
      voce.lang = 'it-IT';
      voce.onboundary = function (e) { if (mio === gettone) posizione = inizio + e.charIndex; };
      voce.onend = function () {
        if (mio !== gettone || stato !== 'parla') return;
        posizione = testo.length; disegna(); aspetto('fermo');
        setTimeout(function () { if (stato === 'fermo') { posizione = 0; disegna(); } }, 1200);
      };
      voce.onerror = function (e) {
        if (mio !== gettone || stato !== 'parla') return;
        if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
        aspetto('fermo');
        titolo.textContent = 'Audio non disponibile, riprova';
      };
      aspetto('parla'); ultimo = 0;
      setTimeout(function () { if (mio === gettone) window.speechSynthesis.speak(voce); }, 60);
      cancelAnimationFrame(giro); giro = requestAnimationFrame(scorri);
    }
    function pausa() {
      gettone++;                      // la voce in corso viene ignorata
      window.speechSynthesis.cancel();
      cancelAnimationFrame(giro);
      aspetto('pausa');
      disegna();
    }
    function apriBarra() {
      if (!barra.hidden) return;
      barra.hidden = false;
      void barra.offsetWidth;
      box.classList.add('aperto');
    }
    b.addEventListener('click', function () {
      if (!testo) {
        var fonte = document.getElementById(b.getAttribute('data-leggi')) || document.querySelector('main');
        testo = fonte.innerText.replace(/\s+/g, ' ').trim();
      }
      apriBarra();
      if (stato === 'parla') pausa();
      else parlaDa(posizione >= testo.length ? 0 : Math.floor(posizione));
      disegna();
    });
    function salta(p) {
      p = Math.max(0, Math.min(0.999, p));
      posizione = Math.floor(p * testo.length);
      if (stato === 'parla') parlaDa(posizione); else { if (stato === 'fermo') aspetto('pausa'); disegna(); }
    }
    traccia.addEventListener('click', function (e) {
      var r = traccia.getBoundingClientRect();
      salta((e.clientX - r.left) / r.width);
    });
    traccia.addEventListener('keydown', function (e) {
      var p = posizione / (testo.length || 1);
      if (e.key === 'ArrowRight') { e.preventDefault(); salta(p + 0.05); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); salta(p - 0.05); }
    });
    window.addEventListener('beforeunload', function () { window.speechSynthesis.cancel(); });
  });

  // 8.7 Linea del tempo: ogni anno apre la sua finestra
  document.querySelectorAll('[data-apri]').forEach(function (b) {
    var finestra = document.getElementById(b.getAttribute('data-apri'));
    if (!finestra || !finestra.showModal) return;
    b.addEventListener('click', function () { finestra.showModal(); });
    finestra.addEventListener('click', function (e) { if (e.target === finestra) finestra.close(); });
    finestra.querySelector('[data-chiudi]').addEventListener('click', function () { finestra.close(); });
  });


  /* ---------- 9. PAGINA "IL MUSEO": foto che si avvicina, linea del tempo, numeri ----------
     --p va da 0 a 1 in base a quanto si è scorso dentro l'elemento. */
  var avvicina = document.querySelector('[data-avvicina]');
  var linea = document.querySelector('[data-linea-tempo]');
  var citazione = document.querySelector('[data-citazione]');
  var largo = window.matchMedia('(min-width: 992px)');

  if (avvicina && menoMovimento) avvicina.classList.add('in-vista');
  if (citazione && menoMovimento) citazione.style.setProperty('--p', '1');
  if ((avvicina || linea || citazione) && !menoMovimento) {
    var inAttesa = false;
    function aggiorna() {
      inAttesa = false;
      if (avvicina) avvicina.classList.toggle('in-vista', avvicina.getBoundingClientRect().top < window.innerHeight * 0.75);
      if (linea) {
        // la punta della linea sta sempre a metà schermo: non si perde mai
        var rl = linea.getBoundingClientRect();
        var pl = (window.innerHeight * 0.55 - rl.top) / rl.height;
        linea.style.setProperty('--p', Math.max(0, Math.min(1, pl)).toFixed(4));
        linea.querySelectorAll('[data-tappa]').forEach(function (t) {
          t.classList.toggle('raggiunta', t.getBoundingClientRect().top + 50 < window.innerHeight * 0.55);
        });
      }
      if (citazione) {
        // da quando la citazione entra dal basso (90%) a quando arriva a metà schermo (45%)
        var r = citazione.getBoundingClientRect(), h = window.innerHeight;
        var pc = (h * 0.9 - r.top) / (h * 0.45);
        citazione.style.setProperty('--p', Math.max(0, Math.min(1, pc)).toFixed(3));
      }
    }
    window.addEventListener('scroll', function () {
      if (!inAttesa) { inAttesa = true; requestAnimationFrame(aggiorna); }
    }, { passive: true });
    window.addEventListener('resize', aggiorna);
    aggiorna();
  }

  /* Cartello "Vietato non toccare": si entra dentro al "non".
     Da fermo: la scritta cresce piano e alla fine il "non" si solleva e si scuote, poi si riparte. Invita a tirare su.
     Scorrendo: lo zoom parte dal primo pixel, segue il gesto in modo morbido e tiene il "non" al centro dello schermo. */
  if (avvicina && !menoMovimento) (function () {
    var titolo = avvicina.querySelector('.cartello__titolo'), non = avvicina.querySelector('.cartello__non'), fermo = titolo.parentElement;
    var touch = window.matchMedia('(hover: none)').matches;
    var CRESCITA = 3.4, RITORNO = 1.5, ATTESA = 1.7;     // secondi: quanto cresce, quanto torna, attesa dopo l'ingresso
    var AMPIEZZA = touch ? 0.13 : 0.10, ZOOM = touch ? 16 : 13;
    var p = 0, ultimo = null, attivo = false, daFermo = 0, dx = 0, dy = 0;

    function morbido(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function arrivo() {
      var r = avvicina.getBoundingClientRect(), alto = fermo.offsetHeight, testa = window.innerHeight - alto;
      return Math.max(0, Math.min(1, (testa - r.top) / Math.max(1, r.height - alto)));
    }
    function misura() {
      var t = titolo.style.transform; titolo.style.transform = 'none';
      var a = titolo.getBoundingClientRect(), n = non.getBoundingClientRect(), f = fermo.getBoundingClientRect();
      var x = n.left + n.width / 2, y = n.top + n.height / 2;
      titolo.style.transformOrigin = (x - a.left).toFixed(1) + 'px ' + (y - a.top).toFixed(1) + 'px';
      dx = f.left + f.width / 2 - x; dy = f.top + f.height / 2 - y;
      titolo.style.transform = t;
    }
    function disegna() {
      // respiro da fermo: conta solo finché non si è cominciato a scorrere
      var quanto = 1 - morbido(p / 0.10), t = daFermo - ATTESA, su = 0, scossa = 0;
      if (t > 0 && quanto > 0) {
        t %= CRESCITA + RITORNO;
        su = t < CRESCITA ? morbido(t / CRESCITA) : 1 - morbido((t - CRESCITA) / RITORNO);
        // negli ultimi momenti della crescita il "non" prova a staccarsi
        var k = (t - (CRESCITA - 1.1)) / 1.5;
        if (k > 0 && k < 1) scossa = Math.sin(k * Math.PI);
        var giro = scossa * Math.sin(k * Math.PI * 5) * 7;
        non.style.rotate = (giro * quanto).toFixed(2) + 'deg';
        non.style.translate = '0 ' + (-0.15 * scossa * quanto).toFixed(3) + 'em';
      } else { non.style.rotate = ''; non.style.translate = ''; }
      var z = Math.min(1, p / 0.92), scala = Math.exp(z * Math.log(ZOOM)) * (1 + AMPIEZZA * su * quanto);
      var c = morbido(z * 1.6);
      titolo.style.transform = 'translate3d(' + (dx * c).toFixed(1) + 'px,' + (dy * c - 10 * su * quanto).toFixed(1) + 'px,0) scale(' + scala.toFixed(4) + ')';
      avvicina.style.setProperty('--p', p.toFixed(4));
    }
    function giro(ora) {
      if (!attivo) { ultimo = null; return; }
      var dt = ultimo === null ? 0 : Math.min(0.05, (ora - ultimo) / 1000);
      ultimo = ora;
      var meta = arrivo();
      p += (meta - p) * (1 - Math.exp(-dt * (touch ? 18 : 8)));
      if (Math.abs(meta - p) < 0.0004) p = meta;
      daFermo = meta < 0.015 && avvicina.getBoundingClientRect().top < window.innerHeight * 0.5 ? daFermo + dt : (p > 0.1 ? 0 : daFermo);
      disegna();
      requestAnimationFrame(giro);
    }
    misura(); p = arrivo(); disegna();
    window.addEventListener('resize', function () { misura(); disegna(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { misura(); disegna(); });
    new IntersectionObserver(function (v) {
      var ora = v[0].isIntersecting;
      if (ora && !attivo) { attivo = true; misura(); requestAnimationFrame(giro); }
      if (!ora && attivo) { daFermo = 0; p = arrivo(); disegna(); }
      attivo = ora;
    }).observe(avvicina);
  })();

  if (linea && 'IntersectionObserver' in window) {
    if (!menoMovimento) linea.classList.add('js-tappe');
    var osservaTappe = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        var t = v.target;
        if (v.isIntersecting) t.classList.add('in-vista');
        else if (v.boundingClientRect.top > 0) t.classList.remove('in-vista');  // riparte tornando su
        // la tappa è "raggiunta" quando la sua cima supera il 60% dello schermo
      });
    }, { threshold: [0, 0.2, 0.5, 0.8, 1], rootMargin: '0px 0px -15% 0px' });
    linea.querySelectorAll('[data-tappa]').forEach(function (t) { osservaTappe.observe(t); });
  }

  // Numeri che contano uno dopo l'altro: ognuno parte bianco e diventa rosso
  document.querySelectorAll('[data-conta-sequenza]').forEach(function (lista) {
    var numeri = Array.prototype.slice.call(lista.querySelectorAll('[data-conta]'));
    if (menoMovimento || !('IntersectionObserver' in window)) { lista.classList.add('contati'); return; }
    var DURATA = 1400, timer = [];
    function formatta(v, el) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (el.getAttribute('data-dopo') || ''); }
    function azzera() {
      timer.forEach(clearTimeout); timer = [];
      numeri.forEach(function (el) { el.classList.remove('contato'); el.textContent = formatta(0, el); });
    }
    function conta(el) {
      var fine = parseInt(el.getAttribute('data-conta'), 10), t0 = null;
      el.classList.add('contato');
      function passo(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / DURATA);
        el.textContent = formatta(Math.round(fine * (1 - Math.pow(1 - k, 3))), el);
        if (k < 1) requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    }
    azzera();
    new IntersectionObserver(function (v) {
      if (!v[0].isIntersecting) { azzera(); return; }
      if (timer.length) return;
      numeri.forEach(function (el) { timer.push(setTimeout(function () { conta(el); }, 250)); });
    }, { threshold: 0.5 }).observe(lista);
  });

  /* ---------- 10. HEADER: RICERCA NEL SITO E PANNELLO ACCESSIBILITÀ ---------- */
  var apriRicerca = document.querySelector('[data-apri-ricerca]');
  var ricerca = document.getElementById('ricerca');
  var apriA11y = document.querySelector('[data-apri-accessibilita]');
  var pannelloA11y = document.getElementById('pannello-accessibilita');
  var headerEl = document.querySelector('.header');

  function chiudiA11y(rimettiFocus) {
    if (!pannelloA11y || pannelloA11y.hidden) return;
    pannelloA11y.classList.remove('aperto');
    apriA11y.setAttribute('aria-expanded', 'false');
    setTimeout(function () { pannelloA11y.hidden = true; }, 250);
    if (rimettiFocus) apriA11y.focus();
  }
  if (apriA11y && pannelloA11y) {
    apriA11y.addEventListener('click', function () {
      if (!pannelloA11y.hidden) { chiudiA11y(); return; }
      chiudiRicerca();
      pannelloA11y.hidden = false;
      void pannelloA11y.offsetWidth;
      pannelloA11y.classList.add('aperto');
      apriA11y.setAttribute('aria-expanded', 'true');
      var primo = pannelloA11y.querySelector('button[aria-pressed="true"]') || pannelloA11y.querySelector('button');
      if (primo) primo.focus();
    });
    pannelloA11y.querySelector('[data-chiudi-accessibilita]').addEventListener('click', function () { chiudiA11y(true); });
    var en = pannelloA11y.querySelector('[data-lingua="en"]');
    if (en) en.addEventListener('click', function () { avviso('The English version is coming soon.'); });
  }

  // normalizza: minuscole, senza accenti
  function norm(t) { return (t || '').replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2010\u2011]/g, '-').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var indice = (window.INDICE_RICERCA || []).map(function (v) {
    return { v: v, t: norm(v.t), s: norm(v.s), d: norm(v.d + ' ' + v.k) };
  });
  function trova(q) {
    var parole = norm(q).split(/\s+/).filter(Boolean);
    if (!parole.length) return [];
    return indice.map(function (x) {
      var p = 0;
      for (var i = 0; i < parole.length; i++) {
        var w = parole[i], ok = false;
        if (x.t.indexOf(w) === 0) { p += 6; ok = true; }
        else if (x.t.indexOf(w) > -1) { p += 4; ok = true; }
        if (x.s.indexOf(w) > -1) { p += 2; ok = true; }
        if (x.d.indexOf(w) > -1) { p += 1; ok = true; }
        if (!ok) return null;              // tutte le parole devono esserci
      }
      return { v: x.v, p: p };
    }).filter(Boolean).sort(function (a, b) { return b.p - a.p; }).slice(0, 6);
  }
  function evidenzia(testo, q) {
    var t = testo.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
    norm(q).split(/\s+/).filter(Boolean).forEach(function (w) {
      var i = norm(t).indexOf(w);
      if (i > -1) t = t.slice(0, i) + '<mark>' + t.slice(i, i + w.length) + '</mark>' + t.slice(i + w.length);
    });
    return t;
  }

  var campo = ricerca && ricerca.querySelector('.ricerca__campo');
  var pannelloR = ricerca && ricerca.querySelector('.ricerca__pannello');
  var elenco = ricerca && ricerca.querySelector('.ricerca__elenco');
  var vuotoR = ricerca && ricerca.querySelector('.ricerca__vuoto');
  var attiva = -1, risultati = [];

  function apriRic() {
    chiudiA11y();
    ricerca.hidden = false;
    headerEl.classList.add('header--ricerca');
    void ricerca.offsetWidth;
    ricerca.classList.add('aperta');
    apriRicerca.setAttribute('aria-expanded', 'true');
    setTimeout(function () { campo.focus(); }, 60);
  }
  function chiudiRicerca(rimettiFocus) {
    if (!ricerca || ricerca.hidden) return;
    ricerca.classList.remove('aperta');
    headerEl.classList.remove('header--ricerca');
    apriRicerca.setAttribute('aria-expanded', 'false');
    pannelloR.hidden = true; campo.setAttribute('aria-expanded', 'false');
    setTimeout(function () { ricerca.hidden = true; }, 350);
    if (rimettiFocus) apriRicerca.focus();
  }
  function mostra() {
    var q = campo.value.trim();
    risultati = trova(q); attiva = -1;
    elenco.innerHTML = risultati.map(function (r, i) {
      return '<li role="option" id="sugg-' + i + '" aria-selected="false"><a class="ricerca__voce" href="' + r.v.u + '">' +
        '<span class="ricerca__titolo">' + evidenzia(r.v.t, q) + '</span>' +
        (r.v.s ? '<span class="ricerca__sezione">' + r.v.s + '</span>' : '') +
        '<span class="ricerca__desc">' + r.v.d + '</span></a></li>';
    }).join('');
    var c = q.length > 0;
    pannelloR.hidden = !c;
    vuotoR.hidden = risultati.length > 0;
    campo.setAttribute('aria-expanded', c ? 'true' : 'false');
  }
  function evidenziaVoce(n) {
    var li = elenco.querySelectorAll('li');
    li.forEach(function (x, i) { x.setAttribute('aria-selected', i === n ? 'true' : 'false'); });
    attiva = n;
    if (n > -1) campo.setAttribute('aria-activedescendant', 'sugg-' + n); else campo.removeAttribute('aria-activedescendant');
  }
  if (apriRicerca && ricerca) {
    apriRicerca.addEventListener('click', function () { if (ricerca.hidden) apriRic(); else chiudiRicerca(true); });
    ricerca.querySelector('[data-chiudi-ricerca]').addEventListener('click', function () { chiudiRicerca(true); });
    campo.addEventListener('input', mostra);
    campo.addEventListener('keydown', function (e) {
      var n = risultati.length;
      if (e.key === 'ArrowDown' && n) { e.preventDefault(); evidenziaVoce((attiva + 1) % n); }
      else if (e.key === 'ArrowUp' && n) { e.preventDefault(); evidenziaVoce((attiva - 1 + n) % n); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var r = risultati[attiva > -1 ? attiva : 0];
        if (r) window.location.href = r.v.u;
        else if (campo.value.trim()) window.location.href = 'opere.html?q=' + encodeURIComponent(campo.value.trim());
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (ricerca && !ricerca.hidden) chiudiRicerca(true);
    if (pannelloA11y && !pannelloA11y.hidden) chiudiA11y(true);
  });
  document.addEventListener('click', function (e) {
    if (ricerca && !ricerca.hidden && !ricerca.contains(e.target) && !apriRicerca.contains(e.target)) chiudiRicerca();
    if (pannelloA11y && !pannelloA11y.hidden && !pannelloA11y.contains(e.target) && !apriA11y.contains(e.target)) chiudiA11y();
  });

  // Pagina opere: arriva già filtrata con ?q=
  var qOpere = new URLSearchParams(window.location.search).get('q');
  var campoOpere = document.querySelector('#cerca');
  if (qOpere && campoOpere) {
    campoOpere.value = qOpere;
    campoOpere.dispatchEvent(new Event('input'));
  }


  /* ---------- 11. MENU A PANINO (telefono e schermi piccoli) ---------- */
  var panino = document.querySelector('[data-apri-panino]');
  var menuMobile = document.getElementById('menu-mobile');
  function chiudiPanino(focus) {
    if (!menuMobile || menuMobile.hidden) return;
    menuMobile.classList.remove('aperto');
    panino.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('menu-aperto');
    setTimeout(function () { menuMobile.hidden = true; }, 350);
    if (focus) panino.focus();
  }
  if (panino && menuMobile) {
    panino.addEventListener('click', function () {
      if (!menuMobile.hidden) { chiudiPanino(); return; }
      chiudiRicerca(); chiudiA11y();
      menuMobile.hidden = false;
      void menuMobile.offsetWidth;
      menuMobile.classList.add('aperto');
      panino.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('menu-aperto');
    });
    menuMobile.querySelectorAll('button[aria-controls]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sotto = document.getElementById(b.getAttribute('aria-controls'));
        var aperta = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', aperta ? 'false' : 'true');
        sotto.hidden = aperta;
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiPanino(true); });
    window.matchMedia('(min-width: 992px)').addEventListener('change', function (m) { if (m.matches) chiudiPanino(); });
  }

  /* ---------- 12. ASCOLTO FLUTTUANTE: compare dopo la foto iniziale ---------- */
  var fluttuante = document.querySelector('[data-fluttuante]');
  if (fluttuante) {
    var soglia = function () { return (document.querySelector('.hero') || document.body).offsetHeight * 0.6; };
    var vediFlutt = function () { fluttuante.classList.toggle('visibile', window.scrollY > soglia() || fluttuante.querySelector('.lettore.aperto')); };
    window.addEventListener('scroll', vediFlutt, { passive: true });
    vediFlutt();
  }
});

/* ---------- NOVITÀ su telefono: scorrono piano da sole, e con il dito quando vuoi ----------
   Le card vengono copiate quattro volte (si parte dal gruppo centrale): il giro non finisce mai, né a destra né a sinistra.
   Mentre tocchi (e finché lo slancio del dito non è finito) comandi tu; poi ripartono da dove le hai lasciate. */
(function () {
  document.querySelectorAll('[data-giro]').forEach(function (lista) {
    var originali = Array.prototype.slice.call(lista.children);
    if (originali.length < 2) return;
    for (var k = 0; k < 4; k++) originali.forEach(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('a').forEach(function (a) { a.setAttribute('tabindex', '-1'); });
      lista.appendChild(c);
    });

    var PX_AL_SECONDO = 30, RIPOSO = 1600;
    var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var giro = 0, posizione = 0, velocita = 0, ultimo = null, ultimoGesto = -1e9;
    var dito = false, fuoco = false, visibile = false, attesa;

    function misura() { giro = lista.children[originali.length].offsetLeft - lista.children[0].offsetLeft; }
    function vai(x) { lista.scrollLeft = x; posizione = x; }
    function centra() {
      if (lista.offsetParent === null) return;     // su desktop la lista non si vede
      misura();
      if (lista.scrollLeft < 1) vai(giro * 2);
    }
    // giro infinito anche a mano: a ogni tocco e a movimento finito si torna, senza che si veda, verso la copia centrale,
    // così c'è sempre spazio per scorrere da tutte e due le parti
    function rientra() {
      if (!giro) return;
      var x = lista.scrollLeft;
      while (x >= giro * 2.6) x -= giro;
      while (x < giro * 1.6) x += giro;
      if (Math.abs(x - lista.scrollLeft) > 2) vai(x);
    }

    lista.addEventListener('scroll', function () {
      if (Math.abs(lista.scrollLeft - posizione) > 2) { ultimoGesto = performance.now(); velocita = 0; }   // lo sta muovendo la persona
      clearTimeout(attesa);
      attesa = setTimeout(function () { if (!dito) rientra(); }, 120);
    }, { passive: true });
    lista.addEventListener('touchstart', function () { rientra(); dito = true; velocita = 0; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (ev) {
      lista.addEventListener(ev, function () { dito = false; ultimoGesto = performance.now(); }, { passive: true });
    });
    lista.addEventListener('focusin', function (e) { fuoco = e.target.matches(':focus-visible'); });
    lista.addEventListener('focusout', function () { fuoco = false; });
    var sopra = false;
    lista.addEventListener('mouseenter', function () { sopra = true; velocita = 0; });
    lista.addEventListener('mouseleave', function () { sopra = false; });
    window.addEventListener('resize', function () { giro = 0; centra(); });
    centra();
    if (fermo) return;

    function passo(t) {
      if (!visibile) { ultimo = null; return; }
      var dt = ultimo === null ? 0 : Math.min(64, t - ultimo) / 1000;
      ultimo = t;
      if (!dito && !fuoco && !sopra && t - ultimoGesto > RIPOSO && lista.offsetParent !== null) {
        if (!giro) misura();
        if (Math.abs(lista.scrollLeft - posizione) > 2) posizione = lista.scrollLeft;
        velocita += (PX_AL_SECONDO - velocita) * Math.min(1, dt * 2);     // riparte piano
        posizione += velocita * dt;
        if (posizione >= giro * 3) posizione -= giro;
        lista.scrollLeft = posizione;
      }
      requestAnimationFrame(passo);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (v) {
        var ora = v[0].isIntersecting;
        if (ora && !visibile) { visibile = true; requestAnimationFrame(passo); }
        visibile = ora;
      }, { threshold: 0.2 }).observe(lista);
    } else { visibile = true; requestAnimationFrame(passo); }
  });
})();


/* ---------- FORMAZIONE: il bottone "Richiedi un preventivo" apre il modulo ---------- */
(function () {
  document.querySelectorAll('[data-apri-preventivo]').forEach(function (b) {
    var box = document.getElementById(b.getAttribute('aria-controls'));
    if (!box) return;
    b.addEventListener('click', function () {
      var apri = box.hidden;
      box.hidden = !apri;
      b.setAttribute('aria-expanded', apri ? 'true' : 'false');
      if (apri) {
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var primo = box.querySelector('input, select, textarea');
        if (primo) setTimeout(function () { primo.focus({ preventScroll: true }); }, 400);
      }
    });
  });
})();

/* ---------- EVENTI: stato calcolato dalla data di oggi, prenotazioni chiuse a evento passato ---------- */
(function () {
  function giorno(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var oggi = new Date(); oggi.setHours(0, 0, 0, 0);
  function stato(inizio, fine) {
    if (inizio && oggi < giorno(inizio)) return 'in-programma';
    if (fine && oggi > giorno(fine)) return 'passati';
    return 'in-corso';
  }
  var ETICHETTA = { 'in-corso': 'In corso', 'in-programma': 'In programma', 'passati': 'Concluso' };
  document.querySelectorAll('[data-inizio]').forEach(function (el) {
    var st = stato(el.getAttribute('data-inizio'), el.getAttribute('data-fine'));
    if (el.hasAttribute('data-evento')) el.setAttribute('data-stato', st);
    else { el.textContent = ETICHETTA[st]; el.setAttribute('data-stato', st); }
  });
  // prenotazioni chiuse: il link non promette più di prenotare
  document.querySelectorAll('[data-prenota-entro]').forEach(function (l) {
    if (oggi > giorno(l.getAttribute('data-prenota-entro'))) l.textContent = 'Scopri di più →';
  });
  // nell'elenco: prima in corso, poi in programma, poi conclusi
  var elenco = document.querySelector('[data-evento]');
  if (elenco) {
    var box = elenco.parentElement, ordine = { 'in-corso': 0, 'in-programma': 1, 'passati': 2 };
    Array.prototype.slice.call(box.querySelectorAll('[data-evento]'))
      .sort(function (a, b) { return ordine[a.getAttribute('data-stato')] - ordine[b.getAttribute('data-stato')]; })
      .forEach(function (a) { box.appendChild(a); });
  }
  document.querySelectorAll('[data-prenota]').forEach(function (b) {
    var chiude = b.getAttribute('data-chiude');
    if (chiude && oggi > giorno(chiude)) {
      b.hidden = true;
      var msg = b.parentElement.querySelector('[data-chiuso]');
      if (msg) msg.hidden = false;
      document.querySelectorAll('a[href="#prenota"]').forEach(function (a) {
        a.firstChild.textContent = 'Prenotazioni chiuse: vedi le prossime date ';
      });
    }
  });
})();

/* ---------- BRICIOLE: "← Indietro" (desktop) e "‹ pagina" (telefono) ----------
   Se arrivi da un'altra pagina del sito, il link porta lì e ne mostra il nome
   (con history.back: restano filtri e punto di scorrimento). Se arrivi da fuori,
   da un segnalibro o tornando indietro, porta alla pagina madre. */
(function () {
  var CHIAVE = 'mo-percorso';
  var qui = location.pathname.split('/').pop() || 'index.html';
  var bric = document.querySelector('.briciole');
  var nome = bric ? bric.getAttribute('data-pagina') : 'Home';
  if (!nome) { var h = document.querySelector('h1'); nome = h ? h.textContent.trim() : document.title; }
  nome = nome.replace(/\s+/g, ' ');
  if (nome.length > 34) nome = nome.slice(0, 32).replace(/\s+\S*$/, '') + '…';

  var dati = null;
  try { dati = JSON.parse(sessionStorage.getItem(CHIAVE)); } catch (e) {}
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var precedente = null;
  if (dati && dati.corrente) {
    if (dati.corrente.url === qui) precedente = dati.precedente;            // ricarica della stessa pagina
    else if (nav.type !== 'back_forward') precedente = dati.corrente;
  }
  try { sessionStorage.setItem(CHIAVE, JSON.stringify({ corrente: { url: qui, nome: nome }, precedente: precedente })); } catch (e) {}
  // all'uscita ricorda anche i filtri dell'indirizzo (?percorso=…)
  window.addEventListener('pagehide', function () {
    try {
      var d = JSON.parse(sessionStorage.getItem(CHIAVE));
      if (d && d.corrente && d.corrente.url === qui) { d.corrente.href = qui + location.search; sessionStorage.setItem(CHIAVE, JSON.stringify(d)); }
    } catch (e) {}
  });

  if (!bric || !precedente || precedente.url === qui) return;
  var dalReferrer = document.referrer && document.referrer.split('#')[0].split('?')[0].split('/').pop() === precedente.url;
  function torna(e) {
    if (dalReferrer && history.length > 1) { e.preventDefault(); history.back(); }
  }
  var su = bric.querySelector('[data-su]');
  if (su) {
    su.href = precedente.href || precedente.url;
    su.querySelector('[data-su-testo]').textContent = precedente.nome;
    su.addEventListener('click', torna);
  }
  var indietro = bric.querySelector('.briciole__indietro');
  if (indietro) { indietro.href = precedente.href || precedente.url; indietro.addEventListener('click', torna); }
})();

/* ---------- VISITE: "Prenota questa visita" sceglie già l'attività nel modulo della pagina ---------- */
(function () {
  document.querySelectorAll('[data-scegli]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-scegli');
      document.querySelectorAll('input[name="attivita"]').forEach(function (r) { r.checked = (r.value === v); });
      var dopo = document.querySelector('#partecipanti');
      if (dopo) setTimeout(function () { dopo.focus({ preventScroll: true }); }, 500);
    });
  });
})();

/* ---------- OPERE: bottone Filtri. Su telefono apre un pannello dal basso, su desktop una finestra con percorso, tipo e ordine ---------- */
(function () {
  var foglio = document.getElementById('filtri-foglio');
  if (!foglio) return;
  var velo = document.querySelector('.filtri-velo');
  var titolo = foglio.querySelector('[data-titolo-foglio]');
  var mostraN = foglio.querySelector('[data-mostra-n]');
  var nFiltri = document.querySelector('[data-n-filtri]');
  var attivi = document.querySelector('[data-filtri-attivi]');
  var ordineAttuale = document.querySelector('[data-ordine-attuale]');
  var conteggio = document.querySelector('[data-conteggio]');
  var telefono = window.matchMedia('(max-width: 991.98px)');
  var daCuiAperto = null;

  function apri(tipo, bottone) {
    daCuiAperto = bottone;
    foglio.setAttribute('data-mostra', telefono.matches ? tipo : 'tutto');
    foglio.setAttribute('role', 'dialog');
    foglio.setAttribute('aria-modal', 'true');
    titolo.textContent = tipo === 'ordina' ? 'Ordina le opere' : 'Filtri';
    foglio.classList.add('aperto');
    velo.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    document.querySelectorAll('[data-apri-foglio]').forEach(function (b) { b.setAttribute('aria-expanded', b === bottone ? 'true' : 'false'); });
    setTimeout(function () { foglio.querySelector('.filtri__chiudi').focus(); }, 50);
  }
  function chiudi() {
    if (!foglio.classList.contains('aperto')) return;
    foglio.classList.remove('aperto');
    foglio.removeAttribute('role'); foglio.removeAttribute('aria-modal');
    velo.hidden = true;
    document.documentElement.style.overflow = '';
    document.querySelectorAll('[data-apri-foglio]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (daCuiAperto) daCuiAperto.focus();
  }
  document.querySelectorAll('[data-apri-foglio]').forEach(function (b) {
    b.addEventListener('click', function () { apri(b.getAttribute('data-apri-foglio'), b); });
  });
  document.querySelectorAll('[data-chiudi-foglio]').forEach(function (b) { b.addEventListener('click', chiudi); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudi(); });
  telefono.addEventListener('change', chiudi);
  // con il pannello aperto il tasto Tab gira solo al suo interno
  foglio.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !foglio.classList.contains('aperto')) return;
    var el = Array.prototype.filter.call(foglio.querySelectorAll('button, input'), function (x) { return x.offsetParent !== null && (x.type !== 'radio' || x.checked); });
    var primo = el[0], ultimo = el[el.length - 1];
    if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
  });

  function scegli(nome, valore) {
    var r = foglio.querySelector('input[name="' + nome + '"][value="' + valore.replace(/"/g, '\\"') + '"]');
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function testo(nome) {
    var r = foglio.querySelector('input[name="' + nome + '"]:checked');
    return r ? r.parentElement.querySelector('.scelta__testo').textContent : '';
  }
  function aggiorna() {
    var n = 0, html = '';
    ['percorso', 'tipologia'].forEach(function (nome) {
      var r = foglio.querySelector('input[name="' + nome + '"]:checked');
      if (r && r.value) {
        n++;
        html += '<button class="filtro-attivo" type="button" data-togli="' + nome + '">' + testo(nome) +
                ' <span aria-hidden="true">×</span><span class="solo-sr">, togli il filtro</span></button>';
      }
    });
    var ord = foglio.querySelector('input[name="ordine"]:checked');
    var ordinato = ord && ord.value !== 'museo';
    if (ordinato && !telefono.matches) {
      html += '<button class="filtro-attivo" type="button" data-togli="ordine">' + testo('ordine') +
              ' <span aria-hidden="true">×</span><span class="solo-sr">, torna all\'ordine del museo</span></button>';
    }
    if (n + (ordinato && !telefono.matches ? 1 : 0) > 1) html += '<button class="link-pulsante" type="button" data-togli="tutti">Togli tutti</button>';
    attivi.innerHTML = html;
    attivi.hidden = html === '';
    nFiltri.textContent = n;
    nFiltri.hidden = n === 0;
    ordineAttuale.textContent = testo('ordine');
    var m = conteggio && conteggio.textContent.match(/(\d+)\s+oper/);
    if (m) mostraN.textContent = +m[1] === 0 ? 'Nessuna opera: cambia i filtri' : 'Mostra ' + m[1] + (+m[1] === 1 ? ' opera' : ' opere');
  }
  attivi.addEventListener('click', function (e) {
    var b = e.target.closest('[data-togli]');
    if (!b) return;
    var cosa = b.getAttribute('data-togli');
    if (cosa === 'tutti') azzera();
    else if (cosa === 'ordine') scegli('ordine', 'museo');
    else scegli(cosa, '');
  });
  function azzera() { scegli('percorso', ''); scegli('tipologia', ''); if (!telefono.matches) scegli('ordine', 'museo'); }
  foglio.querySelector('[data-azzera]').addEventListener('click', azzera);
  // nell'Ordina (telefono) basta un tocco: si sceglie e il pannello si chiude
  foglio.querySelectorAll('input[name="ordine"]').forEach(function (r) {
    r.addEventListener('change', function () { if (telefono.matches) setTimeout(chiudi, 180); });
  });
  foglio.addEventListener('change', function () { setTimeout(aggiorna, 0); });
  if (conteggio && 'MutationObserver' in window) new MutationObserver(aggiorna).observe(conteggio, { childList: true, characterData: true, subtree: true });
  aggiorna();
})();


/* ---------- OPERE: i filtri restano nell'indirizzo (?percorso=…&tipologia=…&ordine=…),
   così tornando indietro da una scheda li ritrovi uguali ---------- */
(function () {
  if (!document.querySelector('[data-opere]')) return;
  var NOMI = ['percorso', 'tipologia', 'ordine'];
  var par = new URLSearchParams(location.search);
  // se torni da una scheda con il link "Opere" (indirizzo senza filtri) ritrovi i filtri che avevi scelto
  try {
    if (!location.search && /\/(opera_|scheda_opera_)[^/]*\.html/.test(document.referrer)) par = new URLSearchParams(sessionStorage.getItem('mo-filtri') || '');
  } catch (e) { /* archivio non disponibile */ }
  NOMI.forEach(function (n) {
    var v = par.get(n);
    if (v === null) return;
    var r = Array.prototype.find.call(document.querySelectorAll('input[name="' + n + '"]'), function (x) { return x.value === v; });
    if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  function salva() {
    var p = new URLSearchParams(location.search);
    NOMI.forEach(function (n) {
      var r = document.querySelector('input[name="' + n + '"]:checked');
      var v = r ? r.value : '';
      if (v && !(n === 'ordine' && v === 'museo')) p.set(n, v); else p.delete(n);
    });
    var cerca = document.getElementById('cerca');
    if (cerca && cerca.value.trim()) p.set('q', cerca.value.trim()); else p.delete('q');
    var q = p.toString();
    history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
    try { sessionStorage.setItem('mo-filtri', q); } catch (e) { /* archivio non disponibile */ }
  }
  document.querySelectorAll('input[name="percorso"], input[name="tipologia"], input[name="ordine"]').forEach(function (r) { r.addEventListener('change', salva); });
  var c = document.getElementById('cerca');
  if (c) c.addEventListener('input', salva);
})();

/* ---------- MODULI: contatore "− 2 +" ---------- */
(function () {
  document.querySelectorAll('.contatore').forEach(function (c) {
    var input = c.querySelector('input');
    var meno = c.querySelector('[data-meno]'), piu = c.querySelector('[data-piu]');
    var min = parseInt(input.min || '1', 10), max = parseInt(input.max || '99', 10);
    function stato() {
      var v = parseInt(input.value, 10) || 0;
      meno.disabled = v <= min;
      piu.disabled = v >= max;
    }
    function cambia(d) {
      var v = (parseInt(input.value, 10) || min) + d;
      input.value = Math.max(min, Math.min(max, v));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      stato();
    }
    meno.addEventListener('click', function () { cambia(-1); });
    piu.addEventListener('click', function () { cambia(1); });
    input.addEventListener('input', stato);
    input.addEventListener('blur', function () { if (input.value !== '') cambia(0); });
    stato();
  });
})();

/* ---------- MODULI: calendario per la data ----------
   Si apre toccando il campo. Non si possono scegliere i giorni passati, oggi,
   i lunedì (museo chiuso) e i giorni di chiusura (24, 25 e 31 dicembre). */
(function () {
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function chiuso(d) {
    var m = d.getMonth() + 1, g = d.getDate();
    return d.getDay() === 1 || (m === 12 && (g === 24 || g === 25 || g === 31));
  }
  var oggi = new Date(); oggi.setHours(0, 0, 0, 0);
  var primo = new Date(oggi); primo.setDate(primo.getDate() + 1);           // da domani
  var ultimo = new Date(oggi); ultimo.setMonth(ultimo.getMonth() + 6);      // fino a 6 mesi

  document.querySelectorAll('[data-calendario]').forEach(function (cal) {
    var campo = cal.querySelector('.calendario__campo');
    var testo = cal.querySelector('[data-cal-testo]');
    var nativo = cal.querySelector('input[type="date"]');
    var errore = cal.querySelector('[data-cal-errore]');
    nativo.min = iso(primo); nativo.max = iso(ultimo);
    var scelta = null, vista = new Date(primo.getFullYear(), primo.getMonth(), 1), pannello = null;

    function giornoValido(d) { return d >= primo && d <= ultimo && !chiuso(d); }

    function disegna(fuoco) {
      var y = vista.getFullYear(), m = vista.getMonth();
      var html = '<div class="calendario__testa">' +
        '<button type="button" class="calendario__freccia" data-mese="-1" aria-label="Mese precedente"' + (new Date(y, m, 1) <= new Date(primo.getFullYear(), primo.getMonth(), 1) ? ' disabled' : '') + '>←</button>' +
        '<p class="calendario__mese" aria-live="polite">' + MESI[m] + ' ' + y + '</p>' +
        '<button type="button" class="calendario__freccia" data-mese="1" aria-label="Mese successivo"' + (new Date(y, m + 1, 1) > ultimo ? ' disabled' : '') + '>→</button></div>' +
        '<div class="calendario__griglia" role="grid">';
      ['L', 'M', 'M', 'G', 'V', 'S', 'D'].forEach(function (s, i) {
        html += '<span class="calendario__sett" aria-hidden="true">' + s + '</span>';
      });
      var inizio = (new Date(y, m, 1).getDay() + 6) % 7;                    // lunedì = 0
      for (var i = 0; i < inizio; i++) html += '<span></span>';
      var n = new Date(y, m + 1, 0).getDate();
      for (var g = 1; g <= n; g++) {
        var d = new Date(y, m, g), ok = giornoValido(d), sel = scelta && iso(d) === iso(scelta);
        html += '<button type="button" class="calendario__giorno' + (iso(d) === iso(oggi) ? ' oggi' : '') + '" data-giorno="' + iso(d) + '"' +
          ' aria-label="' + GIORNI[d.getDay()] + ' ' + g + ' ' + MESI[m] + (ok ? '' : (chiuso(d) && d >= primo ? ', museo chiuso' : ', non disponibile')) + '"' +
          (sel ? ' aria-pressed="true"' : ' aria-pressed="false"') + (ok ? '' : ' disabled') + ' tabindex="-1">' + g + '</button>';
      }
      html += '</div><p class="calendario__nota">Il lunedì e il 24, 25 e 31 dicembre il museo è chiuso.</p>';
      pannello.innerHTML = html;
      var target = fuoco && pannello.querySelector('[data-giorno="' + fuoco + '"]:not(:disabled)');
      if (!target) target = pannello.querySelector('[aria-pressed="true"]') || pannello.querySelector('.calendario__giorno:not(:disabled)');
      if (target) target.tabIndex = 0;
      return target;
    }

    function apri() {
      if (pannello) return;
      pannello = document.createElement('div');
      pannello.className = 'calendario__pannello';
      pannello.setAttribute('role', 'dialog');
      pannello.setAttribute('aria-label', 'Scegli la data');
      cal.appendChild(pannello);
      if (scelta) vista = new Date(scelta.getFullYear(), scelta.getMonth(), 1);
      var t = disegna();
      campo.setAttribute('aria-expanded', 'true');
      if (t) t.focus();
      pannello.addEventListener('click', function (e) {
        var f = e.target.closest('[data-mese]');
        if (f && !f.disabled) { e.stopPropagation(); var dir = f.getAttribute('data-mese'); vista.setMonth(vista.getMonth() + parseInt(dir, 10)); disegna(); var stessa = pannello.querySelector('[data-mese="' + dir + '"]'); (stessa && !stessa.disabled ? stessa : pannello.querySelector('[data-mese]:not(:disabled)')).focus(); return; }
        var b = e.target.closest('[data-giorno]');
        if (b && !b.disabled) scegli(b.getAttribute('data-giorno'));
      });
      pannello.addEventListener('keydown', function (e) {
        var b = e.target.closest('[data-giorno]');
        var passi = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (b && passi) {
          e.preventDefault();
          var p = b.getAttribute('data-giorno').split('-');
          var d = new Date(+p[0], +p[1] - 1, +p[2] + passi);
          for (var k = 0; k < 40 && !giornoValido(d) && d >= primo && d <= ultimo; k++) d.setDate(d.getDate() + (passi > 0 ? 1 : -1));
          if (!giornoValido(d)) return;
          if (d.getMonth() !== vista.getMonth()) vista = new Date(d.getFullYear(), d.getMonth(), 1);
          var x = disegna(iso(d)); if (x) x.focus();
        }
        if (e.key === 'Escape') { e.preventDefault(); chiudi(true); }
      });
    }
    function chiudi(fuoco) {
      if (!pannello) return;
      pannello.remove(); pannello = null;
      campo.setAttribute('aria-expanded', 'false');
      if (fuoco) campo.focus();
    }
    function scegli(v) {
      var p = v.split('-');
      scelta = new Date(+p[0], +p[1] - 1, +p[2]);
      nativo.value = v;
      testo.textContent = GIORNI[scelta.getDay()] + ' ' + scelta.getDate() + ' ' + MESI[scelta.getMonth()] + ' ' + scelta.getFullYear();
      campo.classList.add('scelto');
      cal.classList.remove('errore'); errore.hidden = true;
      chiudi(true);
    }
    campo.addEventListener('click', function () { pannello ? chiudi(false) : apri(); });
    // chiude solo se tocchi davvero fuori (il bottone del mese viene ridisegnato: non conta come "fuori")
    document.addEventListener('click', function (e) { if (pannello && e.target.isConnected && !cal.contains(e.target)) chiudi(false); });
    // se si invia il modulo senza data: messaggio vicino al campo, niente fumetto del browser
    nativo.addEventListener('invalid', function (e) {
      e.preventDefault();
      cal.classList.add('errore'); errore.hidden = false;
      campo.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(function () { campo.focus({ preventScroll: true }); }, 300);
    });
  });
})();

/* ---------- HOME: tre modi per conoscere un'opera ----------
   I tre riquadri entrano in tre modi diversi, uno per tema (le animazioni sono in main.css, sezione 64):
   Toccarla sale e si appoggia, A occhi chiusi si apre come una palpebra, Ascoltarla arriva di lato e vibra.
   Ogni riquadro parte quando si vede; se esce dallo schermo e torna, l'ingresso riparte. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.querySelectorAll('[data-ingresso]').forEach(function (r) {
    r.classList.add('ingresso-attesa');
    // si osserva la colonna, che sta ferma, e non il riquadro che si muove
    new IntersectionObserver(function (v) {
      if (v[0].intersectionRatio >= 0.3) { r.classList.remove('ingresso-attesa'); r.classList.add('ingresso-via'); }
      else if (!v[0].isIntersecting) { r.classList.remove('ingresso-via'); r.classList.add('ingresso-attesa'); }
    }, { threshold: [0, 0.3] }).observe(r.parentElement);
  });
})();


/* ---------- NEGOZIO E CARRELLO ----------
   I libri aggiunti restano nel browser (localStorage), così il carrello è lo stesso su tutte le pagine:
   - numero sull'icona del negozio: con qualcosa dentro, l'icona porta dritto al carrello
   - barra in fondo allo schermo nelle pagine del negozio, con "Vai al carrello"
   - carrello, pagamento e conferma con i libri e i totali veri */
(function () {
  var CHIAVE = 'mo-carrello', ORDINE = 'mo-ordine', MASSIMO = 20;
  var memoria = [];                                   // se il browser non lascia salvare, vale per questa pagina
  function leggi() {
    try { var v = JSON.parse(localStorage.getItem(CHIAVE) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return memoria; }
  }
  function scrivi(v) { memoria = v; try { localStorage.setItem(CHIAVE, JSON.stringify(v)); } catch (e) {} aggiorna(); }
  function quanti(v) { return v.reduce(function (n, x) { return n + x.q; }, 0); }
  function totale(v) { return v.reduce(function (n, x) { return n + x.q * x.prezzo; }, 0); }
  function euro(n) { return '€ ' + n.toFixed(2).replace('.', ','); }
  function articoli(n) { return n + (n === 1 ? ' articolo' : ' articoli'); }
  function el(tag, classe, testo) { var e = document.createElement(tag); if (classe) e.className = classe; if (testo !== undefined) e.textContent = testo; return e; }
  function tutti(sel, fn) { document.querySelectorAll(sel).forEach(fn); }

  /* --- icona nell'header --- */
  function icona(v) {
    var n = quanti(v);
    tutti('[data-icona-negozio]', function (a) {
      var num = a.querySelector('[data-numero-carrello]'), et = a.querySelector('[data-etichetta-negozio]');
      var prima = num.textContent;
      num.hidden = n === 0;
      num.textContent = n ? String(n) : '';
      a.setAttribute('href', n ? 'carrello.html' : 'negozio.html');
      et.textContent = n ? 'Carrello' : 'Negozio';
      if (n) a.setAttribute('aria-label', 'Carrello, ' + articoli(n)); else a.removeAttribute('aria-label');
      if (n && pronta && prima !== num.textContent) { num.classList.remove('salta'); void num.offsetWidth; num.classList.add('salta'); }
    });
  }

  /* --- barra in fondo: solo nel negozio e nelle schede dei libri --- */
  var barra = null, nelNegozio = !!document.querySelector('[data-aggiungi]'), pronta = false, attesa;
  function faiBarra() {
    barra = el('div', 'barra-carrello');
    barra.setAttribute('role', 'region');
    barra.setAttribute('aria-label', 'Il tuo carrello');
    var c = el('div', 'container barra-carrello__dentro');
    var t = el('p', 'barra-carrello__testo');
    t.setAttribute('role', 'status');
    t.appendChild(el('strong', 'barra-carrello__titolo'));
    t.appendChild(el('span', 'barra-carrello__conto'));
    var a = el('a', 'bottone', 'Vai al carrello ');
    a.href = 'carrello.html';
    var f = el('span', '', '→'); f.setAttribute('aria-hidden', 'true'); a.appendChild(f);
    c.appendChild(t); c.appendChild(a); barra.appendChild(c);
    document.body.appendChild(barra);
  }
  function mostraBarra(v, aggiunto) {
    if (!nelNegozio) return;
    var n = quanti(v);
    if (!n) { if (barra) barra.classList.remove('su'); document.body.classList.remove('con-barra-carrello'); return; }
    if (!barra) { faiBarra(); void barra.offsetWidth; }
    clearTimeout(attesa);
    var titolo = barra.querySelector('.barra-carrello__titolo');
    titolo.textContent = aggiunto ? 'Aggiunto' : 'Nel carrello';
    if (aggiunto) titolo.appendChild(el('span', 'barra-carrello__quale', ': ' + aggiunto));
    barra.querySelector('.barra-carrello__conto').textContent = articoli(n) + ', ' + euro(totale(v));
    barra.classList.add('su');
    document.body.classList.add('con-barra-carrello');
    if (aggiunto) {
      barra.classList.remove('nuovo'); void barra.offsetWidth; barra.classList.add('nuovo');
      attesa = setTimeout(function () { titolo.textContent = 'Nel carrello'; }, 5000);
    }
  }

  /* --- aggiungi --- */
  tutti('[data-aggiungi]', function (b) {
    var testo = b.innerHTML, torna;
    b.addEventListener('click', function () {
      var scheda = b.classList.contains('bottone');
      var campo = scheda ? document.getElementById('quantita') : null;
      var formato = scheda ? document.querySelector('input[name="formato"]:checked') : null;
      var q = campo ? Math.max(1, Math.min(MASSIMO, parseInt(campo.value, 10) || 1)) : 1;
      var nuovo = { id: b.getAttribute('data-id'), titolo: b.getAttribute('data-titolo'), prezzo: parseFloat(b.getAttribute('data-prezzo')),
                    url: b.getAttribute('data-url'), formato: formato ? formato.value : '', q: q };
      var v = leggi(), uguale = v.filter(function (x) { return x.id === nuovo.id && x.formato === nuovo.formato; })[0];
      if (uguale) uguale.q = Math.min(MASSIMO, uguale.q + q); else v.push(nuovo);
      scrivi(v);
      mostraBarra(v, nuovo.titolo);
      clearTimeout(torna);
      b.classList.add('fatto');
      b.innerHTML = scheda ? 'Aggiunto <span aria-hidden="true">✓</span>' : '<span aria-hidden="true">✓</span>';
      torna = setTimeout(function () { b.classList.remove('fatto'); b.innerHTML = testo; }, 2200);
    });
  });

  /* --- pagina del carrello --- */
  var lista = document.querySelector('[data-carrello]');
  function voce(x, i) {
    var li = el('li', 'carrello__libro');
    var foto = el('a', 'carrello__foto'); foto.href = x.url; foto.tabIndex = -1; foto.setAttribute('aria-hidden', 'true');
    var img = el('img'); img.src = 'img/libro_' + x.id + '.webp'; img.alt = ''; foto.appendChild(img);
    var testo = el('div', 'carrello__testo');
    var h = el('h2', 'carrello__titolo'), link = el('a', '', x.titolo); link.href = x.url; h.appendChild(link); testo.appendChild(h);
    if (x.formato) testo.appendChild(el('p', 'carrello__formato', x.formato));
    testo.appendChild(el('p', 'carrello__formato', x.q > 1 ? euro(x.prezzo) + ' a copia' : ''));
    var conta = el('div', 'contatore carrello__contatore');
    [-1, 1].forEach(function (passo) {
      var b = el('button', 'contatore__bottone', passo < 0 ? '−' : '+');
      b.type = 'button';
      b.setAttribute('aria-label', (passo < 0 ? 'Una copia in meno di ' : 'Una copia in più di ') + x.titolo);
      b.setAttribute('data-passo', passo);
      b.disabled = passo < 0 ? x.q <= 1 : x.q >= MASSIMO;
      b.addEventListener('click', function () {
        var v = leggi(); if (!v[i]) return;
        v[i].q = Math.max(1, Math.min(MASSIMO, v[i].q + passo));
        scrivi(v);
        detto(x.titolo + ': ' + v[i].q + (v[i].q === 1 ? ' copia' : ' copie') + '. Totale ' + euro(totale(v)));
        var di_nuovo = lista.children[i] && lista.children[i].querySelector('[data-passo="' + passo + '"]');
        if (di_nuovo && di_nuovo.disabled) di_nuovo = lista.children[i].querySelector('[data-passo="' + (-passo) + '"]');
        if (di_nuovo) di_nuovo.focus({ preventScroll: true });
      });
      conta.appendChild(b);
      if (passo < 0) conta.appendChild(el('span', 'carrello__quante', String(x.q)));
    });
    var fine = el('div', 'carrello__fine');
    fine.appendChild(el('p', 'carrello__importo', euro(x.q * x.prezzo)));
    var via = el('button', 'link-pulsante', 'Rimuovi'); via.type = 'button';
    via.setAttribute('aria-label', 'Rimuovi ' + x.titolo);
    via.addEventListener('click', function () {
      li.classList.add('via');
      setTimeout(function () {
        var v = leggi(); v.splice(i, 1); scrivi(v);
        detto(x.titolo + ' rimosso dal carrello.');
        var altro = lista.querySelector('.link-pulsante') || document.querySelector('[data-carrello-vuoto] a');
        if (altro) altro.focus({ preventScroll: true });
      }, 260);
    });
    fine.appendChild(via);
    [foto, testo, conta, fine].forEach(function (n) { li.appendChild(n); });
    return li;
  }
  function detto(t) { var d = document.querySelector('[data-carrello-detto]'); if (d) d.textContent = t; }
  function righeRiepilogo(ul, v) {
    ul.textContent = '';
    v.forEach(function (x) {
      var li = el('li');
      li.appendChild(el('span', '', (x.q > 1 ? x.q + ' × ' : '') + x.titolo));
      li.appendChild(el('span', 'riepilogo__prezzo', euro(x.q * x.prezzo)));
      ul.appendChild(li);
    });
  }

  function aggiorna() {
    var v = leggi();
    icona(v);
    if (lista) { lista.textContent = ''; v.forEach(function (x, i) { lista.appendChild(voce(x, i)); }); }
    tutti('[data-carrello-pieno]', function (e) { e.hidden = !v.length; });
    tutti('[data-carrello-vuoto]', function (e) { e.hidden = !!v.length; });
    tutti('.riepilogo [data-voci-riepilogo]', function (ul) { righeRiepilogo(ul, v); });
    tutti('[data-conta-articoli]', function (e) { e.textContent = articoli(quanti(v)); });
    tutti('[data-subtotale], [data-totale]', function (e) { e.textContent = euro(totale(v)); });
  }
  aggiorna();
  mostraBarra(leggi());
  pronta = true;
  // lo stesso carrello aperto in un'altra scheda, o una pagina ripresa con "Indietro"
  window.addEventListener('storage', function (e) { if (e.key === CHIAVE) { aggiorna(); mostraBarra(leggi()); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { aggiorna(); mostraBarra(leggi()); } });

  var sconto = document.querySelector('[data-sconto]');
  if (sconto) sconto.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = sconto.querySelector('input').value.trim();
    sconto.querySelector('[data-sconto-esito]').textContent = c ? 'Il codice “' + c + '” non è valido o è scaduto.' : 'Scrivi il codice e premi Applica.';
  });

  /* --- pagamento: l'indirizzo serve solo per la spedizione --- */
  var ordine = document.querySelector('[data-ordine]');
  if (ordine) {
    var ind = ordine.querySelector('[data-indirizzo]');
    var scelta = function () {
      var casa = /casa/.test((ordine.querySelector('input[name="consegna"]:checked') || {}).value || '');
      ind.hidden = !casa;
      ind.querySelectorAll('input').forEach(function (i) { i.disabled = !casa; });
    };
    ordine.querySelectorAll('input[name="consegna"]').forEach(function (r) { r.addEventListener('change', scelta); });
    scelta();
    ordine.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ordine.checkValidity()) { ordine.reportValidity(); return; }
      var v = leggi();
      try {
        sessionStorage.setItem(ORDINE, JSON.stringify({ voci: v, consegna: ordine.querySelector('input[name="consegna"]:checked').value,
                                                         pagamento: ordine.querySelector('input[name="pagamento"]:checked').value }));
        localStorage.removeItem(CHIAVE);
      } catch (err) {}
      location.href = 'conferma_ordine.html';
    });
  }

  /* --- conferma --- */
  var fatto = document.querySelector('[data-ordine-fatto]');
  if (fatto) {
    var o = null;
    try { o = JSON.parse(sessionStorage.getItem(ORDINE) || 'null'); } catch (e) {}
    if (o && o.voci && o.voci.length) {
      righeRiepilogo(fatto.querySelector('[data-voci-riepilogo]'), o.voci);
      fatto.querySelector('[data-ordine-consegna]').textContent = o.consegna;
      fatto.querySelector('[data-ordine-pagamento]').textContent = o.pagamento;
      fatto.querySelector('[data-ordine-totale]').textContent = euro(totale(o.voci));
      fatto.hidden = false;
    }
  }
})();

/* ---------- VIRTUAL TOUR: prima la foto della sala; al clic il tour vero si apre lì, nella pagina ---------- */
(function () {
  var tour = document.querySelector('[data-tour]');
  if (!tour) return;
  tour.querySelector('[data-avvia-tour]').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = tour.getAttribute('data-tour');
    f.title = 'Virtual tour della Collezione Design';
    f.allow = 'fullscreen; xr-spatial-tracking; gyroscope; accelerometer; autoplay';
    f.setAttribute('allowfullscreen', '');
    tour.classList.add('aperto');
    tour.appendChild(f);
    f.focus({ preventScroll: true });
  });
})();
