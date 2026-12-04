/* Interfaz de la práctica — sin dependencias */
(function () {
  'use strict';

  const app = document.getElementById('app');
  const G = window.Gen;
  const BANCO = window.Banco.lista;

  const FORMULAS = [
    'INTERÉS SIMPLE',
    '  I = C·i·t        S = C(1 + i·t)        C = S/(1 + i·t)',
    '  t en años: meses/12',
    '',
    'ECUACIÓN DE VALOR / PAGOS PARCIALES',
    '  1) Cada deuda a su vencimiento: S = C(1 + i·t) con la tasa del contrato',
    '  2) Todo a la fecha focal con la tasa de rendimiento',
    '  3) Pagos = Deudas en la fecha focal; se despeja X',
    '  Pagos parciales: saldo = monto de la deuda − pagos trasladados al vencimiento',
    '',
    'INTERÉS COMPUESTO',
    '  ic = i/fc        n = años·fc',
    '  Sc = C(1 + ic)ⁿ        Ic = Sc − C        C = Sc/(1 + ic)ⁿ',
    '  ic = ⁿ√(Sc/C) − 1     i = fc·ic',
    '  n = ln(Sc/C)/ln(1 + ic)     años = n/fc',
    '  fc: semestral 2 · cuatrimestral 3 · trimestral 4 · bimestral 6 · mensual 12',
    '',
    'ANUALIDADES VENCIDAS SIMPLES',
    '  Sc = R[(1 + ic)ⁿ − 1]/ic        R = Sc·ic/[(1 + ic)ⁿ − 1]',
    '  Intereses = Sc − n·R',
    '  Balance posterior: Sc(1 + ic)^k',
    '  Con depósito inicial C₀: Sc = C₀(1 + ic)ⁿ + R[(1 + ic)ⁿ − 1]/ic',
  ].join('\n');

  /* ---------- estado ---------- */
  const state = {
    modo: 'practica', // practica | guiado | repaso | examen
    temas: Object.keys(G.TEMAS),
    fuente: 'mezcla', // mezcla | aleatorio | profe
    guiado: false,
    total: 10, // 0 = sin límite
    n: 0,
    ok: 0,
    q: null,
    checked: false,
    historial: [], // {tema, tipo, ok}
    pistas: 0,
    paso: 0,
    limpio: true,
    usados: new Set(),
    exam: null,
  };
  let timer = null;

  /* ---------- almacenamiento ligero ---------- */
  const KEY = 'fin-parcial-stats-v1';
  function leerStats() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function guardarStats(hist) {
    try {
      const s = leerStats();
      hist.forEach((h) => {
        const t = (s[h.tipo] = s[h.tipo] || { ok: 0, total: 0 });
        t.total += 1;
        if (h.ok) t.ok += 1;
      });
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) { /* sin almacenamiento disponible */ }
  }

  /* ---------- lectura de respuestas ---------- */
  function parseNum(txt) {
    if (txt == null) return NaN;
    let s = String(txt).replace(/[\s$%]|años?|meses?|[a-zA-ZÁ-ú]/g, '').replace('−', '-');
    if (!s) return NaN;
    if (s.includes('.') && s.includes(',')) s = s.replace(/,/g, '');
    else if (/^-?\d+,\d{1,5}$/.test(s)) s = s.replace(',', '.'); // coma decimal
    else s = s.replace(/,/g, '');
    const v = parseFloat(s);
    return Number.isFinite(v) ? v : NaN;
  }
  function tolerancia(c) {
    if (c.tol != null) return c.tol;
    const rel = c.tolRel != null ? c.tolRel : 0.001;
    return Math.max(c.min != null ? c.min : 0.05, rel * Math.abs(c.valor));
  }
  function acierta(c, txt) {
    const v = parseNum(txt);
    return Number.isFinite(v) && Math.abs(v - c.valor) <= tolerancia(c);
  }
  function valorTexto(c) {
    if (c.unidad === '$') return G.money(c.valor);
    if (c.unidad === '%') return +c.valor.toFixed(3) + ' %';
    if (c.unidad === 'años') return +c.valor.toFixed(3) + ' años';
    return +c.valor.toFixed(5) + (c.unidad ? ' ' + c.unidad : '');
  }

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  }
  const li = (arr) => '<ul>' + arr.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>';
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function detenerTimer() { if (timer) { clearInterval(timer); timer = null; } }

  /* ---------- origen de las preguntas ---------- */
  function deBanco(temas, tipo) {
    let cand = BANCO.filter((b) => temas.includes(b.tema) && (!tipo || b.tipo === tipo));
    if (!cand.length) return null;
    let libres = cand.filter((b) => !state.usados.has(b.origen));
    if (!libres.length) { cand.forEach((b) => state.usados.delete(b.origen)); libres = cand; }
    const q = pick(libres);
    state.usados.add(q.origen);
    return q;
  }
  function nuevaPregunta(tipo) {
    const usarBanco = state.fuente === 'profe' || (state.fuente === 'mezcla' && Math.random() < 0.5);
    if (usarBanco) {
      const q = deBanco(state.temas, tipo);
      if (q) return q;
    }
    return tipo ? G.generarTipo(tipo) : G.generar(state.temas);
  }
  function tipoPonderado() {
    const stats = leerStats();
    const tipos = Object.keys(G.TIPOS).filter((t) => state.temas.includes(G.TIPOS[t].tema));
    const pesos = tipos.map((t) => {
      const s = stats[t];
      return s && s.total ? 1 + 4 * (1 - s.ok / s.total) : 2.5;
    });
    let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
    for (let k = 0; k < tipos.length; k++) { r -= pesos[k]; if (r <= 0) return tipos[k]; }
    return tipos[tipos.length - 1];
  }

  /* ---------- solución ---------- */
  function solucionHtml(q, conErrores) {
    const errores = conErrores && q.errores && q.errores.length
      ? `<div class="tip"><b>Errores comunes en este tipo de problema:</b>${li(q.errores)}</div>` : '';
    const nota = q.nota ? `<p class="why"><b>Nota:</b> ${esc(q.nota)}</p>` : '';
    return `<div class="solution">
        <h3>Datos</h3>${li(q.datos)}
        <h3>Desarrollo</h3>${li(q.desarrollo)}
        <p class="result">${esc(q.resultado)}</p>
        <p class="why"><b>Por qué:</b> ${esc(q.porque)}</p>${nota}${errores}</div>`;
  }

  function campoHtml(c, i, valor, disabled) {
    return `<div class="field">
        <label for="r${i}"><b>${esc(c.label)}</b></label>
        <div><div class="inp"><input id="r${i}" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu respuesta" value="${esc(valor || '')}" ${disabled ? 'disabled' : ''}>
        <span class="unit">${esc(c.unidad === '$' ? '$' : c.unidad)}</span></div>
        <div id="v${i}" class="verdict" hidden></div></div>
      </div>`;
  }

  function metaHtml(q) {
    const etiqueta = q.origen ? `<span class="badge origen">${esc(q.origen)}</span> ` : '';
    return `<span>${etiqueta}<span class="badge">${esc(q.tipo)}</span></span>`;
  }

  /* ---------- inicio ---------- */
  function vistaInicio() {
    detenerTimer();
    state.exam = null;
    const stats = leerStats();
    const tipos = Object.keys(stats);
    let histHtml = '';
    if (tipos.length) {
      const filas = tipos
        .map((t) => ({ t, p: Math.round((100 * stats[t].ok) / stats[t].total), n: stats[t].total }))
        .sort((a, b) => a.p - b.p)
        .map((r) => `<tr><td>${esc(r.t)}</td><td>${r.n}</td><td>${r.p} %</td></tr>`)
        .join('');
      histHtml = `<div class="card"><h2>Tu historial por tipo</h2>
        <p class="muted">Ordenado de lo más débil a lo más fuerte. Se guarda solo en este navegador.</p>
        <table class="stats"><thead><tr><th>Tipo</th><th>Intentos</th><th>Aciertos</th></tr></thead><tbody>${filas}</tbody></table>
        <div class="actions"><button class="ghost" id="borrar">Borrar historial</button></div></div>`;
    }
    const topicos = Object.entries(G.TEMAS)
      .map(([k, t]) => `<label class="topic"><input type="checkbox" name="tema" value="${k}" ${state.temas.includes(k) ? 'checked' : ''}>
        <span><b>${esc(t.nombre)}</b><small>${t.gens.length} tipos de problema · ${BANCO.filter((b) => b.tema === k).length} ejercicios del profe</small></span></label>`)
      .join('');
    const fuentes = [['mezcla', 'Mezcla: del profe y aleatorias'], ['profe', 'Solo ejercicios del profe (Prácticas 3 y 4)'], ['aleatorio', 'Solo aleatorias (números nuevos)']]
      .map(([v, t]) => `<option value="${v}" ${state.fuente === v ? 'selected' : ''}>${t}</option>`).join('');
    app.innerHTML = `
      <section class="card">
        <h2>Practicar</h2>
        <p>Elige los temas, de dónde salen las preguntas y cuántas quieres. Con <b>pistas</b> puedes pedir ayuda sin ver la respuesta; con el <b>modo guiado</b> la web te lleva paso a paso y te explica el porqué de cada paso.</p>
        <div class="topics">${topicos}</div>
        <div class="row">
          <label class="inline">Preguntas de
            <select id="fuente">${fuentes}</select>
          </label>
        </div>
        <div class="row" style="margin-top:10px">
          <label class="inline">Cantidad
            <select id="total">
              ${[5, 10, 20, 0].map((v) => `<option value="${v}" ${state.total === v ? 'selected' : ''}>${v === 0 ? 'Sin límite' : v}</option>`).join('')}
            </select>
          </label>
          <label class="inline"><input type="checkbox" id="guiado" ${state.guiado ? 'checked' : ''}> Modo guiado (paso a paso)</label>
        </div>
        <div class="actions" style="margin-top:12px"><button id="empezar">Empezar</button></div>
      </section>
      <section class="card">
        <h2>Modo examen</h2>
        <p>10 preguntas mezcladas de las Prácticas 3 y 4 (3 de la 3, 4 de interés compuesto y 3 de anualidades), con cronómetro. Sin pistas ni soluciones hasta entregar; al final recibes tu nota y la corrección completa.</p>
        <div class="row">
          <label class="inline">Tiempo
            <select id="mins">${[30, 45, 60, 90].map((m) => `<option value="${m}" ${m === 60 ? 'selected' : ''}>${m} min</option>`).join('')}</select>
          </label>
          <button id="examen">Empezar examen</button>
        </div>
      </section>
      <section class="card">
        <h2>Repasar mis errores</h2>
        <p>Rondas de 10 preguntas que repiten más los tipos de problema en los que más fallas según tu historial${tipos.length ? '.' : '. Aún no tienes historial: al principio los tipos salen parejos.'}</p>
        <div class="actions"><button id="repaso">Empezar repaso</button></div>
      </section>
      ${histHtml}
      <section class="card">
        <details class="formulas"><summary>Hoja de fórmulas</summary><pre>${esc(FORMULAS)}</pre></details>
      </section>`;

    const leerTemas = () => {
      const marcados = [...app.querySelectorAll('input[name=tema]:checked')].map((i) => i.value);
      state.temas = marcados.length ? marcados : Object.keys(G.TEMAS);
    };
    const reiniciar = () => { state.n = 0; state.ok = 0; state.historial = []; state.usados = new Set(); };
    document.getElementById('empezar').onclick = () => {
      leerTemas();
      state.fuente = document.getElementById('fuente').value;
      state.total = parseInt(document.getElementById('total').value, 10);
      state.guiado = document.getElementById('guiado').checked;
      state.modo = state.guiado ? 'guiado' : 'practica';
      reiniciar();
      siguiente();
    };
    document.getElementById('repaso').onclick = () => {
      leerTemas();
      state.fuente = document.getElementById('fuente').value;
      state.total = 10;
      state.modo = 'repaso';
      reiniciar();
      siguiente();
    };
    document.getElementById('examen').onclick = () => empezarExamen(parseInt(document.getElementById('mins').value, 10));
    const b = document.getElementById('borrar');
    if (b) b.onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} vistaInicio(); };
  }

  /* ---------- práctica / repaso / guiado ---------- */
  function siguiente() {
    if (state.total && state.n >= state.total) return vistaResumen();
    state.q = nuevaPregunta(state.modo === 'repaso' ? tipoPonderado() : null);
    state.n += 1;
    state.checked = false;
    state.pistas = 0;
    state.paso = 0;
    state.limpio = true;
    if (state.modo === 'guiado') vistaGuiada(); else vistaPregunta();
  }

  function cabecera() {
    const q = state.q;
    const pct = state.total ? Math.round(((state.n - 1) / state.total) * 100) : 0;
    const modo = { guiado: 'Modo guiado · ', repaso: 'Repaso · ', practica: '' }[state.modo];
    return `<div class="meta"><span>${modo}Pregunta ${state.n}${state.total ? ' de ' + state.total : ''} · aciertos: ${state.ok}</span>${metaHtml(q)}</div>
      ${state.total ? `<div class="bar"><span style="width:${pct}%"></span></div>` : ''}
      <p class="statement">${q.enunciado}</p>`;
  }

  function vistaPregunta() {
    const q = state.q;
    app.innerHTML = `
      <section class="card">
        ${cabecera()}
        <form id="form" novalidate>${q.campos.map((c, i) => campoHtml(c, i)).join('')}
          <div class="actions">
            <button type="submit" id="comprobar">Comprobar</button>
            <button type="button" class="ghost" id="pista">Pista (0/${q.pistas.length})</button>
            <button type="button" class="ghost" id="ver">Ver solución</button>
            <button type="button" id="sig" hidden>${state.total && state.n >= state.total ? 'Ver resultado' : 'Siguiente'}</button>
            <button type="button" class="ghost" id="fin">Terminar</button>
          </div>
        </form>
        <div id="pistas"></div>
        <div id="sol"></div>
      </section>`;

    const form = document.getElementById('form');
    form.onsubmit = (e) => { e.preventDefault(); if (!state.checked) comprobar(false); else document.getElementById('sig').click(); };
    document.getElementById('ver').onclick = () => { if (!state.checked) comprobar(true); };
    document.getElementById('pista').onclick = darPista;
    document.getElementById('sig').onclick = siguiente;
    document.getElementById('fin').onclick = vistaResumen;
    const first = document.getElementById('r0');
    if (first) first.focus();
  }

  function darPista() {
    const q = state.q;
    if (state.pistas >= q.pistas.length) return;
    state.pistas += 1;
    document.getElementById('pistas').innerHTML =
      `<div class="hint"><b>Pistas</b><ol>${q.pistas.slice(0, state.pistas).map((p) => `<li>${esc(p)}</li>`).join('')}</ol></div>`;
    const b = document.getElementById('pista');
    b.textContent = `Pista (${state.pistas}/${q.pistas.length})`;
    if (state.pistas >= q.pistas.length) b.disabled = true;
  }

  function comprobar(sinResponder) {
    const q = state.q;
    let todoOk = !sinResponder;
    q.campos.forEach((c, i) => {
      const inp = document.getElementById('r' + i);
      const out = document.getElementById('v' + i);
      const v = parseNum(inp.value);
      const bien = !sinResponder && acierta(c, inp.value);
      if (!bien) todoOk = false;
      out.hidden = false;
      out.className = 'verdict ' + (bien ? 'ok' : 'bad');
      out.textContent = bien
        ? '✓ Correcto: ' + valorTexto(c)
        : (Number.isFinite(v) && !sinResponder ? '✗ Incorrecto. ' : '') + 'Respuesta correcta: ' + valorTexto(c);
      inp.disabled = true;
    });
    state.checked = true;
    if (todoOk) state.ok += 1;
    state.historial.push({ tema: q.tema, tipo: q.tipo, ok: todoOk });
    ['comprobar', 'ver', 'pista'].forEach((id) => { document.getElementById(id).hidden = true; });
    document.getElementById('sig').hidden = false;
    document.getElementById('sig').focus();
    document.getElementById('sol').innerHTML = solucionHtml(q, !todoOk);
  }

  /* ---------- modo guiado ---------- */
  function vistaGuiada() {
    const q = state.q;
    const pasos = q.pasos;
    const hechos = pasos.slice(0, state.paso).map((p, k) => `
      <div class="gstep done">
        <b>Paso ${k + 1}: ${esc(p.titulo)}</b>
        <p>${esc(p.que)}</p>
        ${p.valor != null ? `<div class="verdict ok">✓ ${valorTexto(p)}</div>` : ''}
        <p class="why"><b>Por qué:</b> ${esc(p.porque)}</p>
      </div>`).join('');
    let actual = '';
    if (state.paso < pasos.length) {
      const p = pasos[state.paso];
      actual = `<div class="gstep current">
          <b>Paso ${state.paso + 1} de ${pasos.length}: ${esc(p.titulo)}</b>
          <p>${esc(p.que)}</p>
          <form id="gform" novalidate>
            ${p.valor != null ? `<div class="inp"><input id="gin" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu resultado de este paso"><span class="unit">${esc(p.unidad === '$' ? '$' : p.unidad)}</span></div>
            <div id="gmsg" class="verdict" hidden></div>` : ''}
            <div class="actions">
              ${p.valor != null
                ? '<button type="submit">Comprobar paso</button><button type="button" class="ghost" id="gver">Ver la respuesta de este paso</button>'
                : '<button type="submit">Entendido, seguir</button>'}
              <button type="button" class="ghost" id="fin">Terminar</button>
            </div>
          </form>
        </div>`;
    } else {
      const bien = state.limpio;
      if (!state.checked) {
        state.checked = true;
        if (bien) state.ok += 1;
        state.historial.push({ tema: q.tema, tipo: q.tipo, ok: bien });
      }
      actual = `<div class="gstep final">
          <p class="verdict ${bien ? 'ok' : 'bad'}">${bien ? '✓ Terminaste todos los pasos sin pedir la respuesta.' : 'Terminaste, pero viste alguna respuesta. Vuelve a intentar este tipo más adelante.'}</p>
          ${solucionHtml(q, !bien)}
          <div class="actions" style="margin-top:12px">
            <button type="button" id="sig">${state.total && state.n >= state.total ? 'Ver resultado' : 'Siguiente'}</button>
            <button type="button" class="ghost" id="fin">Terminar</button>
          </div>
        </div>`;
    }
    app.innerHTML = `<section class="card">${cabecera()}${hechos}${actual}</section>`;

    const fin = document.getElementById('fin'); if (fin) fin.onclick = vistaResumen;
    const sig = document.getElementById('sig'); if (sig) { sig.onclick = siguiente; sig.focus(); }
    const form = document.getElementById('gform');
    if (form) {
      const p = pasos[state.paso];
      const inp = document.getElementById('gin');
      if (inp) inp.focus();
      form.onsubmit = (e) => {
        e.preventDefault();
        if (p.valor == null) { state.paso += 1; return vistaGuiada(); }
        const msg = document.getElementById('gmsg');
        if (acierta(p, inp.value)) { state.paso += 1; return vistaGuiada(); }
        msg.hidden = false;
        msg.className = 'verdict bad';
        msg.textContent = Number.isFinite(parseNum(inp.value))
          ? '✗ Todavía no. Revisa la instrucción del paso y vuelve a intentarlo.'
          : 'Escribe un número para comprobar.';
      };
      const ver = document.getElementById('gver');
      if (ver) ver.onclick = () => {
        state.limpio = false;
        const msg = document.getElementById('gmsg');
        msg.hidden = false;
        msg.className = 'verdict bad';
        msg.textContent = 'Respuesta de este paso: ' + valorTexto(p);
        inp.value = String(+p.valor.toFixed(5));
        ver.hidden = true;
      };
    }
  }

  /* ---------- resumen de la ronda ---------- */
  function vistaResumen() {
    guardarStats(state.historial);
    const hechas = state.historial.length;
    const porTipo = {};
    state.historial.forEach((h) => {
      const t = (porTipo[h.tipo] = porTipo[h.tipo] || { ok: 0, total: 0 });
      t.total += 1; if (h.ok) t.ok += 1;
    });
    const filas = Object.entries(porTipo)
      .map(([t, v]) => `<tr><td>${esc(t)}</td><td>${v.ok}/${v.total}</td></tr>`).join('');
    const pct = hechas ? Math.round((100 * state.ok) / hechas) : 0;
    app.innerHTML = `
      <section class="card">
        <h2>Resultado</h2>
        <div class="score">${state.ok} / ${hechas}</div>
        <p>${hechas ? pct + ' % de aciertos.' : 'Aún no respondiste ninguna pregunta.'}</p>
        ${filas ? `<table class="stats"><thead><tr><th>Tipo</th><th>Aciertos</th></tr></thead><tbody>${filas}</tbody></table>` : ''}
        <div class="actions" style="margin-top:14px">
          <button id="otra">Otra ronda</button>
          <button class="ghost" id="repasar">Repasar mis errores</button>
          <button class="ghost" id="inicio">Cambiar temas</button>
        </div>
      </section>`;
    const reiniciar = () => { state.n = 0; state.ok = 0; state.historial = []; state.usados = new Set(); };
    document.getElementById('otra').onclick = () => { reiniciar(); siguiente(); };
    document.getElementById('repasar').onclick = () => { state.modo = 'repaso'; state.total = 10; reiniciar(); siguiente(); };
    document.getElementById('inicio').onclick = vistaInicio;
  }

  /* ---------- modo examen ---------- */
  function empezarExamen(mins) {
    const plan = ['p3', 'p3', 'p3', 'comp', 'comp', 'comp', 'comp', 'ann', 'ann', 'ann'];
    const usados = new Set();
    const qs = plan.map((tema) => {
      if (Math.random() < 0.5) {
        const disp = BANCO.filter((b) => b.tema === tema && !usados.has(b.origen));
        if (disp.length) { const q = pick(disp); usados.add(q.origen); return q; }
      }
      return G.generar([tema]);
    });
    state.exam = { qs, resp: qs.map(() => []), idx: 0, fin: Date.now() + mins * 60000, mins, listo: false, confirmar: false };
    detenerTimer();
    timer = setInterval(tick, 1000);
    vistaExamen();
  }

  const mmss = (ms) => {
    const t = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  function tick() {
    const ex = state.exam;
    if (!ex || ex.listo) return detenerTimer();
    const left = ex.fin - Date.now();
    const el = document.getElementById('reloj');
    if (el) { el.textContent = mmss(left); el.classList.toggle('urgente', left < 5 * 60000); }
    if (left <= 0) entregarExamen();
  }

  function guardarRespuestas() {
    const ex = state.exam;
    const q = ex.qs[ex.idx];
    ex.resp[ex.idx] = q.campos.map((c, i) => { const el = document.getElementById('r' + i); return el ? el.value : ''; });
  }

  function vistaExamen() {
    const ex = state.exam;
    const q = ex.qs[ex.idx];
    const ult = ex.idx === ex.qs.length - 1;
    const resp = ex.resp[ex.idx];
    const contestadas = ex.resp.filter((r) => r.some((v) => String(v).trim() !== '')).length;
    app.innerHTML = `
      <section class="card">
        <div class="meta"><span>Examen · pregunta ${ex.idx + 1} de ${ex.qs.length} · contestadas: ${contestadas}</span>
          <span class="reloj" id="reloj">${mmss(ex.fin - Date.now())}</span></div>
        <div class="bar"><span style="width:${Math.round((ex.idx / ex.qs.length) * 100)}%"></span></div>
        <p class="statement">${q.enunciado}</p>
        <form id="form" novalidate>${q.campos.map((c, i) => campoHtml(c, i, resp[i])).join('')}
          <div class="actions">
            <button type="button" class="ghost" id="ant" ${ex.idx === 0 ? 'disabled' : ''}>Anterior</button>
            <button type="submit" id="sigx">${ult ? 'Revisar y entregar' : 'Siguiente'}</button>
            <button type="button" class="ghost" id="entregar">${ex.confirmar ? `¿Seguro? Entregar (${contestadas}/${ex.qs.length} contestadas)` : 'Entregar examen'}</button>
          </div>
        </form>
      </section>
      <p class="muted" style="font-size:.9rem">Puedes volver a preguntas anteriores. Al terminar el tiempo el examen se entrega solo.</p>`;
    const ir = (d) => { guardarRespuestas(); ex.confirmar = false; ex.idx = Math.min(ex.qs.length - 1, Math.max(0, ex.idx + d)); vistaExamen(); };
    document.getElementById('ant').onclick = () => ir(-1);
    document.getElementById('form').onsubmit = (e) => {
      e.preventDefault();
      if (ult) { guardarRespuestas(); ex.confirmar = true; vistaExamen(); document.getElementById('entregar').focus(); } else ir(1);
    };
    document.getElementById('entregar').onclick = () => {
      guardarRespuestas();
      if (ex.confirmar) return entregarExamen();
      ex.confirmar = true;
      vistaExamen();
    };
    const first = document.getElementById('r0'); if (first) first.focus();
  }

  function entregarExamen() {
    const ex = state.exam;
    if (!ex || ex.listo) return;
    if (document.getElementById('r0')) guardarRespuestas();
    ex.listo = true;
    detenerTimer();
    const res = ex.qs.map((q, k) => {
      const filas = q.campos.map((c, i) => ({ c, txt: ex.resp[k][i] || '', bien: acierta(c, ex.resp[k][i]) }));
      return { q, filas, bien: filas.every((f) => f.bien) };
    });
    const buenas = res.filter((r) => r.bien).length;
    guardarStats(res.map((r) => ({ tema: r.q.tema, tipo: r.q.tipo, ok: r.bien })));
    const nota = Math.round((100 * buenas) / res.length);
    const usado = mmss(Math.min(ex.mins * 60000, ex.mins * 60000 - (ex.fin - Date.now())));
    const detalle = res.map((r, k) => `
      <details class="rev ${r.bien ? 'ok' : 'bad'}">
        <summary><b>${k + 1}.</b> ${r.bien ? '✓' : '✗'} ${esc(r.q.tipo)}${r.q.origen ? ' · ' + esc(r.q.origen) : ''}</summary>
        <p class="statement">${r.q.enunciado}</p>
        ${r.filas.map((f) => `<div class="verdict ${f.bien ? 'ok' : 'bad'}">${esc(f.c.label)}: ${f.txt.trim() ? 'tu respuesta ' + esc(f.txt) : 'sin responder'} · correcta: ${esc(valorTexto(f.c))}</div>`).join('')}
        ${solucionHtml(r.q, !r.bien)}
      </details>`).join('');
    app.innerHTML = `
      <section class="card">
        <h2>Resultado del examen</h2>
        <div class="score">${buenas} / ${res.length}</div>
        <p>Nota: <b>${nota} / 100</b> · tiempo usado: ${usado} de ${ex.mins}:00</p>
        <p class="muted">Una pregunta cuenta como correcta solo si todas sus respuestas están bien. Abre cada una para ver tu respuesta y la solución.</p>
        <div class="actions"><button id="repasar">Repasar mis errores</button><button class="ghost" id="inicio">Volver al inicio</button></div>
      </section>
      <section class="card">${detalle}</section>`;
    document.getElementById('repasar').onclick = () => {
      state.modo = 'repaso'; state.total = 10; state.fuente = 'mezcla'; state.temas = Object.keys(G.TEMAS);
      state.n = 0; state.ok = 0; state.historial = []; state.usados = new Set();
      siguiente();
    };
    document.getElementById('inicio').onclick = vistaInicio;
  }

  vistaInicio();
})();
