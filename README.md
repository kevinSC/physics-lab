# Physics Lab

Simulador de tiro parabólico con React, TypeScript y Vite. Variá la velocidad inicial y el ángulo para comparar el alcance, la altura máxima y el tiempo de vuelo.

## Ejecutar localmente

Con Node.js 22.23 y npm, desde la raíz del proyecto:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run preview
```

La instalación sin red requiere las dependencias en la caché local de npm. Si ya están instaladas, omití `npm ci`. El build comprueba los tipos y genera el sitio estático en `dist/`. Abrí **http://127.0.0.1:5176/**. Para detener la vista previa, usá Ctrl+C.

## Comprobar el experimento

1. Con 25 m/s y 45°, verificá un alcance de **63,71 m**, una altura máxima de **15,93 m** y un vuelo de **3,60 s**.
2. Pulsá **Lanzar** y luego **Pausar**. Mové la barra de tiempo: los tres gráficos deben seguir el mismo instante. A mitad del vuelo, la velocidad vertical es cero.
3. Compará 30° y 60° a igual velocidad: el alcance coincide, pero el segundo tiro sube más. Cambiar un parámetro vuelve al instante inicial. Cada eje ajusta su escala de forma independiente.

Usá Tab para recorrer controles, flechas para ajustar barras, Inicio/Fin para saltar a los extremos y Espacio para activar botones.

## Modelo

`src/physics.ts` supone gravedad constante (9,81 m/s²), sin rozamiento y con salida y llegada al mismo nivel. La posición horizontal es `x = v₀ cos(θ) t` y la altura es `y = v₀ sen(θ) t − gt²/2`. `tests/physics.test.mjs` comprueba resultados analíticos, extremos, simetría e impacto.
