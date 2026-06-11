# 🧭 Guía para el Próximo Desarrollador — EarthPulse 3D

> Este documento te da todo el contexto que necesitas para continuar el desarrollo de EarthPulse 3D. Léelo completo antes de tocar código.

---

## 📌 Estado Actual del Proyecto

**Fecha de última actualización:** Junio 2026  
**Estado:** MVP funcional — listo para mejoras de UX/UI y datos

### ✅ Lo que YA está hecho
- Globo 3D interactivo con texturas de la Tierra (color, normal, nubes, luces nocturnas)
- Iluminación en tiempo real basada en la posición del sol (UTC)
- Fronteras del mundo renderizadas como líneas 3D (GeoJSON)
- Marcadores de eventos con clustering por proximidad
- Panel lateral con detalles de evento seleccionado
- Panel de país con filtrado por geolocalización (d3-geo)
- Timeline temporal con play/pause
- Modo radar (pulso sincronizado de marcadores)
- Sistema de búsqueda por texto
- Auto-actualización cada 5 minutos
- Colores de magnitud diferenciados (verde → amarillo → naranja → rojo)
- Fallback automático cuando las APIs están caídas

### ⚠️ Lo que funciona PARCIALMENTE
- **NASA EONET** — El servicio devuelve 503 frecuentemente. La app usa datos mock cuando falla (6 eventos simulados). Se implementó retry con límite de 2 intentos.
- **NASA FIRMS** — Requiere API key. Sin ella, siempre usa fallback con ~25 incendios simulados. El proxy CORS en `vite.config.js` solo funciona en desarrollo.
- **THREE.Clock warning** — Viene internamente de `@react-three/fiber` v9.6.1, NO del código del proyecto. Se resolverá cuando R3F actualice su compatibilidad con Three.js v0.184+.

### ❌ Lo que NO está hecho
- No hay tests (ni unitarios ni E2E)
- No hay CI/CD
- No es PWA (no funciona offline)
- No hay loading screen (la app muestra un canvas vacío mientras carga texturas)
- No hay error boundary (si Three.js crashea, toda la app muere)
- No es responsive (no funciona bien en móvil)
- No hay gráficos analíticos

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────┐
│                   App.jsx                       │
│  ┌──────────┐  ┌────────────┐  ┌────────────┐  │
│  │ Header   │  │  Canvas 3D │  │  Controls  │  │
│  │ (status) │  │  (Globe)   │  │  (botones) │  │
│  └──────────┘  └─────┬──────┘  └────────────┘  │
│  ┌──────────┐        │         ┌────────────┐  │
│  │ Aside    │        │         │ Sidebar    │  │
│  │ (lista   │   ┌────┴─────┐  │ (detalle)  │  │
│  │ eventos) │   │  Globe   │  ├────────────┤  │
│  └──────────┘   │  ├─Markers│  │CountryPanel│  │
│  ┌──────────┐   │  ├─Borders│  │ (por país) │  │
│  │ Timeline │   │  └─Camera │  └────────────┘  │
│  └──────────┘   └──────────┘                    │
└─────────────────────────────────────────────────┘
         │                          │
    ┌────┴────┐                ┌────┴────┐
    │ Zustand │                │  APIs   │
    │ (Store) │◄───────────────│Services │
    └─────────┘                └─────────┘
```

### Flujo de datos
1. `App.jsx` llama a `fetchAllData()` al montar (y cada 5 min)
2. `apiServices.js` hace fetch a USGS, EONET y FIRMS en paralelo (`Promise.allSettled`)
3. Los datos se guardan en Zustand (`useStore`)
4. Los componentes se suscriben a slices específicos del store
5. `Markers.jsx` lee los datos, los clusterea, y renderiza `EventMarker` o `ClusterMarker`
6. Al hacer click, `CameraController` vuela la cámara al evento

### Decisiones de diseño importantes

| Decisión | Razón |
|---|---|
| Zustand en vez de Redux | Mínimo boilerplate, perfecto para apps medianas |
| `useStore.getState()` en services | Los services no son componentes React, no pueden usar hooks |
| Clustering manual en vez de librería | Evitar dependencia extra para un algoritmo simple |
| Texturas desde GitHub (mrdoob) | URLs públicas estables, no requieren hosting propio |
| Proxy en vite.config.js | Resolver CORS de FIRMS solo en desarrollo |
| `elapsedRef` en vez de `state.clock` | THREE.Clock está deprecado en Three.js v0.184 |

---

## 🔧 Archivos Clave que Debes Conocer

### Los más importantes

| Archivo | Qué hace | Cuándo tocarlo |
|---|---|---|
| `src/services/apiServices.js` | Toda la lógica de fetch, retry y fallback | Cuando agregues nuevas APIs o cambies endpoints |
| `src/store/useStore.js` | Estado global de toda la app | Cuando agregues nuevas features que necesiten estado |
| `src/components/Globe.jsx` | El globo 3D, texturas, iluminación, hover de países | Cuando modifiques la esfera o la interacción 3D |
| `src/components/Markers.jsx` | Clustering + renderizado de marcadores | Cuando cambies cómo se agrupan/muestran eventos |
| `src/App.jsx` | Layout, lista de eventos, header, controles | Cuando agregues/quites secciones de la UI |

### Los secundarios

| Archivo | Qué hace |
|---|---|
| `src/components/EventMarker.jsx` | Marcador individual con animación de onda y tooltip |
| `src/components/CameraController.jsx` | Vuelo automático de cámara al seleccionar evento |
| `src/components/CountryBorders.jsx` | Carga GeoJSON y renderiza fronteras como `lineSegments` |
| `src/components/CountryPanel.jsx` | Panel que filtra eventos por país seleccionado |
| `src/components/Sidebar.jsx` | Panel de detalle del evento seleccionado |
| `src/components/Timeline.jsx` | Slider temporal con play/pause |
| `src/utils/geoToVector3.js` | Convierte lat/lng a coordenadas 3D (x, y, z) |

---

## ⚡ Cosas que Debes Saber Antes de Cambiar Código

### 1. El Store de Zustand — cuándo usar qué

```javascript
// ✅ DENTRO de un componente React → usar el hook
const earthquakes = useStore(state => state.earthquakes);

