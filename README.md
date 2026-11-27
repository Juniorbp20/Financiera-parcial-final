# Práctica de Matemática Financiera (MAT-1430)

Web estática que genera preguntas aleatorias, con números nuevos cada vez, de las Prácticas 3 y 4:

- **Práctica 3:** ecuación de valor y pagos parciales (interés simple).
- **Práctica 4:** interés compuesto (monto, interés, capital, tasa nominal y tiempo) y anualidades vencidas (monto, renta, interés, balance posterior y depósito inicial).

Al comprobar cada respuesta se muestra la solución con datos, desarrollo, resultado y el porqué de cada paso. Incluye una hoja de fórmulas y un historial por tipo de problema (se guarda solo en el navegador).

## Uso

Abrir `index.html` en el navegador. No necesita compilar ni instalar nada.

## Publicar en Netlify

Conectar este repositorio en Netlify. La configuración de `netlify.toml` ya publica la raíz del proyecto sin comando de compilación.

## Pruebas

```
node tests/test.js
```

Comprueba el motor de cálculo contra los ejercicios resueltos de las prácticas y los ejemplos de clase, y valida 30,000 preguntas generadas al azar.
