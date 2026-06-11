import { useStore } from '../store/useStore';

export const fetchEarthquakes = async () => {
  try {
    const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson');
    const data = await res.json();
    useStore.getState().setEarthquakes(data.features || []);
  } catch (error) {
    console.error('Error fetching USGS Earthquakes:', error);
  }
};

// Retry tracker para EONET — si falla, no reintentar en cada ciclo
let eonetFailCount = 0;
const EONET_MAX_RETRIES = 2;

export const fetchEonetEvents = async () => {
  // Si ya falló demasiadas veces, no reintentar
  if (eonetFailCount >= EONET_MAX_RETRIES) {
    return;
  }

  try {
    const res = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    useStore.getState().setEonetEvents(data.events || []);
    useStore.getState().setEonetDown(false);
    eonetFailCount = 0; // Reset on success
  } catch (error) {
    eonetFailCount++;
    console.warn(`NASA EONET no disponible (intento ${eonetFailCount}/${EONET_MAX_RETRIES}). Usando datos de respaldo.`);
    useStore.getState().setEonetDown(true);
    
    const today = new Date().toISOString();
    const mockEvents = [
      {
        id: "mock-storm-1",
        title: "Tormenta Tropical Simulada — Caribe",
        categories: [{ id: "severeStorms", title: "Severe Storms" }],
        geometries: [{ date: today, type: "Point", coordinates: [-80.0, 25.0] }]
      },
      {
        id: "mock-storm-2",
        title: "Huracán Simulado — Atlántico",
        categories: [{ id: "severeStorms", title: "Severe Storms" }],
        geometries: [{ date: today, type: "Point", coordinates: [-60.0, 15.0] }]
      },
      {
        id: "mock-storm-3",
        title: "Ciclón Tropical — Pacífico Occidental",
        categories: [{ id: "severeStorms", title: "Severe Storms" }],
        geometries: [{ date: today, type: "Point", coordinates: [135.0, 20.0] }]
      },
      {
        id: "mock-storm-4",
        title: "Tormenta Severa — Golfo de México",
        categories: [{ id: "severeStorms", title: "Severe Storms" }],
        geometries: [{ date: today, type: "Point", coordinates: [-90.0, 22.0] }]
      },
      {
        id: "mock-wildfire-1",
        title: "Incendio Forestal — Portugal",
        categories: [{ id: "wildfires", title: "Wildfires" }],
        geometries: [{ date: today, type: "Point", coordinates: [-8.0, 39.5] }]
      },
      {
        id: "mock-volcano-1",
        title: "Actividad Volcánica — Indonesia",
        categories: [{ id: "volcanoes", title: "Volcanoes" }],
        geometries: [{ date: today, type: "Point", coordinates: [110.44, -7.54] }]
      }
    ];
    useStore.getState().setEonetEvents(mockEvents);
  }
};

export const fetchFirmsFires = async () => {
  try {
    const res = await fetch('/api/firms/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Global_24h.csv');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const text = await res.text();
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length > 1) {
      const headers = lines[0].split(',');
      const fires = lines.slice(1).map(line => {
        const values = line.split(',');
        return headers.reduce((obj, header, index) => {
          obj[header.trim()] = values[index];
          return obj;
        }, {});
      });
      const formattedFires = fires.map(f => {
        const timeStr = f.acq_time ? f.acq_time.padStart(4, '0') : '0000';
        const isoString = `${f.acq_date}T${timeStr.substring(0, 2)}:${timeStr.substring(2, 4)}:00Z`;
        return { ...f, acq_date: isoString };
      });
      useStore.getState().setFirmsFires(formattedFires);
    }
  } catch (error) {
    console.warn('NASA FIRMS no disponible (CORS/red). Usando datos de respaldo.');
    // FALLBACK DE DEMOSTRACIÓN (Para sortear problemas de CORS en el navegador)
    const today = new Date().toISOString();
    const mockFires = [
      // California
      { latitude: 34.05, longitude: -118.25, acq_date: today },
      { latitude: 34.10, longitude: -118.30, acq_date: today },
      { latitude: 35.00, longitude: -119.00, acq_date: today },
      { latitude: 39.50, longitude: -121.00, acq_date: today },
      // Amazonas
      { latitude: -3.46, longitude: -62.21, acq_date: today },
      { latitude: -4.00, longitude: -61.00, acq_date: today },
      { latitude: -5.00, longitude: -60.00, acq_date: today },
      { latitude: -6.50, longitude: -63.00, acq_date: today },
      { latitude: -2.00, longitude: -58.00, acq_date: today },
      // Australia
      { latitude: -31.95, longitude: 115.86, acq_date: today },
      { latitude: -32.00, longitude: 116.00, acq_date: today },
      { latitude: -33.86, longitude: 151.20, acq_date: today },
      { latitude: -34.00, longitude: 150.50, acq_date: today },
      // África Central
      { latitude: -1.29, longitude: 36.82, acq_date: today },
      { latitude: -2.00, longitude: 35.00, acq_date: today },
      { latitude: 0.00, longitude: 20.00, acq_date: today },
      { latitude: 1.00, longitude: 22.00, acq_date: today },
      { latitude: -5.00, longitude: 25.00, acq_date: today },
      // Sur de Europa (España/Grecia)
      { latitude: 37.38, longitude: -5.98, acq_date: today },
      { latitude: 38.00, longitude: -4.00, acq_date: today },
      { latitude: 37.98, longitude: 23.72, acq_date: today },
      { latitude: 38.50, longitude: 22.00, acq_date: today },
      // Siberia
      { latitude: 62.00, longitude: 90.00, acq_date: today },
      { latitude: 60.00, longitude: 95.00, acq_date: today },
      // Indonesia
      { latitude: -2.50, longitude: 111.00, acq_date: today },
      { latitude: -1.00, longitude: 115.00, acq_date: today },
    ];
    useStore.getState().setFirmsFires(mockFires);
  }
};

export const fetchAllData = async () => {
  useStore.getState().setLoading(true);
  await Promise.allSettled([
    fetchEarthquakes(),
    fetchEonetEvents(),
    fetchFirmsFires()
  ]);
  useStore.getState().setLoading(false);
};
