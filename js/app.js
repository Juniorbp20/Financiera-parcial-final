/* Interfaz de la práctica — sin dependencias */
(function () {
  'use strict';

  const app = document.getElementById('app');
  const G = window.Gen;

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
    temas: Object.keys(G.TEMAS),
    total: 10, // 0 = sin límite
    n: 0,
    ok: 0,
    q: null,
    checked: false,
    historial: [], // {tema, tipo, ok}
  };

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
    else if (/^-?\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.'); // coma decimal
    else s = s.replace(/,/g, '');
    const v = parseFloat(s);
    return Number.isFinite(v) ? v : NaN;
  }
  function tolerancia(c) {
    if (c.tol != null) return c.tol;
    const rel = c.tolRel != null ? c.tolRel : 0.001;
    return Math.max(0.05, rel * Math.abs(c.valor));
  }
  function valorTexto(c) {
    if (c.unidad === '$') return G.money(c.valor);
    if (c.unidad === '%') return +c.valor.toFixed(3) + ' %';
    return +c.valor.toFixed(3) + ' años';
  }

  /* ---------- vistas ---------- */
  function esc(s) {
    return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  }

  function vistaInicio() {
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
        <span><b>${esc(t.nombre)}</b><small>${t.gens.length} tipos de problema</small></span></label>`)
      .join('');
    app.innerHTML = `
      <section class="card">
        <h2>Practicar preguntas aleatorias</h2>
        <p>Elige los temas y cuántas preguntas quieres. Cada pregunta tiene números nuevos; al comprobar verás tu solución comparada con la correcta, paso a paso.</p>
        <div class="topics">${topicos}</div>
        <div class="row">
          <label class="inline">Preguntas
            <select id="total">
              ${[5, 10, 20, 0].map((v) => `<option value="${v}" ${state.total === v ? 'selected' : ''}>${v === 0 ? 'Sin límite' : v}</option>`).join('')}
            </select>
          </label>
          <button id="empezar">Empezar</button>
        </div>
      </section>
      ${histHtml}
      <section class="card">
        <details class="formulas"><summary>Hoja de fórmulas</summary><pre>${esc(FORMULAS)}</pre></details>
      </section>`;

    document.getElementById('empezar').onclick = () => {
      const marcados = [...app.querySelectorAll('input[name=tema]:checked')].map((i) => i.value);
      state.temas = marcados.length ? marcados : Object.keys(G.TEMAS);
      state.total = parseInt(document.getElementById('total').value, 10);
      state.n = 0; state.ok = 0; state.historial = [];
      siguiente();
    };
    const b = document.getElementById('borrar');
    if (b) b.onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} vistaInicio(); };
  }

  function siguiente() {
    if (state.total && state.n >= state.total) return vistaResumen();
    state.q = G.generar(state.temas);
    state.n += 1;
    state.checked = false;
    vistaPregunta();
  }

  function vistaPregunta() {
    const q = state.q;
    const pct = state.total ? Math.round(((state.n - 1) / state.total) * 100) : 0;
    const campos = q.campos
      .map((c, i) => `<div class="field">
          <label for="r${i}"><b>${esc(c.label)}</b></label>
          <div><div class="inp"><input id="r${i}" type="text" inputmode="decimal" autocomplete="off" placeholder="Tu respuesta">
          <span class="unit">${c.unidad === '$' ? '$' : c.unidad}</span></div>
          <div id="v${i}" class="verdict" hidden></div></div>
        </div>`)
      .join('');
    app.innerHTML = `
      <section class="card">
        <div class="meta"><span>Pregunta ${state.n}${state.total ? ' de ' + state.total : ''} · aciertos: ${state.ok}</span>
          <span class="badge">${esc(q.tipo)}</span></div>
        ${state.total ? `<div class="bar"><span style="width:${pct}%"></span></div>` : ''}
        <p class="statement">${q.enunciado}</p>
        <form id="form" novalidate>${campos}
          <div class="actions">
            <button type="submit" id="comprobar">Comprobar</button>
            <button type="button" class="ghost" id="ver">Ver solución</button>
            <button type="button" id="sig" hidden>${state.total && state.n >= state.total ? 'Ver resultado' : 'Siguiente'}</button>
            <button type="button" class="ghost" id="fin">Terminar</button>
          </div>
        </form>
        <div id="sol"></div>
      </section>`;

    const form = document.getElementById('form');
    form.onsubmit = (e) => { e.preventDefault(); if (!state.checked) comprobar(false); else document.getElementById('sig').click(); };
    document.getElementById('ver').onclick = () => { if (!state.checked) comprobar(true); };
    document.getElementById('sig').onclick = siguiente;
    document.getElementById('fin').onclick = vistaResumen;
    const first = document.getElementById('r0');
    if (first) first.focus();
  }

  function comprobar(sinResponder) {
    const q = state.q;
    let todoOk = !sinResponder;
    q.campos.forEach((c, i) => {
      const inp = document.getElementById('r' + i);
      const out = document.getElementById('v' + i);
      const v = parseNum(inp.value);
      const bien = !sinResponder && Number.isFinite(v) && Math.abs(v - c.valor) <= tolerancia(c);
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
    document.getElementById('comprobar').hidden = true;
    document.getElementById('ver').hidden = true;
    document.getElementById('sig').hidden = false;
    document.getElementById('sig').focus();
    const li = (arr) => '<ul>' + arr.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>';
    document.getElementById('sol').innerHTML = `<div class="solution">
        <h3>Datos</h3>${li(q.datos)}
        <h3>Desarrollo</h3>${li(q.desarrollo)}
        <p class="result">${esc(q.resultado)}</p>
        <p class="why"><b>Por qué:</b> ${esc(q.porque)}</p></div>`;
  }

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
          <button class="ghost" id="inicio">Cambiar temas</button>
        </div>
      </section>`;
    document.getElementById('otra').onclick = () => { state.n = 0; state.ok = 0; state.historial = []; siguiente(); };
    document.getElementById('inicio').onclick = vistaInicio;
  }

  vistaInicio();
})();
