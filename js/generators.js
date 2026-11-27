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

  function baseCompuesta(nMin = 6, nMax = 30) {
    const fq = pick(FREQ);
    const icPct = pick(fq.ics);
    const i = +(icPct * fq.fc).toFixed(3); // tasa nominal anual en %
    const n = fq.fc === 12 ? rnd(Math.max(nMin, 12), Math.max(nMax, 36)) : rnd(nMin, nMax);
    const meses = (n * 12) / fq.fc;
    return { fq, icPct, ic: icPct / 100, i, n, meses };
  }

  function lineaTasa(b) {
    return `ic = ${b.i}/${b.fq.fc} = ${b.icPct} % = ${dec(b.icPct)}`;
  }
  function lineaN(b) {
    const anios = +(b.meses / 12).toFixed(4);
    return `n = ${anios}·${b.fq.fc} = ${b.n} ${b.fq.per}`;
  }

  /* ---------- TEMA 1: Práctica 3 ---------- */
  function pagosParciales() {
    const C = rnd(10, 160) * 500;
    const i = pick([6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 22]);
    const N = pick([8, 10, 12, 15, 18, 24]);
    const m1 = rnd(2, Math.floor(N / 2));
    const m2 = rnd(m1 + 1, N - 1);
    const a1 = Math.round((C * rnd(15, 30)) / 100 / 100) * 100;
    const a2 = Math.round((C * rnd(15, 30)) / 100 / 100) * 100;
    const r = Calc.parciales(C, i / 100, N, [[m1, a1], [m2, a2]]);
    const d = dec(i);
    return {
      tema: 'p3',
      tipo: 'Pagos parciales (interés simple)',
      enunciado:
        `Una deuda de <b>${money(C)}</b> se pactó con una tasa de interés simple del <b>${i} %</b> anual y vence en <b>${tiempo(N)}</b>. ` +
        `El deudor realiza un abono de <b>${money(a1)}</b> a los <b>${tiempo(m1)}</b> y otro de <b>${money(a2)}</b> a los <b>${tiempo(m2)}</b> de haber contraído la deuda. ` +
        `Determine el saldo pendiente en la fecha de vencimiento.`,
      campos: [{ label: 'Saldo pendiente', valor: r.saldo, unidad: '$' }],
      datos: [
        `C = ${money(C)}, i = ${i} % simple anual, plazo = ${N} meses`,
        `Abono 1 = ${money(a1)} a los ${m1} meses; abono 2 = ${money(a2)} a los ${m2} meses`,
        'Fecha de comparación: el vencimiento de la deuda (mes ' + N + ')',
      ],
      desarrollo: [
        `Monto de la deuda: ${money(C)}(1 + ${d}·${N}/12) = ${money(r.S)}`,
        `Abono 1 trasladado ${N - m1} meses: ${money(a1)}(1 + ${d}·${N - m1}/12) = ${money(r.tr[0])}`,
        `Abono 2 trasladado ${N - m2} meses: ${money(a2)}(1 + ${d}·${N - m2}/12) = ${money(r.tr[1])}`,
        `Saldo = ${money(r.S)} − ${money(r.tr[0])} − ${money(r.tr[1])}`,
      ],
      resultado: `Saldo pendiente = ${money(r.saldo)}`,
      porque: 'Los abonos ganan interés desde que se hacen hasta el vencimiento, por eso se trasladan a esa fecha antes de restarlos del monto.',
    };
  }

  function ecuacionValor() {
    const y = pick([4, 5, 6, 7, 8]);
    // deuda 1 y 2 con interés, deuda 3 sin interés
    const v1 = rnd(3, 9), T1 = v1 + pick([4, 6, 7, 9]), r1 = pick([4, 5, 6, 7, 8, 9]);
    const v2 = rnd(4, 10), T2 = v2 + pick([3, 4, 6, 8]), r2 = pick([5, 6, 7, 8, 9]);
    const v3 = rnd(2, 8);
    const D1 = rnd(10, 60) * 100, D2 = rnd(8, 40) * 100, D3 = rnd(3, 20) * 100;
    const F = pick([12, 15, 18]);
    const deudas = [
      { monto: D1, T: T1, r: r1 / 100, v: v1 },
      { monto: D2, T: T2, r: r2 / 100, v: v2 },
      { monto: D3, T: v3, r: 0, v: v3 },
    ];
    const total = Calc.ecuacion({ deudas, pagos: [], y: y / 100, F }).X;
    const P0 = Math.round((total * rnd(20, 35)) / 100 / 100) * 100;
    const pagos = [{ a: P0, m: 0 }];
    const r = Calc.ecuacion({ deudas, pagos, y: y / 100, F });
    const yd = dec(y);
    const L = [];
    deudas.slice(0, 2).forEach((dd, k) => {
      const n = k + 1;
      L.push(
        `Deuda ${n}: ${money(dd.monto)}(1 + ${dec(dd.r * 100)}·${dd.T}/12) = ${money(r.dd[k].monto)}; trasladada ${F - dd.v} meses: ` +
          `${money(r.dd[k].monto)}(1 + ${yd}·${F - dd.v}/12) = ${money(r.dd[k].enFF)}`
      );
    });
    L.push(`Deuda 3 (sin interés): ${money(D3)}(1 + ${yd}·${F - v3}/12) = ${money(r.dd[2].enFF)}`);
    L.push(`Pago inmediato: ${money(P0)}(1 + ${yd}·${F}/12) = ${money(r.pp[0])}`);
    L.push(`Ecuación de valor: X + ${money(r.pp[0])} = ${money(sumar(r.dd.map((d) => d.enFF)))}`);
    return {
      tema: 'p3',
      tipo: 'Ecuación de valor',
      enunciado:
        `Una persona debe <b>${money(D1)}</b> con vencimiento en ${tiempo(v1)}, contratado originalmente a ${tiempo(T1)} con interés simple del ${r1} %. ` +
        `Debe además <b>${money(D2)}</b> con vencimiento en ${tiempo(v2)}, contratado originalmente a ${tiempo(T2)} al ${r2} %, y <b>${money(D3)}</b> con vencimiento en ${tiempo(v3)}, sin intereses. ` +
        `Desea pagar <b>${money(P0)}</b> de inmediato y liquidar el resto con un pago único dentro de <b>${tiempo(F)}</b>, suponiendo un rendimiento del <b>${y} %</b>. ¿De cuánto debe ser el pago único?`,
      campos: [{ label: 'Pago único X', valor: r.X, unidad: '$' }],
      datos: [
        `Rendimiento = ${y} %, fecha focal (FF) = mes ${F} (fecha del pago único)`,
        `Deuda 1: ${money(D1)}, vence en ${v1} meses, contrato a ${T1} meses al ${r1} %`,
        `Deuda 2: ${money(D2)}, vence en ${v2} meses, contrato a ${T2} meses al ${r2} %`,
        `Deuda 3: ${money(D3)}, vence en ${v3} meses, sin interés. Pagos: ${money(P0)} hoy y X en el mes ${F}`,
      ],
      desarrollo: L,
      resultado: `X = ${money(r.X)}`,
      porque: 'Primero se calcula cuánto vale cada deuda en su vencimiento (tasa del contrato); luego todo se lleva a la fecha focal con la tasa de rendimiento y se igualan deudas y pagos.',
    };
  }

  function pagoFinalFF() {
    const C = rnd(40, 200) * 1000;
    const i = pick([12, 14, 15, 16, 18]);
    const N = pick([12, 14, 15, 18]);
    const m1 = pick([3, 4, 5]);
    const m2 = pick([7, 8, 9]);
    const a1 = Math.round((C * 0.22) / 1000) * 1000;
    const a2 = Math.round((C * 0.38) / 1000) * 1000;
    const r = Calc.parciales(C, i / 100, N, [[m1, a1], [m2, a2]]);
    const intereses = a1 + a2 + r.saldo - C;
    const d = dec(i);
    return {
      tema: 'p3',
      tipo: 'Pagos parciales con fecha focal',
      enunciado:
        `Una persona adquiere una deuda de <b>${money(C)}</b> con interés simple anual del <b>${i} %</b>. Se compromete a saldarla con tres pagos: ` +
        `<b>${money(a1)}</b> a los ${m1} meses, <b>${money(a2)}</b> a los ${m2} meses y un pago final al cumplirse ${tiempo(N)}. ` +
        `Con fecha focal en el mes ${N}, determine el valor del último pago y el total de intereses pagados.`,
      campos: [
        { label: 'Último pago', valor: r.saldo, unidad: '$' },
        { label: 'Intereses pagados', valor: intereses, unidad: '$' },
      ],
      datos: [
        `C = ${money(C)}, i = ${i} % simple, FF = mes ${N}`,
        `Pagos: ${money(a1)} (mes ${m1}), ${money(a2)} (mes ${m2}) y X (mes ${N})`,
      ],
      desarrollo: [
        `Deuda en la FF: ${money(C)}(1 + ${d}·${N}/12) = ${money(r.S)}`,
        `Pago 1: ${money(a1)}(1 + ${d}·${N - m1}/12) = ${money(r.tr[0])}`,
        `Pago 2: ${money(a2)}(1 + ${d}·${N - m2}/12) = ${money(r.tr[1])}`,
        `X + ${money(r.tr[0])} + ${money(r.tr[1])} = ${money(r.S)}, entonces X = ${money(r.saldo)}`,
        `Intereses pagados = total pagado − capital = (${money(a1)} + ${money(a2)} + ${money(r.saldo)}) − ${money(C)}`,
      ],
      resultado: `Último pago = ${money(r.saldo)}; intereses pagados = ${money(intereses)}`,
      porque: 'Los intereses pagados son lo que se paga en total menos el capital recibido.',
    };
  }

  /* ---------- TEMA 2: interés compuesto ---------- */
  function textoCap(b) {
    return `<b>${b.i} %</b> anual capitalizable <b>${b.fq.nom}</b>`;
  }

  function compMonto() {
    const b = baseCompuesta();
    const C = rnd(4, 200) * 500;
    const Sc = Calc.monto(C, b.ic, b.n);
    const Ic = Sc - C;
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'comp',
      tipo: 'Monto e interés compuesto',
      enunciado: `Se invierten <b>${money(C)}</b> a una tasa del ${textoCap(b)} durante <b>${tiempo(b.meses)}</b>. Calcule el monto compuesto y el interés compuesto generado.`,
      campos: [
        { label: 'Monto compuesto Sc', valor: Sc, unidad: '$' },
        { label: 'Interés compuesto Ic', valor: Ic, unidad: '$' },
      ],
      datos: [`C = ${money(C)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `Sc = C(1 + ic)ⁿ = ${money(C)}(1 + ${dec(b.icPct)})^${b.n} = ${money(C)}(${num(factor, 5)}) = ${money(Sc)}`,
        `Ic = Sc − C = ${money(Sc)} − ${money(C)} = ${money(Ic)}`,
      ],
      resultado: `Sc = ${money(Sc)}; Ic = ${money(Ic)}`,
      porque: 'La tasa anual se divide entre las veces que se capitaliza al año (ic) y el tiempo se multiplica por esas mismas veces (n).',
    };
  }

  function compCapital() {
    const b = baseCompuesta();
    const C = rnd(4, 200) * 500;
    const Sc = round2(Calc.monto(C, b.ic, b.n));
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'comp',
      tipo: 'Capital a partir del monto',
      enunciado: `Un inversionista recibió <b>${money(Sc)}</b> al finalizar una inversión de <b>${tiempo(b.meses)}</b> pactada a una tasa del ${textoCap(b)}. ¿Cuál fue el capital invertido?`,
      campos: [{ label: 'Capital C', valor: C, unidad: '$' }],
      datos: [`Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `C = Sc/(1 + ic)ⁿ = ${money(Sc)}/(1 + ${dec(b.icPct)})^${b.n} = ${money(Sc)}/${num(factor, 5)}`,
      ],
      resultado: `C = ${money(C)}`,
      porque: 'Para quitar el factor (1 + ic)ⁿ que multiplica al capital, se divide el monto entre ese factor.',
    };
  }

  function compInteresCapital() {
    const b = baseCompuesta();
    const C = rnd(4, 200) * 500;
    const Ic = round2(Calc.monto(C, b.ic, b.n) - C);
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'comp',
      tipo: 'Capital a partir del interés',
      enunciado: `Un certificado financiero con tasa del ${textoCap(b)} produjo, al cabo de <b>${tiempo(b.meses)}</b>, una ganancia de <b>${money(Ic)}</b>. Determine el valor de la inversión inicial.`,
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
    };
  }

  function compTasa() {
    const b = baseCompuesta();
    const C = rnd(4, 200) * 500;
    const Sc = round2(Calc.monto(C, b.ic, b.n));
    const q = Sc / C;
    return {
      tema: 'comp',
      tipo: 'Tasa nominal',
      enunciado: `Una inversión de <b>${money(C)}</b> generó un monto compuesto de <b>${money(Sc)}</b> en <b>${tiempo(b.meses)}</b>, con capitalización <b>${b.fq.adj}</b>. Determine la tasa nominal anual (en %).`,
      campos: [{ label: 'Tasa nominal i', valor: b.i, unidad: '%', tol: 0.06 }],
      datos: [`C = ${money(C)}, Sc = ${money(Sc)}, t = ${tiempo(b.meses)}, capitalización ${b.fq.adj} (fc = ${b.fq.fc})`],
      desarrollo: [
        lineaN(b),
        `ic = (Sc/C)^(1/n) − 1 = (${num(Sc, 2)}/${num(C, 2)})^(1/${b.n}) − 1 = (${num(q, 6)})^(1/${b.n}) − 1 = ${+Math.pow(q, 1 / b.n).toFixed(5)} − 1 = ${+(Calc.tasaPeriodo(C, Sc, b.n)).toFixed(4)}`,
        `i = fc·ic = ${b.fq.fc}·${+(Calc.tasaPeriodo(C, Sc, b.n)).toFixed(4)}`,
      ],
      resultado: `i = ${b.i} % anual capitalizable ${b.fq.nom}`,
      porque: 'Se aplica la raíz enésima para sacar n del exponente, y al final se multiplica por fc para pasar de tasa por período a tasa nominal anual.',
    };
  }

  function compTiempo() {
    const b = baseCompuesta(5, 28);
    const C = rnd(4, 200) * 500;
    const Sc = round2(Calc.monto(C, b.ic, b.n));
    const q = Sc / C;
    const nReal = Calc.periodos(C, Sc, b.ic);
    const anios = b.meses / 12;
    return {
      tema: 'comp',
      tipo: 'Tiempo',
      enunciado: `¿En cuántos años una inversión de <b>${money(C)}</b> a una tasa del ${textoCap(b)} se convierte en <b>${money(Sc)}</b>?`,
      campos: [{ label: 'Tiempo (años)', valor: anios, unidad: 'años', tol: 0.03 }],
      datos: [`C = ${money(C)}, Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        `(1 + ic)ⁿ = Sc/C = ${num(q, 6)}`,
        `Con logaritmos (n está en el exponente): n = ln(${num(q, 6)})/ln(${+(1 + b.ic).toFixed(5)}) =${num(nReal, 3)} ≈ ${b.n} ${b.fq.per}`,
        `t = n/fc = ${b.n}/${b.fq.fc} = ${+anios.toFixed(4)} años`,
      ],
      resultado: `t = ${+anios.toFixed(4)} años (${tiempo(b.meses)})`,
      porque: 'Como el tiempo está en el exponente, se aplican logaritmos a ambos lados; luego se divide n entre fc para pasar de períodos a años.',
    };
  }

  /* ---------- TEMA 3: anualidades ---------- */
  function annMonto() {
    const b = baseCompuesta(6, 30);
    const R = rnd(4, 120) * 100;
    const Sc = Calc.montoAnualidad(R, b.ic, b.n);
    const I = Sc - b.n * R;
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'ann',
      tipo: 'Monto de una anualidad vencida',
      enunciado: `Una persona deposita <b>${money(R)}</b> al final de cada ${b.fq.adj === 'mensual' ? 'mes' : b.fq.per.replace(/s$/, '')} en una cuenta que paga ${textoCap(b)}. ¿Cuál será el balance al cabo de <b>${tiempo(b.meses)}</b> y cuánto habrá ganado en intereses?`,
      campos: [
        { label: 'Balance Sc', valor: Sc, unidad: '$' },
        { label: 'Intereses Ic', valor: I, unidad: '$' },
      ],
      datos: [`R = ${money(R)} por período, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `Sc = R[(1 + ic)ⁿ − 1]/ic = ${money(R)}[(1 + ${dec(b.icPct)})^${b.n} − 1]/${dec(b.icPct)} = ${money(R)}(${num(factor - 1, 5)})/${dec(b.icPct)} = ${money(Sc)}`,
        `Ic = Sc − n·R = ${money(Sc)} − (${b.n})(${money(R)}) = ${money(I)}`,
      ],
      resultado: `Sc = ${money(Sc)}; intereses = ${money(I)}`,
      porque: 'Lo depositado en total es n·R; todo lo que pase de eso en el balance son intereses.',
    };
  }

  function annRenta() {
    const b = baseCompuesta(6, 30);
    const R = rnd(4, 120) * 100;
    const Sc = round2(Calc.montoAnualidad(R, b.ic, b.n));
    const I = Sc - b.n * R;
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'ann',
      tipo: 'Renta (depósito periódico)',
      enunciado: `Se desea acumular <b>${money(Sc)}</b> en <b>${tiempo(b.meses)}</b> con depósitos al final de cada ${b.fq.per.replace(/s$/, '')} en una cuenta que paga ${textoCap(b)}. ¿Cuánto debe ahorrar en cada período y cuáles serían las ganancias por intereses?`,
      campos: [
        { label: 'Depósito por período R', valor: R, unidad: '$' },
        { label: 'Intereses Ic', valor: I, unidad: '$', tolRel: 0.003 },
      ],
      datos: [`Sc = ${money(Sc)}, i = ${b.i} % ${b.fq.adj}, t = ${tiempo(b.meses)}, fc = ${b.fq.fc}`],
      desarrollo: [
        lineaTasa(b),
        lineaN(b),
        `R = Sc·ic/[(1 + ic)ⁿ − 1] = ${money(Sc)}(${dec(b.icPct)})/[(1 + ${dec(b.icPct)})^${b.n} − 1] = ${num(Sc * b.ic, 4)}/${num(factor - 1, 5)} = ${money(R)}`,
        `Ic = Sc − n·R = ${money(Sc)} − (${b.n})(${money(R)}) = ${money(I)}`,
      ],
      resultado: `R = ${money(R)}; intereses = ${money(I)}`,
      porque: 'La renta se despeja de la fórmula del monto: Sc·ic = R[(1 + ic)ⁿ − 1].',
    };
  }

  function annBalanceExtra() {
    const b = baseCompuesta(6, 24);
    const R = rnd(4, 120) * 100;
    const k = rnd(3, 12);
    const Sc = Calc.montoAnualidad(R, b.ic, b.n);
    const Sk = Sc * Math.pow(1 + b.ic, k);
    const mesesExtra = (k * 12) / b.fq.fc;
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'ann',
      tipo: 'Anualidad con balance posterior',
      enunciado: `Daniela ahorra <b>${money(R)}</b> al final de cada ${b.fq.per.replace(/s$/, '')} durante <b>${tiempo(b.meses)}</b> en una cuenta que paga ${textoCap(b)}. ` +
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
    };
  }

  function annDepositoInicial() {
    const b = baseCompuesta(6, 24);
    const R = rnd(4, 80) * 100;
    const C0 = rnd(4, 40) * 500;
    const Sc = round2(Calc.monto(C0, b.ic, b.n) + Calc.montoAnualidad(R, b.ic, b.n));
    const S1 = Calc.monto(C0, b.ic, b.n);
    const S2 = Sc - S1;
    const factor = Math.pow(1 + b.ic, b.n);
    return {
      tema: 'ann',
      tipo: 'Depósito inicial + depósitos iguales',
      enunciado: `Con un depósito inicial de <b>${money(C0)}</b> y depósitos iguales al final de cada ${b.fq.per.replace(/s$/, '')}, se desea que una cuenta que paga ${textoCap(b)} alcance <b>${money(Sc)}</b> al cabo de <b>${tiempo(b.meses)}</b>. ¿De cuánto debe ser cada depósito periódico?`,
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
    };
  }

  /* ---------- catálogo ---------- */
  const TEMAS = {
    p3: { nombre: 'Práctica 3 · Ecuación de valor y pagos parciales', gens: [pagosParciales, ecuacionValor, pagoFinalFF] },
    comp: { nombre: 'Práctica 4 · Interés compuesto', gens: [compMonto, compCapital, compInteresCapital, compTasa, compTiempo] },
    ann: { nombre: 'Práctica 4 · Anualidades', gens: [annMonto, annRenta, annBalanceExtra, annDepositoInicial] },
  };

  function generar(temasActivos) {
    const activos = (temasActivos && temasActivos.length ? temasActivos : Object.keys(TEMAS)).filter((t) => TEMAS[t]);
    const tema = pick(activos);
    return pick(TEMAS[tema].gens)();
  }

  const API = { Calc, TEMAS, generar, money, num, tiempo, FREQ };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Gen = API;
})(typeof window !== 'undefined' ? window : globalThis);
