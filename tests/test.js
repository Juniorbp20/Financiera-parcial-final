// Pruebas del motor de cálculo y de los generadores. Ejecutar: node tests/test.js
const assert = require('assert');
const { Calc, TEMAS, generar } = require('../js/generators.js');

const casi = (a, b, tol = 0.01, msg = '') =>
  assert.ok(Math.abs(a - b) <= tol, `${msg} esperado ${b}, obtenido ${a}`);

// --- Práctica 3 (soluciones calculadas a mano) ---
const e1 = Calc.ecuacion({
  deudas: [
    { monto: 3800, T: 12, r: 0.06, v: 5 },
    { monto: 1500, T: 15, r: 0.08, v: 8 },
    { monto: 600, T: 3, r: 0, v: 3 },
  ],
  pagos: [{ a: 1200, m: 0 }],
  y: 0.05,
  F: 12,
});
casi(e1.X, 5185.48, 0.01, 'P3 ej.1');

// ejemplo de clase (semana 7): Katherine -> 1,517.75
const kat = Calc.ecuacion({
  deudas: [{ monto: 1000, T: 18, r: 0.04, v: 6 }, { monto: 2500, T: 9, r: 0, v: 9 }],
  pagos: [{ a: 2000, m: 0 }], y: 0.05, F: 12,
});
casi(kat.X, 1517.75, 0.005, 'Katherine');

// ejemplo de clase (semana 8): 2,781.25 y 8,526
casi(Calc.parciales(8000, 0.05, 12, [[5, 3000], [9, 2500]]).saldo, 2781.25, 0.01, 'semana 8 ej.1');
casi(Calc.parciales(15000, 0.12, 18, [[4, 3500], [10, 4800]]).saldo, 8526, 0.01, 'semana 8 ej.2');

casi(Calc.parciales(3000, 0.06, 12, [[4, 800], [7, 1100]]).saldo, 1220.5, 0.01, 'P3 ej.3');
casi(Calc.parciales(310000, 0.14, 24, [[6, 30000], [15, 65000], [20, 18000]]).saldo, 269835, 0.01, 'P3 ej.4');
casi(Calc.parciales(220000, 0.15, 14, [[4, 50000], [8, 85000]]).saldo, 110875, 0.01, 'P3 ej.5');
casi(Calc.parciales(75000, 0.22, 8, [[2, 28000], [5, 35000]]).saldo, 17995, 0.01, 'P3 ej.6');
casi(Calc.parciales(27900, 0.09, 18, [[3, 7900], [13, 9800]]).saldo, 12710.25, 0.01, 'P3 ej.7');

// --- Práctica 4: interés compuesto ---
casi(Calc.monto(3400, 0.03, 18), 5788.27, 0.01, 'P4 ej.1');
casi(Calc.monto(340000, 0.06, 10) - 340000, 268888.22, 0.01, 'P4 ej.4');
casi(Calc.capital(38695, 0.02, 8), 33025.81, 0.01, 'P4 ej.6');
casi(Calc.capital(2000000, 0.03, 36), 690064.85, 0.01, 'P4 ej.9');
casi(Calc.tasaPeriodo(7500, 11635, 9) * 3, 0.15, 0.001, 'P4 ej.8');
casi(Calc.periodos(41400, 41400 + 8076.83, 0.02) / 6, 1.5, 0.001, 'P4 ej.11');
casi(Calc.tasaPeriodo(88500, 138029.8, 18) * 12, 0.30, 0.001, 'P4 ej.14');

// --- Anualidades (ejemplos de la semana 12) ---
casi(Calc.montoAnualidad(20000, 0.05, 4), 86202.5, 0.01, 'sem.12 ej.1');
casi(Calc.montoAnualidad(1450, 0.03, 36), 91750.1192, 0.01, 'sem.12 ej.2');
casi(Calc.renta(120000, 0.04, 12), 7986.2607, 0.01, 'sem.12 renta');

// --- Generadores: muchas preguntas aleatorias ---
let total = 0;
const porTipo = {};
for (let k = 0; k < 30000; k++) {
  const q = generar();
  total++;
  porTipo[q.tipo] = (porTipo[q.tipo] || 0) + 1;
  assert.ok(q.enunciado && q.datos.length && q.desarrollo.length && q.resultado && q.porque, 'campos de ' + q.tipo);
  assert.ok(q.campos.length >= 1);
  q.campos.forEach((c) => {
    assert.ok(Number.isFinite(c.valor), 'valor finito en ' + q.tipo);
    if (c.unidad === '$') assert.ok(c.valor > 0, `valor positivo en ${q.tipo}: ${c.valor}`);
  });
  const texto = [q.enunciado, ...q.datos, ...q.desarrollo, q.resultado].join(' ');
  assert.ok(!/NaN|undefined|Infinity/.test(texto), 'texto limpio en ' + q.tipo + ': ' + texto);
}

// Cada tema genera todos sus tipos
Object.entries(TEMAS).forEach(([k, t]) => {
  t.gens.forEach((g) => {
    for (let i = 0; i < 2000; i++) g();
  });
});

console.log('OK:', total, 'preguntas aleatorias válidas');
console.log(porTipo);
