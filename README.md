# 🌍 EarthPulse 3D

Dashboard satelital interactivo que visualiza terremotos, incendios forestales y tormentas en tiempo real sobre un globo 3D.

---

## ✨ Características

- **Globo 3D interactivo** — Texturas de la Tierra con iluminación realista en tiempo real (posición del sol basada en UTC)
- **Datos en vivo** — Terremotos (USGS), tormentas (NASA EONET), incendios (NASA FIRMS)
- **Timeline temporal** — Filtra eventos por rango de fechas con reproducción automática
- **Fronteras del mundo** — GeoJSON renderizado como líneas 3D con detección de países al hacer hover
- **Panel de país** — Click en cualquier país para ver sus eventos activos
- **Clustering inteligente** — Agrupa marcadores cercanos para mejor rendimiento
- **Modo radar** — Pulso sincronizado de todos los marcadores
- **Modo iluminación** — Alterna entre iluminación completa y tiempo real (día/noche)
- **Búsqueda** — Filtra eventos por país o región
- **Auto-actualización** — Datos refrescados cada 5 minutos

---

## 🛠️ Stack Tecnológico

| Tecnología | Uso |
|---|---|
| [React 19](https://react.dev/) | UI framework |
| [Three.js](https://threejs.org/) | Motor 3D |
| [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) | React renderer para Three.js |
| [@react-three/drei](https://github.com/pmndrs/drei) | Helpers para R3F |
| [Zustand](https://zustand-demo.pmnd.rs/) | State management |
| [TailwindCSS 4](https://tailwindcss.com/) | Estilos |
| [Vite 8](https://vite.dev/) | Build tool |
| [d3-geo](https://d3js.org/d3-geo) | Geo-matching de países |

---

## 📡 APIs Integradas

| API | Descripción | Endpoint |
|---|---|---|
| **USGS Earthquakes** | Terremotos últimas 24h | `earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson` |
| **NASA EONET** | Eventos naturales (tormentas, volcanes) | `eonet.gsfc.nasa.gov/api/v3/events` |
| **NASA FIRMS** | Anomalías térmicas / incendios | `firms.modaps.eosdis.nasa.gov` (requiere API key) |

> **Nota:** Si EONET o FIRMS no están disponibles, la app usa datos de respaldo automáticamente.

---

## 🚀 Instalación

### Requisitos previos
- [Node.js](https://nodejs.org/) v18+
- npm o yarn

### Setup

```bash
# Clonar el repositorio
git clone https://github.com/simonB3215/proyecto-7-Planeta.git
cd proyecto-7-Planeta

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La app estará disponible en `http://localhost:5173/`

### Build de producción

```bash
npm run build
npm run preview
```

---

## 📁 Estructura del Proyecto

```
src/
├── components/
│   ├── Globe.jsx            # Globo 3D con texturas y controles
│   ├── Markers.jsx          # Sistema de clustering y marcadores
│   ├── EventMarker.jsx      # Marcador individual con animación
│   ├── CameraController.jsx # Vuelo automático a eventos
│   ├── CountryBorders.jsx   # Fronteras del mundo (GeoJSON → 3D)
│   ├── CountryPanel.jsx     # Panel de eventos por país
│   ├── Sidebar.jsx          # Detalles del evento seleccionado
│   └── Timeline.jsx         # Control temporal con play/pause
├── services/
│   └── apiServices.js       # Fetch de datos con retry y fallback
├── store/
│   └── useStore.js          # Estado global (Zustand)
├── utils/
│   └── geoToVector3.js      # Conversión lat/lng → coordenadas 3D
├── App.jsx                  # Layout principal
├── App.css                  # Estilos de la app
├── index.css                # Estilos base + Tailwind
└── main.jsx                 # Entry point
```

---

## 🎮 Controles

| Acción | Control |
|---|---|
| Rotar el globo | Click + arrastrar |
| Zoom | Scroll del mouse |
| Ver país | Hover sobre el globo |
| Seleccionar país | Click sobre el globo |
| Seleccionar evento | Click en la lista lateral o en un marcador |
| Toggle rotación | Botón ▶/⏸ (esquina inferior derecha) |
| Toggle iluminación | Botón ☀/🌙 (esquina inferior derecha) |
| Toggle radar | Botón 📡 (esquina inferior derecha) |
| Timeline | Barra temporal inferior |

---

## 🎨 Paleta de Colores de Magnitud

Los eventos sísmicos se muestran con colores según severidad:

| Magnitud | Color | Descripción |
|---|---|---|
| < 3.0 | 🟢 Verde | Microsismo imperceptible |
| 3.0 — 4.9 | 🟡 Amarillo | Sismo leve |
| 5.0 — 6.9 | 🟠 Naranja | Sismo moderado |
| ≥ 7.0 | 🔴 Rojo | Terremoto severo |

---

## ⚙️ Configuración de API Key (FIRMS)

Para obtener datos reales de incendios de NASA FIRMS:

1. Obtener una API key gratuita en [https://firms.modaps.eosdis.nasa.gov/api/area/](https://firms.modaps.eosdis.nasa.gov/api/area/)
2. Actualizar el endpoint en `src/services/apiServices.js`

Sin API key, la app usará datos de respaldo con ubicaciones simuladas.

---

## 📄 Licencia

MIT

---

## 👤 Autor

Desarrollado por **simonB3215**
