# Práctica de Matemática Financiera (MAT-1430)

Web estática que genera preguntas aleatorias, con números nuevos cada vez, de las Prácticas 3 y 4:

- **Práctica 3:** ecuación de valor y pagos parciales (interés simple).
- **Práctica 4:** interés compuesto (monto, interés, capital, tasa nominal y tiempo) y anualidades vencidas (monto, renta, interés, balance posterior y depósito inicial).

Al comprobar cada respuesta se muestra la solución con datos, desarrollo, resultado y el porqué de cada paso. Incluye una hoja de fórmulas y un historial por tipo de problema (se guarda solo en el navegador).

## Modos

- **Ejercicios exactos del profe:** los 29 ejercicios de las Prácticas 3 y 4 (7 de la P3, 14 de interés compuesto y 8 de anualidades), con sus enunciados y números reales. Se pueden practicar solos o mezclados con preguntas aleatorias.
- **Pistas:** hasta 3 pistas graduales por pregunta, sin revelar la respuesta. Tras fallar, se muestran los errores comunes de ese tipo de problema.
- **Modo guiado:** la web lleva paso a paso (tasa por período, períodos, factor, resultado…), comprueba cada paso y explica el porqué.
- **Modo examen:** 10 preguntas (3 de la P3, 4 de interés compuesto, 3 de anualidades) con cronómetro, sin pistas ni soluciones hasta entregar. Al final da la nota y la corrección completa.
- **Repasar mis errores:** rondas de 10 preguntas que repiten más los tipos con menor porcentaje de aciertos en el historial.

## Nota sobre las anualidades

En la Práctica 4, "15 % cuatrimestral" (ejercicio 6) se interpreta como tasa nominal anual capitalizable cuatrimestralmente, porque así la renta sale exacta ($11,000). Los ejercicios 4, 5 y 7 ("9 % trimestral", "13 % trimestral") se resuelven con la misma lectura; conviene confirmarla con el profesor.

## Uso

Abrir `index.html` en el navegador. No necesita compilar ni instalar nada.

## Publicar en Netlify

Conectar este repositorio en Netlify. La configuración de `netlify.toml` ya publica la raíz del proyecto sin comando de compilación.

## Pruebas

```
node tests/test.js
```

Comprueba el motor de cálculo contra los ejercicios resueltos de las prácticas y los ejemplos de clase, verifica los resultados de los 29 ejercicios del profe y valida 30,000 preguntas generadas al azar (incluidas sus pistas y pasos guiados).