// ✅ FUERA de React (services, utils) → usar getState()
useStore.getState().setEarthquakes(data);

// ❌ NUNCA hacer esto dentro de un render (no es reactivo)
const count = useStore.getState().firmsFires.length; // NO se actualiza
```

### 2. Coordenadas 3D — la fórmula es crucial

```javascript
// lat/lng → Vector3 en la esfera
// Esta fórmula está en geoToVector3.js, NO la dupliques
const pos = latLngToVector3(lat, lng, 1.01); // radio 1.01 = ligeramente sobre la esfera
```

El radio de la esfera del globo es `1.0`. Los marcadores usan `1.01` para flotar sobre la superficie. Las fronteras usan `1.001`.

### 3. El grupo `globeRef` rota — las posiciones son locales

Los marcadores y fronteras son **hijos** del `<group ref={globeRef}>`, así que rotan con el globo. Las posiciones de los marcadores son **locales al grupo**, no al mundo. El `CameraController` aplica la rotación actual del globo para calcular la posición real en el mundo 3D.

### 4. EONET falla frecuentemente

El retry en `apiServices.js` usa un contador de módulo (`eonetFailCount`). Si EONET falla 2 veces, **deja de intentar** hasta que se recargue la página. Si necesitas resetear el contador, exporta una función para eso.

### 5. El CSS usa Tailwind 4

Tailwind 4 usa `@theme` y `@layer` en vez del viejo `tailwind.config.js`. Los tokens de diseño están en `src/index.css`. La fuente es **Inter** para texto y **JetBrains Mono** para monoespaciado.

---

## 🗺️ Roadmap — Próximos Pasos Sugeridos

### Prioridad ALTA (hacer primero)
1. **Loading Screen** — La app muestra un canvas negro mientras carga texturas (~2-3 seg). Necesita una pantalla de carga con progreso.
2. **Error Boundary** — Si Three.js crashea (por ejemplo, GPU no soportada), la app entera muere. Envolver `<Canvas>` en un error boundary.
3. **Variables de entorno** — Mover API keys a `.env`. Crear `.env.example`.
4. **Responsive** — La app no funciona en móvil. El aside de 320px y el Timeline se rompen.

### Prioridad MEDIA (mejoras de UX)
5. **Filtros por tipo** — Toggles para mostrar/ocultar sismos, incendios, tormentas
6. **Microanimaciones** — Transiciones suaves al abrir/cerrar paneles
7. **Keyboard shortcuts** — Esc para cerrar, Space para play/pause
8. **Notificaciones** — Toast cuando llega un sismo ≥5.0

### Prioridad BAJA (nice to have)
9. **Gráficos analíticos** — Charts con Recharts o Chart.js
10. **PWA** — Service worker para funcionar offline
11. **Backend proxy** — Servidor Express para resolver CORS en producción
12. **Tests** — Vitest para unit tests, Playwright para E2E

---

## 🐛 Bugs Conocidos

| Bug | Severidad | Causa | Workaround actual |
|---|---|---|---|
| `THREE.Clock deprecated` warning en consola | 🟡 Baja | `@react-three/fiber` v9 usa Clock internamente | Esperar actualización de R3F |
| Hover en globo crashea durante HMR | 🟢 Muy baja | `globeRef.current` es null momentáneamente | Guard `if (!globeRef.current) return` ya aplicado |
| EONET 503 constante | 🟡 Media | Servicio de NASA inestable | Fallback con datos mock |
| FIRMS siempre usa fallback | 🟠 Alta | Falta API key y CORS en producción | Necesita backend proxy |
| Double fetch en StrictMode | 🟢 Muy baja | React 19 StrictMode re-ejecuta effects en dev | Normal en desarrollo, no ocurre en producción |

---

## 🔗 Links Útiles

- **USGS Earthquake API Docs**: https://earthquake.usgs.gov/fdsnws/event/1/
- **NASA EONET API Docs**: https://eonet.gsfc.nasa.gov/docs/v3
- **NASA FIRMS**: https://firms.modaps.eosdis.nasa.gov/api/area/
- **React Three Fiber Docs**: https://r3f.docs.pmnd.rs/
- **Drei (helpers R3F)**: https://drei.docs.pmnd.rs/
- **Zustand Docs**: https://zustand-demo.pmnd.rs/
- **Tailwind CSS 4**: https://tailwindcss.com/docs
- **Three.js Docs**: https://threejs.org/docs/
- **d3-geo**: https://d3js.org/d3-geo

---

## 💬 Contacto

Si tienes dudas sobre decisiones de arquitectura o el código, revisa los comentarios inline en cada archivo — están documentados en español.

¡Buena suerte y que disfrutes el proyecto! 🚀
