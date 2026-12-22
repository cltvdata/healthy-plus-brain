# Pomelli × Stitch — De Diseño a Código en Google AI Studio

> Fuente de conocimiento del Motor Local Científico · HEALTHY + BRAIN (C.l.t.v Data)

## 1. Qué es Google Stitch

**Stitch** (`stitch.withgoogle.com`) es el entorno de Google AI para
generar, iterar y exportar interfaces de aplicación a partir de prompts de
lenguaje natural. No es un Figma: es un **generador de UI con código de
salida**. El flujo típico es:

1. **Prompt** → descripción del layout, componentes y comportamiento.
2. **Vista previa** en canvas: el usuario comenta, cambia colores, reordena.
3. **Export** → código (HTML/CSS/JS o React/Next) listo para integrar.
4. **Iteración** → el mismo proyecto evoluciona sin reiniciar (versionado).

## 2. Pomelli: el proyecto de HEALTHY + BRAIN en Stitch

**Pomelli** es el nombre del proyecto de HEALTHY + BRAIN dentro de Stitch
(project ID `1336072952115328009`). En él viven los componentes visuales y
de interacción de la plataforma que luego se integran en el repositorio
(`components/`):

| Componente | Rol en la app |
|---|---|
| **Bio-Balance** | Tarjeta de estado: sueño, HRV, glucosa, pasos, NTK |
| **Neural Scanner v3.5** | Indicador de coherencia cardíaca y carga CNS |
| **Agenda Arcoíris** | Bloques: Sueño · Social · Misión · Silencio |
| **Bio-Hacks Rápidos** | Acciones de 60 s (exercise snacks, respiración, luz) |
| **Lens Nutricional** | Subida de foto → análisis de macros y bioScore |
| **SafeAudioPlayer** | Reproductor de Audio Dual / artifacts con audioContext restringido |
| **Marketplace (NTK)** | Canje de Neuro-Tokens por perks, contenido, retos |
| **Biblioteca 21 PRO** | Guías y protocolos de bio-hacking |

## 3. Convenciones de diseño de Pomelli

- **Temas**: modo oscuro por defecto; acento vibrante (arcoíris) para
  estados biológicos; tipografía grande y de alto contraste (legibilidad
  sobre pantallas de fitness).
- **Densidad**: componentes de una pantalla = máximo 3 CTAs; el resto
  colapsado en Biblioteca.
- **Métrica visible**: cada tarjeta muestra un número (Bio-Score, NTK, HRV
  ms, glucosa mg/dL). Si no hay número, no hay tarjeta.
- **Nomenclatura**: "bio-" para métricas, "neuro-" para estado cognitivo,
  "haptic-" para vibración, "safe-" para audio restringido.

## 4. Flujo de trabajo: Stitch → repo → app

```
Prompt (Stitch/Pomelli) -> UI canvas -> Export React/TS
  -> components/ del repo -> integracion en app
  -> Bio-Coach (AI Studio, gemini-2.5-flash) -> respuesta
  -> SafeAudioPlayer / Haptics / Marketplace (feedback al usuario)
```

Reglas de integración:
1. Cada export de Stitch se revisa contra este documento (nomenclatura,
   métricas, CTAs) antes de entrar a `components/`.
2. Los prop-types del componente exportado deben incluir el `metrics` object
   (bioScore, ntk, hrvMs, glucoseMgL, sleepH, steps) para que el Bio-Coach
   pueda inyectar datos sin tocar el markup.
3. El estado de la app (Bio-Score, NTK, fase del ciclo, ventana circadiana)
   se pasa por props, no por globals: el componente no sabe quién es el
   usuario, solo qué métricas mostrar.
4. Versionado: cada cambio de Pomelli se registra con fecha + prompt
   resumen en este archivo (section 5, log).

## 5. Log de iteración Pomelli (registro)

| Fecha | Prompt resumen | Componente |
|---|---|---|
| v1 | "Dashboard biológico oscuro con 3 CTAs" | Bio-Balance base |
| v2 | "Añadir Neural Scanner + Agenda Arcoíris" | Neural Scanner, Agenda |
| v3 | "Lens Nutricional con subida de foto" | Lens Nutricional |
| v4 | "SafeAudioPlayer con restricción de sesión" | SafeAudioPlayer |
| v5 | "Marketplace NTK + Biblioteca 21 PRO" | Marketplace, Biblioteca |

> **Nota operativa**: al iterar, no regenerar el proyecto completo;
> pedir a Stitch "añade el componente X sin tocar lo existente" para
> preservar la coherencia visual.
