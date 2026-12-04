// Pruebas del motor de cálculo y de los generadores. Ejecutar: node tests/test.js
const assert = require('assert');
const { Calc, TEMAS, TIPOS, generar, generarTipo } = require('../js/generators.js');
const Banco = require('../js/ejercicios.js');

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

// Pistas, pasos guiados y coherencia entre pasos y respuestas
function tol(c) {
  if (c.tol != null) return c.tol;
  return Math.max(c.min != null ? c.min : 0.05, (c.tolRel != null ? c.tolRel : 0.001) * Math.abs(c.valor));
}
function validarExtras(q) {
  assert.ok(Array.isArray(q.pistas) && q.pistas.length === 3, 'tres pistas en ' + q.tipo);
  assert.ok(Array.isArray(q.errores) && q.errores.length >= 1, 'errores comunes en ' + q.tipo);
  assert.ok(Array.isArray(q.pasos) && q.pasos.length >= 3, 'pasos en ' + q.tipo);
  q.pasos.forEach((p) => {
    assert.ok(p.titulo && p.que && p.porque, 'texto del paso en ' + q.tipo);
    if (p.valor != null) assert.ok(Number.isFinite(p.valor), 'valor de paso finito en ' + q.tipo);
  });
  // cada respuesta final debe poder obtenerse en algún paso, con la misma tolerancia
  q.campos.forEach((c) => {
    const hay = q.pasos.some((p) => p.valor != null && Math.abs(p.valor - c.valor) <= tol(c));
    assert.ok(hay, `ningún paso entrega "${c.label}" en ${q.tipo}${q.origen ? ' (' + q.origen + ')' : ''}`);
  });
  const txt = JSON.stringify([q.pistas, q.pasos, q.nota || '']);
  assert.ok(!/NaN|undefined|Infinity/.test(txt), 'texto de pasos limpio en ' + q.tipo);
}

// --- Ejercicios exactos del profe: resultados esperados ---
const esperado = {
  'P3 · Ejercicio 1': [5185.48],
  'P3 · Ejercicio 2': [9462.54],
  'P3 · Ejercicio 3': [1220.5],
  'P3 · Ejercicio 4': [269835],
  'P3 · Ejercicio 5': [110875, 25875],
  'P3 · Ejercicio 6': [17995],
  'P3 · Ejercicio 7': [12710.25],
  'P4 · Compuesto 1': [5788.27, 2388.27],
  'P4 · Compuesto 2': [5851.17, 1051.17],
  'P4 · Compuesto 3': [8871.65],
  'P4 · Compuesto 4': [268888.22],
  'P4 · Compuesto 5': [120000],
  'P4 · Compuesto 6': [33025.81, 5669.19],
  'P4 · Compuesto 7': [58000],
  'P4 · Compuesto 8': [15],
  'P4 · Compuesto 9': [690064.85],
  'P4 · Compuesto 10': [3.0232],
  'P4 · Compuesto 11': [1.5],
  'P4 · Compuesto 12': [17],
  'P4 · Compuesto 13': [20],
  'P4 · Compuesto 14': [30],
  'P4 · Anualidad 1': [110718.68],
  'P4 · Anualidad 2': [67729.89, 10129.89],
  'P4 · Anualidad 3': [265543.0, 323933.13],
  'P4 · Anualidad 6': [11000, 17040.2],
  'P4 · Anualidad 8': [5000],
};
assert.strictEqual(Banco.lista.length, 29, 'el banco tiene 29 ejercicios (7 de la P3, 14 de interés compuesto y 8 de anualidades)');
Banco.lista.forEach((q) => {
  assert.ok(q.profe && q.origen, 'origen del ejercicio');
  validarExtras(q);
  const esp = esperado[q.origen];
  if (esp) esp.forEach((v, k) => casi(q.campos[k].valor, v, Math.max(0.011, Math.abs(v) * 1e-6 + 0.011), q.origen));
  const texto = [q.enunciado, ...q.datos, ...q.desarrollo, q.resultado].join(' ');
  assert.ok(!/NaN|undefined|Infinity/.test(texto), 'texto limpio en ' + q.origen);
});
// el ejercicio 4 y el 5 de anualidades (repetidos en la práctica) dan lo mismo
const a4 = Banco.lista.find((q) => q.origen === 'P4 · Anualidad 4');
const a5 = Banco.lista.find((q) => q.origen === 'P4 · Anualidad 5');
casi(a4.campos[0].valor, a5.campos[0].valor, 1e-9, 'anualidad 4 = 5');
// todos los tipos tienen al menos un ejercicio del profe y se generan por nombre
Object.keys(TIPOS).forEach((t) => {
  assert.ok(Banco.lista.some((q) => q.tipo === t), 'sin ejercicio del profe para ' + t);
  assert.strictEqual(generarTipo(t).tipo, t);
});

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
  validarExtras(q);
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
