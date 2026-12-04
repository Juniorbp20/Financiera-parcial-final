/* Generadores de preguntas aleatorias — MAT-1430 Matemática Financiera
 * Prácticas 3 (ecuación de valor y pagos parciales) y 4 (interés compuesto y anualidades).
 * Funciona en el navegador (window.Gen) y en Node (module.exports) para las pruebas.
 */
(function (root) {
  'use strict';

  /* ---------- utilidades ---------- */
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const round2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
  const num = (x, d = 2) =>
    x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (x) => (x < 0 ? '−$' : '$') + num(Math.abs(x), 2);
  const dec = (pct) => String(+(pct / 100).toFixed(5)); // 7.5 -> "0.075"
  const sumar = (arr) => arr.reduce((a, b) => a + b, 0);
  // paso guiado: valor (opcional) es lo que el estudiante debe calcular en ese paso
  const P = (titulo, que, porque, valor, unidad, extra) =>
    Object.assign({ titulo, que, porque }, valor != null ? { valor, unidad } : {}, extra || {});

  function tiempo(meses) {
    const a = Math.floor(meses / 12);
    const m = meses % 12;
    const partes = [];
    if (a > 0) partes.push(a + (a === 1 ? ' año' : ' años'));
    if (m > 0) partes.push(m + (m === 1 ? ' mes' : ' meses'));
    return partes.join(' y ');
  }

  /* ---------- cálculo puro (se usa también en las pruebas) ---------- */
  const Calc = {
    // factor de interés simple: i decimal, m meses
    f: (i, m) => 1 + (i * m) / 12,

    parciales(C, i, N, abonos) {
      const S = C * Calc.f(i, N);
      const tr = abonos.map(([m, a]) => a * Calc.f(i, N - m));
      return { S, tr, saldo: S - sumar(tr) };
    },

    // deudas: [{monto, T, r, v}] (T plazo del contrato en meses, r tasa decimal, v vencimiento en meses)
    // pagos: [{a, m}] pagos ya hechos; y rendimiento decimal; F fecha focal en meses
    ecuacion({ deudas, pagos, y, F }) {
      const dd = deudas.map((d) => {
        const monto = d.monto * Calc.f(d.r, d.T);
        return { monto, enFF: monto * Calc.f(y, F - d.v) };
      });
      const pp = pagos.map((p) => p.a * Calc.f(y, F - p.m));
      return { dd, pp, X: sumar(dd.map((d) => d.enFF)) - sumar(pp) };
    },

    monto: (C, ic, n) => C * Math.pow(1 + ic, n),
    capital: (S, ic, n) => S / Math.pow(1 + ic, n),
    tasaPeriodo: (C, S, n) => Math.pow(S / C, 1 / n) - 1,
    periodos: (C, S, ic) => Math.log(S / C) / Math.log(1 + ic),

    montoAnualidad: (R, ic, n) => (R * (Math.pow(1 + ic, n) - 1)) / ic,
    renta: (S, ic, n) => (S * ic) / (Math.pow(1 + ic, n) - 1),
  };

  /* ---------- frecuencias de capitalización ---------- */
  const FREQ = [
    { nom: 'semestralmente', adj: 'semestral', fc: 2, per: 'semestres', ics: [1.5, 2, 2.5, 3, 4, 5] },
    { nom: 'cuatrimestralmente', adj: 'cuatrimestral', fc: 3, per: 'cuatrimestres', ics: [1.5, 2, 2.5, 3, 4, 5] },
    { nom: 'trimestralmente', adj: 'trimestral', fc: 4, per: 'trimestres', ics: [1.5, 2, 2.5, 3, 4, 5] },
    { nom: 'bimestralmente', adj: 'bimestral', fc: 6, per: 'bimestres', ics: [1.5, 2, 2.5, 3, 4] },
    { nom: 'mensualmente', adj: 'mensual', fc: 12, per: 'meses', ics: [0.75, 1, 1.25, 1.5, 2] },
  ];
  const FQ = (adj) => FREQ.find((f) => f.adj === adj);

  // base para un ejercicio con datos dados: adj = capitalización, i = tasa nominal anual (%), meses = plazo
  function mkBase(adj, i, meses, nReal) {
    const fq = FQ(adj);
    const icPct = +(i / fq.fc).toFixed(5);
    const n = nReal != null ? nReal : (meses * fq.fc) / 12;
    return { fq, icPct, ic: icPct / 100, i, n, meses: meses != null ? meses : (n * 12) / fq.fc };
  }

  function baseCompuesta(nMin = 6, nMax = 30) {
    const fq = pick(FREQ);
    const icPct = pick(fq.ics);
    const i = +(icPct * fq.fc).toFixed(3); // tasa nominal anual en %
    const n = fq.fc === 12 ? rnd(Math.max(nMin, 12), Math.max(nMax, 36)) : rnd(nMin, nMax);
    return mkBase(fq.adj, i, (n * 12) / fq.fc);
  }

  function lineaTasa(b) {
    return `ic = ${b.i}/${b.fq.fc} = ${b.icPct} % = ${dec(b.icPct)}`;
  }
  function lineaN(b) {
    const anios = +(b.meses / 12).toFixed(4);
    return `n = ${anios}·${b.fq.fc} = ${b.n} ${b.fq.per}`;
  }

  /* ---------- pasos comunes del modo guiado (interés compuesto y anualidades) ---------- */
  const pIc = (b) =>
    P('Tasa por período (ic)', `Divide la tasa anual entre fc: ic = ${b.i} ÷ ${b.fq.fc}. Respóndela en %.`,
      'La tasa nominal es anual, pero el interés se suma al capital varias veces al año; en cada capitalización se aplica solo una parte de esa tasa.',
      b.icPct, '%', { tol: 0.001 });
  const pN = (b) =>
    P('Número de períodos (n)', `Pasa el tiempo a años y multiplícalo por fc: n = ${+(b.meses / 12).toFixed(4)} × ${b.fq.fc}.`,
      'n cuenta cuántas veces se capitaliza en todo el plazo; por eso se multiplica por fc y no se usan los años directamente.',
      b.n, 'períodos', { tol: 0.001 });
  const pFactor = (b, tit) =>
    P(tit || 'Factor (1 + ic)ⁿ', `Calcula (1 + ${dec(b.icPct)})^${b.n} con 5 decimales.`,
      'Ese factor es cuánto crece cada $1 en todo el plazo. Hasta que no se eleva a la potencia no se puede multiplicar ni dividir.',
      Math.pow(1 + b.ic, b.n), '', { min: 0.00002, tolRel: 0.0001 });

  /* ---------- pistas y errores frecuentes por tipo ---------- */
  const PISTAS = {
    'Pagos parciales (interés simple)': [
      'Dibuja una línea de tiempo con el mes 0, el vencimiento y los meses de cada abono. La fecha focal es el vencimiento.',
      'Cuenta cuántos meses le faltan a la deuda y a cada abono para llegar al vencimiento, y divide entre 12 para tener t en años.',
      'Usa S = C(1 + i·t) con la tasa de la deuda en todos. Saldo = monto de la deuda − abonos ya trasladados.',
    ],
    'Pagos parciales con fecha focal': [
      'La fecha focal (FF) es el mes donde cae el último pago. Márcala en la línea de tiempo.',
      'Lleva la deuda y los pagos conocidos a la FF con S = C(1 + i·t), con t = meses que faltan ÷ 12.',
      'Pagos conocidos + X = deuda en la FF; despeja X. Los intereses pagados son todo lo que pagaste menos el capital.',
    ],
    'Ecuación de valor': [
      'Cada deuda tiene dos fechas: el plazo del contrato (fija sus intereses) y el vencimiento (cuándo se paga).',
      'Primero calcula cuánto vale cada deuda el día que vence con su tasa y su plazo original. Después llévala a la fecha focal con el rendimiento.',
      'Pagos trasladados a la FF + X = deudas en la FF. Despeja X. Si una deuda no tiene intereses, solo se traslada.',
    ],
    'Monto e interés compuesto': [
      'Calcula ic = i ÷ fc y n = años × fc.',
      'Usa Sc = C(1 + ic)ⁿ. Eleva primero (1 + ic) a la n y recién después multiplica por el capital.',
      'El interés compuesto es Ic = Sc − C.',
    ],
    'Capital a partir del monto': [
      'Calcula ic = i ÷ fc y n = años × fc.',
      'El capital está multiplicado por (1 + ic)ⁿ dentro del monto. ¿Qué operación lo deshace?',
      'C = Sc ÷ (1 + ic)ⁿ. Si piden el interés, es Sc − C.',
    ],
    'Capital a partir del interés': [
      'El interés es el monto menos el capital: Ic = C(1 + ic)ⁿ − C.',
      'Saca C como factor común: Ic = C[(1 + ic)ⁿ − 1].',
      'C = Ic ÷ [(1 + ic)ⁿ − 1]. Calcula primero ic y n.',
    ],
    'Tasa nominal': [
      'Calcula n = años × fc y la razón Sc ÷ C.',
      'Para sacar ic del exponente se usa la raíz enésima: ic = ⁿ√(Sc/C) − 1.',
      'La tasa nominal anual es i = fc · ic. Exprésala en %.',
    ],
    'Tiempo': [
      'Calcula ic = i ÷ fc y la razón Sc ÷ C.',
      'El tiempo está en el exponente, así que se usan logaritmos: n = ln(Sc/C) ÷ ln(1 + ic).',
      'n son períodos. Divídelo entre fc para tener años (o multiplica por 12/fc para meses).',
    ],
    'Monto de una anualidad vencida': [
      'Calcula ic = i ÷ fc y n = años × fc. La renta R es cada depósito.',
      'Usa Sc = R[(1 + ic)ⁿ − 1] ÷ ic.',
      'Los intereses son Sc − n·R, porque n·R es lo que depositaste en total.',
    ],
    'Renta (depósito periódico)': [
      'Calcula ic = i ÷ fc y n = años × fc.',
      'Despeja R de la fórmula del monto: R = Sc·ic ÷ [(1 + ic)ⁿ − 1].',
      'Los intereses son Sc − n·R.',
    ],
    'Anualidad con balance posterior': [
      'Primero halla el balance al final del plazo con la fórmula de monto de anualidad.',
      'Después de ese último depósito ya no entra dinero: ese balance solo se capitaliza.',
      'Balance posterior = Sc(1 + ic)ᵏ, con k = número de períodos que pasan después.',
    ],
    'Depósito inicial + depósitos iguales': [
      'Separa el problema en dos: el depósito inicial crece solo y los depósitos iguales forman una anualidad.',
      'El depósito inicial vale C₀(1 + ic)ⁿ al final. Réstaselo a la meta para saber qué debe aportar la anualidad.',
      'R = (meta − C₀(1 + ic)ⁿ)·ic ÷ [(1 + ic)ⁿ − 1].',
    ],
  };

  const ERRORES = {
    'Pagos parciales (interés simple)': [
      'Contar los meses desde el mes 0 en vez de los que faltan hasta el vencimiento.',
      'Olvidar dividir los meses entre 12.',
      'Restar los abonos sin trasladarlos primero al vencimiento.',
    ],
    'Pagos parciales con fecha focal': [
      'Trasladar los pagos con meses equivocados: es (mes de la FF − mes del pago).',
      'Calcular los intereses pagados como los intereses de la deuda en vez de total pagado − capital.',
    ],
    'Ecuación de valor': [
      'Usar el rendimiento en vez de la tasa del contrato para calcular el valor de la deuda al vencimiento.',
      'Usar el plazo original para trasladar a la fecha focal: ahí se cuentan los meses desde el vencimiento.',
      'Olvidar que una deuda sin interés también se traslada a la fecha focal.',
    ],
    'Monto e interés compuesto': [
      'No dividir la tasa entre fc o no multiplicar los años por fc.',
      'Multiplicar el capital antes de elevar (1 + ic) a la n.',
    ],
    'Capital a partir del monto': ['Multiplicar en vez de dividir entre (1 + ic)ⁿ.', 'Usar los años como n sin multiplicar por fc.'],
    'Capital a partir del interés': ['Dividir entre (1 + ic)ⁿ en vez de entre [(1 + ic)ⁿ − 1].'],
    'Tasa nominal': ['Olvidar multiplicar ic por fc al final.', 'Dar la tasa en decimal cuando piden %.'],
    'Tiempo': ['Dar n (períodos) cuando piden años o meses.', 'Dividir ln(Sc/C) entre ic en vez de entre ln(1 + ic).'],
    'Monto de una anualidad vencida': ['Usar C(1 + ic)ⁿ, que es de un pago único, en vez de la fórmula de anualidad.', 'Calcular los intereses como Sc − R en vez de Sc − n·R.'],
    'Renta (depósito periódico)': ['Olvidar restar 1 al factor (1 + ic)ⁿ.', 'Calcular los intereses como Sc − R en vez de Sc − n·R.'],
    'Anualidad con balance posterior': ['Volver a usar la fórmula de anualidad para el balance posterior: ya no hay depósitos.'],
    'Depósito inicial + depósitos iguales': ['Aplicar la fórmula de anualidad a la meta completa sin restar lo que ya crece el depósito inicial.'],
  };

  function cerrar(q, p) {
    q.pistas = PISTAS[q.tipo] || [];
    q.errores = ERRORES[q.tipo] || [];
    if (p && p.origen) q.origen = p.origen;
    if (p && p.nota) q.nota = p.nota;
    return q;
  }

  /* ---------- TEMA 1: Práctica 3 ---------- */
  function listaAbonos(abonos, N, C, d, tr) {
    return abonos.map(([m, a], k) =>
      `Abono ${k + 1} trasladado ${N - m} meses: ${money(a)}(1 + ${d}·${N - m}/12) = ${money(tr[k])}`);
  }

  function pagosParciales(p) {
    let C, i, N, abonos;
    if (p) ({ C, i, N, abonos } = p);
    else {
      C = rnd(10, 160) * 500;
      i = pick([6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 22]);
      N = pick([8, 10, 12, 15, 18, 24]);
      const m1 = rnd(2, Math.floor(N / 2));
      const m2 = rnd(m1 + 1, N - 1);
      const a1 = Math.round((C * rnd(15, 30)) / 100 / 100) * 100;
      const a2 = Math.round((C * rnd(15, 30)) / 100 / 100) * 100;
      abonos = [[m1, a1], [m2, a2]];
    }
    const r = Calc.parciales(C, i / 100, N, abonos);
    const d = dec(i);
    const abonosTxt = abonos.map(([m, a]) => `<b>${money(a)}</b> a los <b>${tiempo(m)}</b>`);
    const enunciado = (p && p.enunciado) ||
      `Una deuda de <b>${money(C)}</b> se pactó con una tasa de interés simple del <b>${i} %</b> anual y vence en <b>${tiempo(N)}</b>. ` +
      `El deudor realiza un abono de ${abonosTxt[0]} y otro de ${abonosTxt[1]} de haber contraído la deuda. ` +
      `Determine el saldo pendiente en la fecha de vencimiento.`;
    const pasos = [
      P('Fecha focal', '¿En qué mes está la fecha focal? Es el vencimiento de la deuda.',
        'El saldo se pide al vencimiento y ahí se comparan la deuda y los abonos.', N, 'meses', { tol: 0.001 }),
      P('Monto de la deuda', `Calcula S = C(1 + i·t) con C = ${money(C)}, i = ${d} y t = ${N}/12.`,
        'La deuda gana interés simple durante todo su plazo; ese monto es lo que se debe al vencimiento.', r.S, '$'),
    ];
    abonos.forEach(([m, a], k) =>
      pasos.push(P(`Abono ${k + 1} al vencimiento`,
        `Al abono de ${money(a)} le faltan ${N} − ${m} = ${N - m} meses. Calcula ${money(a)}(1 + ${d}·${N - m}/12).`,
        'El abono sigue ganando interés desde que se paga hasta el vencimiento, por eso se traslada a esa fecha antes de restarlo.',
        r.tr[k], '$')));
    pasos.push(P('Saldo pendiente', 'Saldo = monto de la deuda − suma de los abonos trasladados.',
      'Lo que no cubren los abonos es lo que todavía hay que pagar.', r.saldo, '$'));
    return cerrar({
      tema: 'p3',
      tipo: 'Pagos parciales (interés simple)',
      enunciado,
      campos: [{ label: 'Saldo pendiente', valor: r.saldo, unidad: '$' }],
      datos: [
        `C = ${money(C)}, i = ${i} % simple anual, plazo = ${N} meses`,
        ...abonos.map(([m, a], k) => `Abono ${k + 1} = ${money(a)} a los ${m} meses`),
        'Fecha de comparación: el vencimiento de la deuda (mes ' + N + ')',
      ],
      desarrollo: [
        `Monto de la deuda: ${money(C)}(1 + ${d}·${N}/12) = ${money(r.S)}`,
        ...listaAbonos(abonos, N, C, d, r.tr),
        `Saldo = ${money(r.S)}${r.tr.map((t) => ' − ' + money(t)).join('')}`,
      ],
      resultado: `Saldo pendiente = ${money(r.saldo)}`,
      porque: 'Los abonos ganan interés desde que se hacen hasta el vencimiento, por eso se trasladan a esa fecha antes de restarlos del monto.',
      pasos,
    }, p);
  }

  function ecuacionValor(p) {
    let deudas, pagos, y, F, enunciado;
    if (p) ({ deudas, pagos, y, F, enunciado } = p);
    else {
      y = pick([4, 5, 6, 7, 8]);
      const v1 = rnd(3, 9), T1 = v1 + pick([4, 6, 7, 9]), r1 = pick([4, 5, 6, 7, 8, 9]);
      const v2 = rnd(4, 10), T2 = v2 + pick([3, 4, 6, 8]), r2 = pick([5, 6, 7, 8, 9]);
      const v3 = rnd(2, 8);
      const D1 = rnd(10, 60) * 100, D2 = rnd(8, 40) * 100, D3 = rnd(3, 20) * 100;
      F = pick([12, 15, 18]);
      deudas = [
        { monto: D1, T: T1, r: r1, v: v1 },
        { monto: D2, T: T2, r: r2, v: v2 },
        { monto: D3, T: v3, r: 0, v: v3 },
      ];
      const total = Calc.ecuacion({ deudas: deudas.map((d) => ({ ...d, r: d.r / 100 })), pagos: [], y: y / 100, F }).X;
      const P0 = Math.round((total * rnd(20, 35)) / 100 / 100) * 100;
      pagos = [{ a: P0, m: 0 }];
      enunciado =
        `Una persona debe <b>${money(D1)}</b> con vencimiento en ${tiempo(v1)}, contratado originalmente a ${tiempo(T1)} con interés simple del ${r1} %. ` +
        `Debe además <b>${money(D2)}</b> con vencimiento en ${tiempo(v2)}, contratado originalmente a ${tiempo(T2)} al ${r2} %, y <b>${money(D3)}</b> con vencimiento en ${tiempo(v3)}, sin intereses. ` +
        `Desea pagar <b>${money(P0)}</b> de inmediato y liquidar el resto con un pago único dentro de <b>${tiempo(F)}</b>, suponiendo un rendimiento del <b>${y} %</b>. ¿De cuánto debe ser el pago único?`;
    }
    const r = Calc.ecuacion({ deudas: deudas.map((d) => ({ ...d, r: d.r / 100 })), pagos, y: y / 100, F });
    const yd = dec(y);
    const L = [];
    const pasos = [
      P('Fecha focal', '¿En qué mes está la fecha focal? Es la fecha del pago único.',
        'Todo se compara en un mismo día; aquí es cuando se hace el pago único X.', F, 'meses', { tol: 0.001 }),
    ];
    deudas.forEach((dd, k) => {
      const n = k + 1;
      if (dd.r > 0) {
        L.push(
          `Deuda ${n}: ${money(dd.monto)}(1 + ${dec(dd.r)}·${dd.T}/12) = ${money(r.dd[k].monto)}; trasladada ${F - dd.v} meses: ` +
            `${money(r.dd[k].monto)}(1 + ${yd}·${F - dd.v}/12) = ${money(r.dd[k].enFF)}`);
        pasos.push(P(`Deuda ${n} en su vencimiento`,
          `Calcula ${money(dd.monto)}(1 + ${dec(dd.r)}·${dd.T}/12), con la tasa del contrato (${dd.r} %) y su plazo original (${dd.T} meses).`,
          'El contrato fija cuánto interés lleva la deuda; ese monto es lo que realmente se debe el día que vence.',
          r.dd[k].monto, '$'));
        pasos.push(P(`Deuda ${n} en la fecha focal`,
          `Del vencimiento (mes ${dd.v}) al mes ${F} faltan ${F - dd.v} meses. Calcula ${money(r.dd[k].monto)}(1 + ${yd}·${F - dd.v}/12) con el rendimiento (${y} %).`,
          'Para poder sumar las obligaciones deben estar en la misma fecha, y para moverlas se usa la tasa de rendimiento acordada.',
          r.dd[k].enFF, '$'));
      } else {
        L.push(`Deuda ${n} (sin interés): ${money(dd.monto)}(1 + ${yd}·${F - dd.v}/12) = ${money(r.dd[k].enFF)}`);
        pasos.push(P(`Deuda ${n} (sin interés) en la fecha focal`,
          `No tiene interés de contrato; solo se traslada ${F - dd.v} meses: ${money(dd.monto)}(1 + ${yd}·${F - dd.v}/12).`,
          'Aunque no genere interés propio, también hay que llevarla a la fecha focal con el rendimiento para poder compararla.',
          r.dd[k].enFF, '$'));
      }
    });
    pagos.forEach((pg, k) => {
      const nom = pg.m === 0 ? 'Pago inmediato' : `Pago de ${money(pg.a)} (mes ${pg.m})`;
      L.push(`${nom}: ${money(pg.a)}(1 + ${yd}·${F - pg.m}/12) = ${money(r.pp[k])}`);
      pasos.push(P(`${nom} en la fecha focal`,
        `Calcula ${money(pg.a)}(1 + ${yd}·${F - pg.m}/12): faltan ${F - pg.m} meses.`,
        'Lo que ya se pagó también se traslada a la fecha focal con el rendimiento.', r.pp[k], '$'));
    });
    const sumDeudas = sumar(r.dd.map((d) => d.enFF));
    if (pagos.length) L.push(`Ecuación de valor: X + ${money(sumar(r.pp))} = ${money(sumDeudas)}`);
    else L.push(`Ecuación de valor: X = suma de las obligaciones en la fecha focal = ${money(sumDeudas)}`);
    pasos.push(P('Pago único X',
      pagos.length ? 'Despeja X: X = deudas en la fecha focal − pagos en la fecha focal.' : 'X = suma de todas las obligaciones en la fecha focal.',
      'En la fecha focal, lo que se paga debe valer lo mismo que lo que se debe.', r.X, '$'));
    const datos = [`Rendimiento = ${y} %, fecha focal (FF) = mes ${F}`];
    deudas.forEach((dd, k) =>
      datos.push(dd.r > 0
        ? `Deuda ${k + 1}: ${money(dd.monto)}, vence en ${dd.v} meses, contrato a ${dd.T} meses al ${dd.r} %`
        : `Deuda ${k + 1}: ${money(dd.monto)}, vence ${dd.v === 0 ? 'hoy' : 'en ' + dd.v + ' meses'}, sin interés`));
    datos.push(pagos.length ? `Pagos: ${pagos.map((pg) => (pg.m === 0 ? money(pg.a) + ' hoy' : money(pg.a) + ' en el mes ' + pg.m)).join(', ')} y X en el mes ${F}` : `X = pago único en el mes ${F}`);
    return cerrar({
      tema: 'p3',
      tipo: 'Ecuación de valor',
      enunciado,
      campos: [{ label: 'Pago único X', valor: r.X, unidad: '$' }],
      datos,
      desarrollo: L,
      resultado: `X = ${money(r.X)}`,
      porque: 'Primero se calcula cuánto vale cada deuda en su vencimiento (tasa del contrato); luego todo se lleva a la fecha focal con la tasa de rendimiento y se igualan deudas y pagos.',
      pasos,
    }, p);
  }

  function pagoFinalFF(p) {
    let C, i, N, abonos;
    if (p) ({ C, i, N, abonos } = p);
    else {
      C = rnd(40, 200) * 1000;
      i = pick([12, 14, 15, 16, 18]);
      N = pick([12, 14, 15, 18]);
      const m1 = pick([3, 4, 5]);
      const m2 = pick([7, 8, 9]);
      abonos = [[m1, Math.round((C * 0.22) / 1000) * 1000], [m2, Math.round((C * 0.38) / 1000) * 1000]];
    }
    const r = Calc.parciales(C, i / 100, N, abonos);
    const totalPagado = sumar(abonos.map((a) => a[1])) + r.saldo;
    const intereses = totalPagado - C;
    const d = dec(i);
    const enunciado = (p && p.enunciado) ||
      `Una persona adquiere una deuda de <b>${money(C)}</b> con interés simple anual del <b>${i} %</b>. Se compromete a saldarla con tres pagos: ` +
      `<b>${money(abonos[0][1])}</b> a los ${abonos[0][0]} meses, <b>${money(abonos[1][1])}</b> a los ${abonos[1][0]} meses y un pago final al cumplirse ${tiempo(N)}. ` +
      `Con fecha focal en el mes ${N}, determine el valor del último pago y el total de intereses pagados.`;
    const pasos = [
      P('Fecha focal', '¿En qué mes está la fecha focal? Es el mes del último pago.', 'El enunciado la fija; ahí se comparan la deuda y los pagos.', N, 'meses', { tol: 0.001 }),
      P('Deuda en la fecha focal', `Calcula ${money(C)}(1 + ${d}·${N}/12).`, 'La deuda gana interés simple durante todo el plazo.', r.S, '$'),
    ];
    abonos.forEach(([m, a], k) =>
      pasos.push(P(`Pago ${k + 1} en la fecha focal`, `Faltan ${N - m} meses. Calcula ${money(a)}(1 + ${d}·${N - m}/12).`,
        'Cada pago ya hecho se traslada a la fecha focal con la misma tasa.', r.tr[k], '$')));
    pasos.push(P('Último pago X', 'X = deuda en la FF − pagos trasladados.', 'Pagos + X deben valer lo mismo que la deuda en la fecha focal.', r.saldo, '$'));
    pasos.push(P('Intereses pagados', 'Intereses = (suma de lo que pagaste, sin trasladar) − capital.',
      'Los intereses pagados son lo que pagas en total menos el capital que recibiste.', intereses, '$'));
    return cerrar({
      tema: 'p3',
      tipo: 'Pagos parciales con fecha focal',
      enunciado,
      campos: [
        { label: 'Último pago', valor: r.saldo, unidad: '$' },
        { label: 'Intereses pagados', valor: intereses, unidad: '$' },
      ],
      datos: [
        `C = ${money(C)}, i = ${i} % simple, FF = mes ${N}`,
        `Pagos: ${abonos.map(([m, a]) => `${money(a)} (mes ${m})`).join(', ')} y X (mes ${N})`,
      ],
      desarrollo: [
        `Deuda en la FF: ${money(C)}(1 + ${d}·${N}/12) = ${money(r.S)}`,
        ...abonos.map(([m, a], k) => `Pago ${k + 1}: ${money(a)}(1 + ${d}·${N - m}/12) = ${money(r.tr[k])}`),
        `X + ${r.tr.map((t) => money(t)).join(' + ')} = ${money(r.S)}, entonces X = ${money(r.saldo)}`,
        `Intereses pagados = total pagado − capital = (${abonos.map((a) => money(a[1])).join(' + ')} + ${money(r.saldo)}) − ${money(C)}`,
      ],
      resultado: `Último pago = ${money(r.saldo)}; intereses pagados = ${money(intereses)}`,
      porque: 'Los intereses pagados son lo que se paga en total menos el capital recibido.',
      pasos,
    }, p);
  }

  /* ---------- TEMA 2: interés compuesto ---------- */
  function textoCap(b) {
    return `<b>${b.i} %</b> anual capitalizable <b>${b.fq.nom}</b>`;
  }

  function compMonto(p) {
    const b = p ? mkBase(p.adj, p.i, p.meses) : baseCompuesta();
    const C = p ? p.C : rnd(4, 200) * 500;
    const pide = (p && p.pide) || ['Sc', 'Ic'];
    const Sc = Calc.monto(C, b.ic, b.n);
    const Ic = Sc - C;
    const factor = Math.pow(1 + b.ic, b.n);
    const campos = [];
    if (pide.includes('Sc')) campos.push({ label: 'Monto compuesto Sc', valor: Sc, unidad: '$' });
    if (pide.includes('Ic')) campos.push({ label: 'Interés compuesto Ic', valor: Ic, unidad: '$' });
    const pasos = [pIc(b), pN(b), pFactor(b), P('Monto compuesto Sc', `Sc = C × factor = ${money(C)} × ${num(factor, 5)}.`, 'El capital se multiplica por lo que crece cada $1 en todo el plazo.', Sc, '$')];
    if (pide.includes('Ic')) pasos.push(P('Interés compuesto Ic', 'Ic = Sc − C.', 'El interés es lo que sobra del monto después de quitar el capital original.', Ic, '$'));
    const desarrollo = [lineaTasa(b), lineaN(b), `Sc = C(1 + ic)ⁿ = ${money(C)}(1 + ${dec(b.icPct)})^${b.n} = ${money(C)}(${num(factor, 5)}) = ${money(Sc)}`];
    if (pide.includes('Ic')) desarrollo.push(`Ic = Sc − C = ${money(Sc)} − ${money(C)} = ${money(Ic)}`);
    return cerrar({
      tema: 'comp',
      tipo: 'Monto e interés compuesto',
      enunciado: (p && p.enunciado) || `Se invierten <b>${money(C)}</b> a una tasa del ${textoCap(b)} durante <b>${tiempo(b.meses)}</b>. Calcule el monto compuesto y el interés compuesto generado.`,
      campos,
      datos: [`C = ${money(C)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo,
      resultado: pide.length === 2 ? `Sc = ${money(Sc)}; Ic = ${money(Ic)}` : pide[0] === 'Sc' ? `Sc = ${money(Sc)}` : `Ic = ${money(Ic)}`,
      porque: 'La tasa anual se divide entre las veces que se capitaliza al año (ic) y el tiempo se multiplica por esas mismas veces (n).',
      pasos,
    }, p);
  }

  function compCapital(p) {
    let b, C, Sc;
    if (p) { b = mkBase(p.adj, p.i, p.meses); Sc = p.Sc; C = Sc / Math.pow(1 + b.ic, b.n); }
    else { b = baseCompuesta(); C = rnd(4, 200) * 500; Sc = round2(Calc.monto(C, b.ic, b.n)); }
    const pide = (p && p.pide) || ['C'];
    const factor = Math.pow(1 + b.ic, b.n);
    const campos = [{ label: 'Capital C', valor: C, unidad: '$' }];
    const pasos = [pIc(b), pN(b), pFactor(b), P('Capital C', `C = Sc ÷ factor = ${money(Sc)} ÷ ${num(factor, 5)}.`, 'Para quitar el factor (1 + ic)ⁿ que multiplica al capital, se divide el monto entre ese factor.', C, '$')];
    const desarrollo = [lineaTasa(b), lineaN(b), `C = Sc/(1 + ic)ⁿ = ${money(Sc)}/(1 + ${dec(b.icPct)})^${b.n} = ${money(Sc)}/${num(factor, 5)}`];
    if (pide.includes('Ic')) {
      campos.push({ label: 'Interés compuesto Ic', valor: Sc - C, unidad: '$' });
      pasos.push(P('Interés compuesto Ic', 'Ic = Sc − C.', 'El interés es el monto menos el capital original.', Sc - C, '$'));
      desarrollo.push(`Ic = Sc − C = ${money(Sc)} − ${money(C)} = ${money(Sc - C)}`);
    }
    return cerrar({
      tema: 'comp',
      tipo: 'Capital a partir del monto',
      enunciado: (p && p.enunciado) || `Un inversionista recibió <b>${money(Sc)}</b> al finalizar una inversión de <b>${tiempo(b.meses)}</b> pactada a una tasa del ${textoCap(b)}. ¿Cuál fue el capital invertido?`,
      campos,
      datos: [`Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo,
      resultado: pide.includes('Ic') ? `C = ${money(C)}; Ic = ${money(Sc - C)}` : `C = ${money(C)}`,
      porque: 'Para quitar el factor (1 + ic)ⁿ que multiplica al capital, se divide el monto entre ese factor.',
      pasos,
    }, p);
  }

  function compInteresCapital(p) {
    let b, C, Ic;
    if (p) { b = mkBase(p.adj, p.i, p.meses); Ic = p.Ic; C = Ic / (Math.pow(1 + b.ic, b.n) - 1); }
    else { b = baseCompuesta(); C = rnd(4, 200) * 500; Ic = round2(Calc.monto(C, b.ic, b.n) - C); }
    const factor = Math.pow(1 + b.ic, b.n);
    return cerrar({
      tema: 'comp',
      tipo: 'Capital a partir del interés',
      enunciado: (p && p.enunciado) || `Un certificado financiero con tasa del ${textoCap(b)} produjo, al cabo de <b>${tiempo(b.meses)}</b>, una ganancia de <b>${money(Ic)}</b>. Determine el valor de la inversión inicial.`,
      campos: [{ label: 'Inversión inicial C', valor: C, unidad: '$' }],
      datos: [`Ic = ${money(Ic)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `Como Ic = C[(1 + ic)ⁿ − 1], se despeja C = Ic/[(1 + ic)ⁿ − 1]`,
        `C = ${money(Ic)}/[(1 + ${dec(b.icPct)})^${b.n} − 1] = ${money(Ic)}/${num(factor - 1, 5)}`,
      ],
      resultado: `C = ${money(C)}`,
      porque: 'El interés es el monto menos el capital, así que Ic = C(1 + ic)ⁿ − C = C[(1 + ic)ⁿ − 1]; de ahí se despeja C.',
      pasos: [
        pIc(b), pN(b), pFactor(b),
        P('Factor menos 1', 'Resta 1 al factor: (1 + ic)ⁿ − 1.', 'Como Ic = C(1 + ic)ⁿ − C = C[(1 + ic)ⁿ − 1], el interés equivale al capital por este número.', factor - 1, '', { min: 0.00002, tolRel: 0.0001 }),
        P('Capital inicial C', `C = Ic ÷ [(1 + ic)ⁿ − 1] = ${money(Ic)} ÷ ${num(factor - 1, 5)}.`, 'Para dejar C solo se divide el interés entre ese número.', C, '$'),
      ],
    }, p);
  }

  function compTasa(p) {
    let b, C, Sc;
    if (p) {
      C = p.C; Sc = p.Sc;
      const fq = FQ(p.adj);
      const n = (p.meses * fq.fc) / 12;
      b = mkBase(p.adj, +(Calc.tasaPeriodo(C, Sc, n) * fq.fc * 100).toFixed(3), p.meses);
    } else { b = baseCompuesta(); C = rnd(4, 200) * 500; Sc = round2(Calc.monto(C, b.ic, b.n)); }
    const q = Sc / C;
    const icReal = Calc.tasaPeriodo(C, Sc, b.n);
    return cerrar({
      tema: 'comp',
      tipo: 'Tasa nominal',
      enunciado: (p && p.enunciado) || `Una inversión de <b>${money(C)}</b> generó un monto compuesto de <b>${money(Sc)}</b> en <b>${tiempo(b.meses)}</b>, con capitalización <b>${b.fq.adj}</b>. Determine la tasa nominal anual (en %).`,
      campos: [{ label: 'Tasa nominal i', valor: b.i, unidad: '%', tol: 0.06 }],
      datos: [`C = ${money(C)}, Sc = ${money(Sc)}, t = ${tiempo(b.meses)}, capitalización ${b.fq.adj} (fc = ${b.fq.fc})`],
      desarrollo: [
        lineaN(b),
        `ic = (Sc/C)^(1/n) − 1 = (${num(Sc, 2)}/${num(C, 2)})^(1/${b.n}) − 1 = (${num(q, 6)})^(1/${b.n}) − 1 = ${+Math.pow(q, 1 / b.n).toFixed(5)} − 1 = ${+icReal.toFixed(4)}`,
        `i = fc·ic = ${b.fq.fc}·${+icReal.toFixed(4)}`,
      ],
      resultado: `i = ${b.i} % anual capitalizable ${b.fq.nom}`,
      porque: 'Se aplica la raíz enésima para sacar n del exponente, y al final se multiplica por fc para pasar de tasa por período a tasa nominal anual.',
      pasos: [
        pN(b),
        P('Razón Sc/C', `Divide ${money(Sc)} ÷ ${money(C)}.`, 'Esa razón es el factor (1 + ic)ⁿ: cuánto creció cada $1.', q, '', { min: 0.00002, tolRel: 0.0001 }),
        P('Tasa por período (ic)', `Raíz n-ésima: ic = (${num(q, 6)})^(1/${b.n}) − 1. Respóndela en decimal.`, 'La raíz enésima saca n del exponente y deja 1 + ic solo.', icReal, '', { tol: 0.00015 }),
        P('Tasa nominal anual i', `i = fc × ic = ${b.fq.fc} × ic. Respóndela en %.`, 'La tasa por período se multiplica por las veces que se capitaliza al año para volver a la tasa anual.', b.i, '%', { tol: 0.06 }),
      ],
    }, p);
  }

  function compTiempo(p) {
    let b, C, Sc, unidadSalida;
    if (p) {
      b = mkBase(p.adj, p.i, null, 1);
      C = p.C; Sc = p.Sc != null ? p.Sc : C + p.Ic; unidadSalida = p.unidadSalida || 'años';
    } else { b = baseCompuesta(5, 28); C = rnd(4, 200) * 500; Sc = round2(Calc.monto(C, b.ic, b.n)); unidadSalida = 'años'; }
    const q = Sc / C;
    const nReal = Calc.periodos(C, Sc, b.ic);
    const anios = p ? nReal / b.fq.fc : b.meses / 12;
    const enMeses = unidadSalida === 'meses';
    const valor = enMeses ? (nReal * 12) / b.fq.fc : anios;
    const enun = (p && p.enunciado) ||
      `¿En cuántos años una inversión de <b>${money(C)}</b> a una tasa del ${textoCap(b)} se convierte en <b>${money(Sc)}</b>?`;
    return cerrar({
      tema: 'comp',
      tipo: 'Tiempo',
      enunciado: enun,
      campos: [enMeses ? { label: 'Tiempo (meses)', valor, unidad: 'meses', tol: 0.2 } : { label: 'Tiempo (años)', valor, unidad: 'años', tol: 0.03 }],
      datos: [`C = ${money(C)}, Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        `(1 + ic)ⁿ = Sc/C = ${num(q, 6)}`,
        `Con logaritmos (n está en el exponente): n = ln(${num(q, 6)})/ln(${+(1 + b.ic).toFixed(5)}) = ${num(nReal, 4)} ${b.fq.per}`,
        enMeses
          ? `t = n·12/fc = ${num(nReal, 4)}·12/${b.fq.fc} = ${+valor.toFixed(3)} meses`
          : `t = n/fc = ${num(nReal, 4)}/${b.fq.fc} = ${+valor.toFixed(4)} años`,
      ],
      resultado: enMeses ? `t = ${+valor.toFixed(3)} meses` : `t = ${+valor.toFixed(4)} años`,
      porque: 'Como el tiempo está en el exponente, se aplican logaritmos a ambos lados; luego se pasa de períodos a años (÷ fc) o a meses (× 12/fc).',
      pasos: [
        pIc(b),
        P('Razón Sc/C', `Divide ${money(Sc)} ÷ ${money(C)}.`, 'Esa razón es el factor (1 + ic)ⁿ.', q, '', { min: 0.00002, tolRel: 0.0001 }),
        P('Períodos n', `n = ln(${num(q, 6)}) ÷ ln(${+(1 + b.ic).toFixed(5)}).`, 'El tiempo está en el exponente; los logaritmos permiten bajarlo y despejarlo.', nReal, 'períodos', { tol: 0.03 }),
        P(enMeses ? 'Tiempo en meses' : 'Tiempo en años', enMeses ? `t = n × 12 ÷ fc = n × 12 ÷ ${b.fq.fc}.` : `t = n ÷ fc = n ÷ ${b.fq.fc}.`,
          'n está en períodos de capitalización; hay que pasarlo a la unidad que piden.', valor, enMeses ? 'meses' : 'años', { tol: enMeses ? 0.2 : 0.03 }),
      ],
    }, p);
  }

  /* ---------- TEMA 3: anualidades ---------- */
  const unPeriodo = (b) => (b.fq.adj === 'mensual' ? 'mes' : b.fq.per.replace(/s$/, ''));

  function annMonto(p) {
    const b = p ? mkBase(p.adj, p.i, p.meses) : baseCompuesta(6, 30);
    const R = p ? p.R : rnd(4, 120) * 100;
    const pide = (p && p.pide) || ['Sc', 'Ic'];
    const Sc = Calc.montoAnualidad(R, b.ic, b.n);
    const I = Sc - b.n * R;
    const factor = Math.pow(1 + b.ic, b.n);
    const campos = [{ label: 'Balance Sc', valor: Sc, unidad: '$' }];
    const pasos = [
      pIc(b), pN(b), pFactor(b),
      P('Factor de la anualidad', `Calcula [(1 + ic)ⁿ − 1] ÷ ic = (${num(factor, 5)} − 1) ÷ ${dec(b.icPct)}.`,
        'Cada depósito crece distinto tiempo; este factor suma de una vez cuánto vale cada $1 depositado al final de cada período.',
        (factor - 1) / b.ic, '', { min: 0.0002, tolRel: 0.0001 }),
      P('Balance Sc', `Sc = R × factor de la anualidad = ${money(R)} × ese factor.`, 'La renta se multiplica por lo que vale cada $1 depositado periódicamente.', Sc, '$'),
    ];
    const desarrollo = [
      lineaTasa(b), lineaN(b),
      `Sc = R[(1 + ic)ⁿ − 1]/ic = ${money(R)}[(1 + ${dec(b.icPct)})^${b.n} − 1]/${dec(b.icPct)} = ${money(R)}(${num(factor - 1, 5)})/${dec(b.icPct)} = ${money(Sc)}`,
    ];
    if (pide.includes('Ic')) {
      campos.push({ label: 'Intereses Ic', valor: I, unidad: '$' });
      pasos.push(P('Intereses Ic', `Ic = Sc − n·R = Sc − ${b.n} × ${money(R)}.`, 'Lo depositado en total es n·R; lo que sobra en el balance son intereses.', I, '$'));
      desarrollo.push(`Ic = Sc − n·R = ${money(Sc)} − (${b.n})(${money(R)}) = ${money(I)}`);
    }
    return cerrar({
      tema: 'ann',
      tipo: 'Monto de una anualidad vencida',
      enunciado: (p && p.enunciado) || `Una persona deposita <b>${money(R)}</b> al final de cada ${unPeriodo(b)} en una cuenta que paga ${textoCap(b)}. ¿Cuál será el balance al cabo de <b>${tiempo(b.meses)}</b> y cuánto habrá ganado en intereses?`,
      campos,
      datos: [`R = ${money(R)} por período, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo,
      resultado: pide.includes('Ic') ? `Sc = ${money(Sc)}; intereses = ${money(I)}` : `Sc = ${money(Sc)}`,
      porque: 'Lo depositado en total es n·R; todo lo que pase de eso en el balance son intereses.',
      pasos,
    }, p);
  }

  function annRenta(p) {
    let b, R, Sc;
    if (p) { b = mkBase(p.adj, p.i, p.meses); Sc = p.Sc; R = (Sc * b.ic) / (Math.pow(1 + b.ic, b.n) - 1); }
    else { b = baseCompuesta(6, 30); R = rnd(4, 120) * 100; Sc = round2(Calc.montoAnualidad(R, b.ic, b.n)); }
    const pide = (p && p.pide) || ['R', 'Ic'];
    const I = Sc - b.n * R;
    const factor = Math.pow(1 + b.ic, b.n);
    const campos = [{ label: 'Depósito por período R', valor: R, unidad: '$' }];
    const pasos = [
      pIc(b), pN(b), pFactor(b),
      P('Renta R', `R = Sc·ic ÷ [(1 + ic)ⁿ − 1] = ${money(Sc)} × ${dec(b.icPct)} ÷ ${num(factor - 1, 5)}.`, 'La renta se despeja de la fórmula del monto: Sc·ic = R[(1 + ic)ⁿ − 1].', R, '$'),
    ];
    const desarrollo = [
      lineaTasa(b), lineaN(b),
      `R = Sc·ic/[(1 + ic)ⁿ − 1] = ${money(Sc)}(${dec(b.icPct)})/[(1 + ${dec(b.icPct)})^${b.n} − 1] = ${num(Sc * b.ic, 4)}/${num(factor - 1, 5)} = ${money(R)}`,
    ];
    if (pide.includes('Ic')) {
      campos.push({ label: 'Intereses Ic', valor: I, unidad: '$', tolRel: 0.003 });
      pasos.push(P('Intereses Ic', `Ic = Sc − n·R = ${money(Sc)} − ${b.n} × ${money(R)}.`, 'Lo depositado en total es n·R; lo que sobra del monto son intereses.', I, '$', { tolRel: 0.003 }));
      desarrollo.push(`Ic = Sc − n·R = ${money(Sc)} − (${b.n})(${money(R)}) = ${money(I)}`);
    }
    return cerrar({
      tema: 'ann',
      tipo: 'Renta (depósito periódico)',
      enunciado: (p && p.enunciado) || `Se desea acumular <b>${money(Sc)}</b> en <b>${tiempo(b.meses)}</b> con depósitos al final de cada ${b.fq.per.replace(/s$/, '')} en una cuenta que paga ${textoCap(b)}. ¿Cuánto debe ahorrar en cada período y cuáles serían las ganancias por intereses?`,
      campos,
      datos: [`Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo,
      resultado: pide.includes('Ic') ? `R = ${money(R)}; intereses = ${money(I)}` : `R = ${money(R)}`,
      porque: 'La renta se despeja de la fórmula del monto: Sc·ic = R[(1 + ic)ⁿ − 1].',
      pasos,
    }, p);
  }

  function annBalanceExtra(p) {
    const b = p ? mkBase(p.adj, p.i, p.meses) : baseCompuesta(6, 24);
    const R = p ? p.R : rnd(4, 120) * 100;
    const k = p ? p.k : rnd(3, 12);
    const Sc = Calc.montoAnualidad(R, b.ic, b.n);
    const Sk = Sc * Math.pow(1 + b.ic, k);
    const mesesExtra = (k * 12) / b.fq.fc;
    const factor = Math.pow(1 + b.ic, b.n);
    return cerrar({
      tema: 'ann',
      tipo: 'Anualidad con balance posterior',
      enunciado: (p && p.enunciado) || `Daniela ahorra <b>${money(R)}</b> al final de cada ${b.fq.per.replace(/s$/, '')} durante <b>${tiempo(b.meses)}</b> en una cuenta que paga ${textoCap(b)}. ` +
        `a) ¿Cuál es el balance al final del plazo? b) Si no retira ni deposita nada, ¿cuál sería el balance <b>${tiempo(mesesExtra)}</b> después del último depósito?`,
      campos: [
        { label: 'a) Balance al final', valor: Sc, unidad: '$' },
        { label: 'b) Balance posterior', valor: Sk, unidad: '$' },
      ],
      datos: [`R = ${money(R)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, tiempo extra = ${tiempo(mesesExtra)} (${k} ${b.fq.per})`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `a) Sc = R[(1 + ic)ⁿ − 1]/ic = ${money(R)}(${num(factor - 1, 5)})/${dec(b.icPct)} = ${money(Sc)}`,
        `b) Ese monto ahora se capitaliza ${k} períodos más como un capital: Sc(1 + ic)^${k} = ${money(Sc)}(${num(Math.pow(1 + b.ic, k), 5)}) = ${money(Sk)}`,
      ],
      resultado: `a) ${money(Sc)}; b) ${money(Sk)}`,
      porque: 'Después del último depósito ya no hay más depósitos, así que el balance solo crece con la fórmula de monto compuesto.',
      pasos: [
        pIc(b), pN(b), pFactor(b),
        P('a) Balance al final (Sc)', `Sc = R[(1 + ic)ⁿ − 1] ÷ ic = ${money(R)} × (${num(factor, 5)} − 1) ÷ ${dec(b.icPct)}.`, 'Es el monto de una anualidad vencida.', Sc, '$'),
        P(`Factor de ${k} períodos más`, `Calcula (1 + ${dec(b.icPct)})^${k} con 5 decimales. Son ${tiempo(mesesExtra)} = ${k} ${b.fq.per}.`,
          'El tiempo extra también se cuenta en períodos de capitalización.', Math.pow(1 + b.ic, k), '', { min: 0.00002, tolRel: 0.0001 }),
        P('b) Balance posterior', `Sk = Sc × factor = ${money(Sc)} × ${num(Math.pow(1 + b.ic, k), 5)}.`,
          'Ya no hay depósitos: el balance es un solo capital que crece con interés compuesto.', Sk, '$'),
      ],
    }, p);
  }

  function annDepositoInicial(p) {
    let b, R, C0, Sc;
    if (p) { b = mkBase(p.adj, p.i, p.meses); C0 = p.C0; Sc = p.Sc; }
    else { b = baseCompuesta(6, 24); R = rnd(4, 80) * 100; C0 = rnd(4, 40) * 500; Sc = round2(Calc.monto(C0, b.ic, b.n) + Calc.montoAnualidad(R, b.ic, b.n)); }
    const factor = Math.pow(1 + b.ic, b.n);
    const S1 = C0 * factor;
    const S2 = Sc - S1;
    R = (S2 * b.ic) / (factor - 1);
    return cerrar({
      tema: 'ann',
      tipo: 'Depósito inicial + depósitos iguales',
      enunciado: (p && p.enunciado) || `Con un depósito inicial de <b>${money(C0)}</b> y depósitos iguales al final de cada ${b.fq.per.replace(/s$/, '')}, se desea que una cuenta que paga ${textoCap(b)} alcance <b>${money(Sc)}</b> al cabo de <b>${tiempo(b.meses)}</b>. ¿De cuánto debe ser cada depósito periódico?`,
      campos: [{ label: 'Depósito R', valor: R, unidad: '$' }],
      datos: [`C₀ = ${money(C0)}, Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `El depósito inicial crece solo: S₁ = ${money(C0)}(1 + ${dec(b.icPct)})^${b.n} = ${money(S1)}`,
        `Lo que falta lo aportan los depósitos: S₂ = ${money(Sc)} − ${money(S1)} = ${money(S2)}`,
        `R = S₂·ic/[(1 + ic)ⁿ − 1] = ${money(S2)}(${dec(b.icPct)})/${num(factor - 1, 5)} = ${money(R)}`,
      ],
      resultado: `R = ${money(R)}`,
      porque: 'El depósito inicial se capitaliza aparte como un capital; los depósitos periódicos cubren la diferencia hasta la meta.',
      pasos: [
        pIc(b), pN(b), pFactor(b),
        P('Depósito inicial al final (S₁)', `S₁ = C₀ × factor = ${money(C0)} × ${num(factor, 5)}.`, 'El depósito inicial es un solo capital que crece con interés compuesto durante todo el plazo.', S1, '$'),
        P('Lo que deben aportar los depósitos (S₂)', `S₂ = Sc − S₁ = ${money(Sc)} − ${money(S1)}.`, 'La meta se reparte en dos partes: lo que crece el depósito inicial y lo que juntan los depósitos iguales.', S2, '$'),
        P('Depósito R', `R = S₂·ic ÷ [(1 + ic)ⁿ − 1] = ${money(S2)} × ${dec(b.icPct)} ÷ ${num(factor - 1, 5)}.`, 'Se despeja la renta de la fórmula del monto, usando S₂ como monto.', R, '$'),
      ],
    }, p);
  }

  /* ---------- catálogo ---------- */
  const TEMAS = {
    p3: { nombre: 'Práctica 3 · Ecuación de valor y pagos parciales', gens: [pagosParciales, ecuacionValor, pagoFinalFF] },
    comp: { nombre: 'Práctica 4 · Interés compuesto', gens: [compMonto, compCapital, compInteresCapital, compTasa, compTiempo] },
    ann: { nombre: 'Práctica 4 · Anualidades', gens: [annMonto, annRenta, annBalanceExtra, annDepositoInicial] },
  };

  const TIPOS = {
    'Pagos parciales (interés simple)': { tema: 'p3', gen: pagosParciales },
    'Ecuación de valor': { tema: 'p3', gen: ecuacionValor },
    'Pagos parciales con fecha focal': { tema: 'p3', gen: pagoFinalFF },
    'Monto e interés compuesto': { tema: 'comp', gen: compMonto },
    'Capital a partir del monto': { tema: 'comp', gen: compCapital },
    'Capital a partir del interés': { tema: 'comp', gen: compInteresCapital },
    'Tasa nominal': { tema: 'comp', gen: compTasa },
    'Tiempo': { tema: 'comp', gen: compTiempo },
    'Monto de una anualidad vencida': { tema: 'ann', gen: annMonto },
    'Renta (depósito periódico)': { tema: 'ann', gen: annRenta },
    'Anualidad con balance posterior': { tema: 'ann', gen: annBalanceExtra },
    'Depósito inicial + depósitos iguales': { tema: 'ann', gen: annDepositoInicial },
  };

  function generar(temasActivos) {
    const activos = (temasActivos && temasActivos.length ? temasActivos : Object.keys(TEMAS)).filter((t) => TEMAS[t]);
    const tema = pick(activos);
    return pick(TEMAS[tema].gens)();
  }

  function generarTipo(tipo) {
    return TIPOS[tipo].gen();
  }

  const build = { pagosParciales, ecuacionValor, pagoFinalFF, compMonto, compCapital, compInteresCapital, compTasa, compTiempo, annMonto, annRenta, annBalanceExtra, annDepositoInicial };
  const API = { Calc, TEMAS, TIPOS, generar, generarTipo, build, money, num, tiempo, FREQ };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Gen = API;
})(typeof window !== 'undefined' ? window : globalThis);
