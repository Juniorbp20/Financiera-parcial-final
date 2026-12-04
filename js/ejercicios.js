/* Ejercicios exactos de las Prácticas 3 y 4 (MAT-1430), con enunciados y números del profesor.
 * Se resuelven con los mismos generadores que las preguntas aleatorias.
 */
(function (root) {
  'use strict';
  const Gen = typeof module !== 'undefined' && module.exports ? require('./generators.js') : root.Gen;
  const B = Gen.build;

  const defs = [
    /* ---------- Práctica 3 ---------- */
    ['P3 · Ejercicio 1', () => B.ecuacionValor({
      deudas: [
        { monto: 3800, T: 12, r: 6, v: 5 },
        { monto: 1500, T: 15, r: 8, v: 8 },
        { monto: 600, T: 3, r: 0, v: 3 },
      ],
      pagos: [{ a: 1200, m: 0 }], y: 5, F: 12,
      enunciado: 'José debe <b>$3,800</b> con vencimiento en 5 meses, contratado originalmente a un año con una tasa de interés simple del 6 %. Además, debe <b>$1,500</b> con vencimiento en 8 meses a una tasa de interés simple del 8 %, contratado originalmente a 1 año y 3 meses. También debe <b>$600</b> con vencimiento en 3 meses, sin intereses. José desea realizar un pago inmediato de <b>$1,200</b> y liquidar el resto mediante un pago único dentro de un año, considerando un rendimiento del 5 %. ¿De cuánto debe ser el pago único para que el acreedor acepte la propuesta?',
    })],
    ['P3 · Ejercicio 2', () => B.ecuacionValor({
      deudas: [
        { monto: 1800, T: 0, r: 0, v: 0 },
        { monto: 2650, T: 14, r: 7, v: 8 },
        { monto: 4000, T: 12, r: 9, v: 12 },
      ],
      pagos: [], y: 6, F: 18,
      enunciado: 'Determinar el pago único equivalente de las siguientes obligaciones, suponiendo una tasa de interés simple del 6 %, si se decide efectuar el pago dentro de 1 año y 6 meses: <b>$1,800</b> con vencimiento hoy, sin intereses; <b>$2,650</b> con vencimiento en 8 meses a una tasa del 7 %, contratado originalmente a 1 año y 2 meses; <b>$4,000</b> con vencimiento en 1 año a una tasa del 9 %.',
      nota: 'La tercera deuda vence en 1 año y no se indica otro plazo de contrato, así que su plazo original es también 1 año (4,000 al 9 % por 1 año).',
    })],
    ['P3 · Ejercicio 3', () => B.pagosParciales({
      C: 3000, i: 6, N: 12, abonos: [[4, 800], [7, 1100]],
      enunciado: 'Una deuda de <b>$3,000</b>, pactada con una tasa de interés simple del 6 % anual y vencimiento en un año, recibe un primer pago de <b>$800</b> cuatro meses después de haber sido contraída. Posteriormente, se realiza un segundo pago de <b>$1,100</b> a los siete meses de haber contraído la deuda. Determinar el saldo pendiente al vencimiento de la deuda.',
    })],
    ['P3 · Ejercicio 4', () => B.pagosParciales({
      C: 310000, i: 14, N: 24, abonos: [[6, 30000], [15, 65000], [20, 18000]],
      enunciado: 'Javier compra un automóvil cuyo precio de contado es de <b>$360,000</b> y realiza un pago inicial de <b>$50,000</b>. El saldo restante se financia a una tasa de interés simple del 14 % anual durante un período de dos años. Además, Javier efectúa los siguientes pagos parciales: <b>$30,000</b> a los 6 meses de haber contraído la deuda, <b>$65,000</b> al cabo de 1 año y 3 meses y <b>$18,000</b> al cabo de 1 año y 8 meses. Determinar el valor de la deuda pendiente al final de los 2 años.',
      nota: 'La deuda que gana interés es el saldo financiado: 360,000 − 50,000 = 310,000.',
    })],
    ['P3 · Ejercicio 5', () => B.pagoFinalFF({
      C: 220000, i: 15, N: 14, abonos: [[4, 50000], [8, 85000]],
      enunciado: 'Una persona adquiere una deuda de <b>$220,000.00</b> con una tasa de interés simple anual del 15 %. Se compromete a saldarla mediante tres pagos: <b>$50,000.00</b> a los 4 meses, <b>$85,000.00</b> a los 8 meses y un pago final al finalizar 14 meses. Determine el valor del último pago utilizando como fecha focal (FF) el mes 14. Asimismo, calcule el monto total de intereses pagados.',
    })],
    ['P3 · Ejercicio 6', () => B.pagosParciales({
      C: 75000, i: 22, N: 8, abonos: [[2, 28000], [5, 35000]],
      enunciado: 'Juan Marte contrajo una deuda por <b>$75,000.00</b> a 8 meses de plazo con una tasa de interés simple anual del 22 %. Durante la vigencia de la obligación realizó los siguientes abonos: <b>$28,000.00</b> a los 2 meses y <b>$35,000.00</b> a los 5 meses. Determine el saldo pendiente por pagar en la fecha de vencimiento.',
    })],
    ['P3 · Ejercicio 7', () => B.pagosParciales({
      C: 27900, i: 9, N: 18, abonos: [[3, 7900], [13, 9800]],
      enunciado: 'El señor García contrajo una deuda de <b>$27,900</b> con una tasa de interés simple anual del 9 %, la cual vence en un año y medio. Tres meses después de haber contraído la deuda, realiza un primer abono de <b>$7,900</b>. Posteriormente, trece meses después de haber adquirido la obligación, efectúa un segundo abono de <b>$9,800</b>. Determine cuánto deberá pagar el señor García en la fecha de vencimiento para liquidar completamente la deuda.',
    })],

    /* ---------- Práctica 4 · Interés compuesto ---------- */
    ['P4 · Compuesto 1', () => B.compMonto({
      adj: 'cuatrimestral', i: 9, meses: 72, C: 3400,
      enunciado: 'María realiza una inversión de <b>$3,400</b> durante 6 años a una tasa del 9 % convertible cuatrimestralmente. Calcule el monto compuesto acumulado al final de la inversión y determine el interés compuesto generado.',
    })],
    ['P4 · Compuesto 2', () => B.compMonto({
      adj: 'trimestral', i: 8, meses: 30, C: 4800,
      enunciado: 'Carlos invierte <b>$4,800</b> a una tasa del 8 % convertible trimestralmente durante 2 años y 6 meses. Halle el interés compuesto producido por la inversión y determine el monto compuesto acumulado al finalizar el período.',
    })],
    ['P4 · Compuesto 3', () => B.compMonto({
      adj: 'semestral', i: 5, meses: 36, C: 7650, pide: ['Sc'],
      enunciado: 'Ana realiza una inversión de <b>$7,650</b> a una tasa anual del 5 % convertible semestralmente durante 3 años. Calcule el monto compuesto acumulado al término de la inversión.',
    })],
    ['P4 · Compuesto 4', () => B.compMonto({
      adj: 'cuatrimestral', i: 18, meses: 40, C: 340000, pide: ['Ic'],
      enunciado: 'Luis mantiene una deuda de <b>$340,000</b> a una tasa del 18 % capitalizable cuatrimestralmente durante un período de 3 años y 4 meses. Determine el interés compuesto generado por la deuda.',
    })],
    ['P4 · Compuesto 5', () => B.compInteresCapital({
      adj: 'bimestral', i: 12, meses: 20, Ic: 26279.3304,
      enunciado: 'Sofía posee un certificado financiero con una tasa del 12 % convertible bimestralmente. Al finalizar un período de 1 año y 8 meses, el certificado produjo una ganancia de <b>$26,279.3304</b>. Determine el valor de la inversión inicial.',
    })],
    ['P4 · Compuesto 6', () => B.compCapital({
      adj: 'trimestral', i: 8, meses: 24, Sc: 38695, pide: ['C', 'Ic'],
      enunciado: 'Pedro recibió un monto compuesto de <b>$38,695</b> al finalizar una inversión realizada hace 2 años. La tasa de interés pactada fue del 8 % anual capitalizable trimestralmente. Determine: a) el capital invertido hace 2 años; b) el interés compuesto obtenido durante la inversión.',
    })],
    ['P4 · Compuesto 7', () => B.compCapital({
      adj: 'bimestral', i: 18, meses: 20, Sc: 77947.16,
      enunciado: 'Laura recibió un monto compuesto de <b>$77,947.16</b> correspondiente a una inversión realizada hace 1 año y 8 meses. La tasa de interés pactada fue del 18 % anual capitalizable bimestralmente. Determine el capital invertido hace 1 año y 8 meses.',
    })],
    ['P4 · Compuesto 8', () => B.compTasa({
      adj: 'cuatrimestral', meses: 36, C: 7500, Sc: 11635,
      enunciado: 'Miguel realizó una inversión de <b>$7,500</b> que generó un monto compuesto de <b>$11,635</b> al cabo de 3 años. La capitalización de la tasa se efectuó cada cuatro meses. Determine la tasa nominal anual de la inversión (en %).',
    })],
    ['P4 · Compuesto 9', () => B.compCapital({
      adj: 'semestral', i: 6, meses: 216, Sc: 2000000,
      enunciado: 'Gabriela desea depositar una cantidad de dinero a plazo fijo en un banco. La institución financiera ofrece una tasa de interés del 6 % anual capitalizable semestralmente. Gabriela desea que su inversión alcance un monto de <b>$2,000,000</b> después de 18 años. Determine la cantidad que debe depositar inicialmente.',
    })],
    ['P4 · Compuesto 10', () => B.compTiempo({
      adj: 'bimestral', i: 15, C: 52000, Ic: 29382.08268,
      enunciado: 'Andrés realiza una inversión de <b>$52,000</b> a una tasa del 15 % convertible bimestralmente. El interés compuesto generado asciende a <b>$29,382.08268</b>. Determine el tiempo, expresado en años, que debe permanecer la inversión para producir dicho interés.',
    })],
    ['P4 · Compuesto 11', () => B.compTiempo({
      adj: 'bimestral', i: 12, C: 41400, Ic: 8076.83,
      enunciado: '¿Qué tiempo (años) es necesario para que una inversión de <b>$41,400.00</b> efectuada al 12 % anual capitalizable bimestralmente genere intereses ascendentes a <b>$8,076.83</b>?',
    })],
    ['P4 · Compuesto 12', () => B.compTiempo({
      adj: 'cuatrimestral', i: 18, C: 115000, Sc: 147315.27, unidadSalida: 'meses',
      enunciado: '¿En qué tiempo (meses) fue saldada una deuda por <b>$115,000.00</b>, si la misma fue contraída al 1.5 % mensual capitalizable cuatrimestralmente y se liquidó pagando la suma de <b>$147,315.27</b>?',
      nota: '1.5 % mensual equivale a 1.5 × 12 = 18 % anual; capitalizable cuatrimestralmente, ic = 18 ÷ 3 = 6 % por cuatrimestre.',
    })],
    ['P4 · Compuesto 13', () => B.compTasa({
      adj: 'trimestral', meses: 45, C: 12000, Sc: 24947.1382,
      enunciado: 'Marcos realizó una inversión de <b>$12,000</b> que generó un monto compuesto de <b>$24,947.1382</b>. La inversión estuvo capitalizada trimestralmente durante un período de 3 años y 9 meses. Determine la tasa de interés correspondiente a la inversión (nominal anual, en %).',
    })],
    ['P4 · Compuesto 14', () => B.compTasa({
      adj: 'mensual', meses: 18, C: 88500, Sc: 138029.8,
      enunciado: '¿Qué tasa compuesta capitalizable mensualmente (nominal anual, en %) le fue cargada a una deuda de <b>$88,500.00</b>, si al cabo de un año y medio fue cancelada pagando la suma de <b>$138,029.80</b>?',
    })],

    /* ---------- Práctica 4 · Anualidades ---------- */
    ['P4 · Anualidad 1', () => B.annMonto({
      adj: 'trimestral', i: 24, meses: 30, R: 8400, pide: ['Sc'],
      enunciado: 'María deposita <b>$8,400.00</b> al final de cada trimestre en una cuenta que ofrece una tasa nominal anual del 24 % convertible trimestralmente. Determine la cantidad acumulada al cabo de 2 años y 6 meses.',
    })],
    ['P4 · Anualidad 2', () => B.annMonto({
      adj: 'semestral', i: 8, meses: 54, R: 6400,
      enunciado: 'Enmanuel decide ahorrar <b>$6,400.00</b> a una tasa del 8 % anual capitalizable semestralmente durante un período de 4 años y 6 meses. Determine: a) la cantidad acumulada al final del plazo; b) los intereses obtenidos al finalizar el período.',
      nota: 'Se asume un depósito al final de cada semestre, que es el período de capitalización.',
    })],
    ['P4 · Anualidad 3', () => B.annBalanceExtra({
      adj: 'mensual', i: 15, meses: 32, R: 6800, k: 16,
      enunciado: 'Daniela decide ahorrar <b>$6,800.00</b> mensuales durante 2 años y 8 meses en una cuenta que ofrece una tasa del 15 % anual capitalizable mensualmente. Determine: a) el balance acumulado al finalizar el plazo; b) si el dinero no se retira al finalizar el plazo, ¿cuál sería el balance de la cuenta 1 año y 4 meses después?',
    })],
    ['P4 · Anualidad 4', () => B.annRenta({
      adj: 'trimestral', i: 9, meses: 42, Sc: 348000,
      enunciado: 'José desea obtener un monto de <b>$348,000</b> en un período de 3 años y 6 meses mediante depósitos trimestrales en una cuenta que paga un interés del 9 % trimestral. Determine: a) ¿cuánto debe ahorrar cada trimestre para alcanzar dicha meta?; b) ¿cuáles serían las ganancias obtenidas por concepto de intereses?',
      nota: 'Se interpreta "9 % trimestral" como tasa nominal anual capitalizable trimestralmente (ic = 9 ÷ 4 = 2.25 %), igual que en el ejercicio 6, donde esa lectura da una renta exacta de $11,000. Si tu profesor lo toma distinto, confírmalo con él.',
    })],
    ['P4 · Anualidad 5', () => B.annRenta({
      adj: 'trimestral', i: 9, meses: 42, Sc: 348000,
      enunciado: 'José desea obtener un monto de <b>$348,000</b> en un período de 3 años y 6 meses mediante depósitos trimestrales en una cuenta que paga un interés del 9 % trimestral. Determine: a) ¿cuánto debe ahorrar cada trimestre para alcanzar dicha meta?; b) ¿cuáles serían las ganancias obtenidas por concepto de intereses? (En la práctica, este ejercicio repite el 4.)',
      nota: 'Se interpreta "9 % trimestral" como tasa nominal anual capitalizable trimestralmente (ic = 2.25 %), igual que en el ejercicio 6.',
    })],
    ['P4 · Anualidad 6', () => B.annRenta({
      adj: 'cuatrimestral', i: 15, meses: 32, Sc: 105040.1977,
      enunciado: 'Carla desea obtener un monto de <b>$105,040.1977</b> en un período de 2 años y 8 meses mediante depósitos cuatrimestrales en una cuenta que paga un interés del 15 % cuatrimestral. Determine: a) ¿cuánto debe ahorrar en cada cuatrimestre para alcanzar dicha cantidad?; b) ¿cuáles serían las ganancias obtenidas por concepto de intereses?',
      nota: 'Aquí "15 % cuatrimestral" es tasa nominal anual capitalizable cuatrimestralmente (ic = 5 %); con esa lectura la renta sale exacta: $11,000.',
    })],
    ['P4 · Anualidad 7', () => B.annRenta({
      adj: 'trimestral', i: 13, meses: 33, Sc: 458000,
      enunciado: 'Miguel desea acumular <b>$458,000</b> en un período de 2 años y 9 meses mediante depósitos trimestrales en una cuenta que paga un interés del 13 % trimestral. Determine: a) ¿cuánto debe ahorrar cada trimestre para alcanzar dicha meta?; b) ¿cuáles serían las ganancias obtenidas por concepto de intereses?',
      nota: 'Se interpreta "13 % trimestral" como tasa nominal anual capitalizable trimestralmente (ic = 3.25 %), igual que en el ejercicio 6.',
    })],
    ['P4 · Anualidad 8', () => B.annDepositoInicial({
      adj: 'cuatrimestral', i: 24, meses: 80, C0: 12000, Sc: 284741.3072,
      enunciado: 'Laura realiza un depósito inicial de <b>$12,000</b> y efectúa depósitos cuatrimestrales iguales en una cuenta que ofrece una tasa nominal anual del 24 % capitalizable cuatrimestralmente. Después de 6 años y 8 meses, desea alcanzar un monto de <b>$284,741.3072</b>. Determine el valor de cada depósito cuatrimestral necesario para alcanzar dicha cantidad.',
    })],
  ];

  const lista = defs.map(([origen, make]) => {
    const q = make();
    q.origen = origen;
    q.profe = true;
    return q;
  });

  const API = { lista, porTema: (t) => lista.filter((q) => q.tema === t) };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Banco = API;
})(typeof window !== 'undefined' ? window : globalThis);
