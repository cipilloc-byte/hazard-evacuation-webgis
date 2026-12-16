/* ==========================================================================
   Babatngon, Leyte — Interactive Hazard & Evacuation WebGIS
   Course: Advanced ICT for Geodetic Engineering
   Modules 4–12: Leaflet Initialization, Basemaps, Reference Point, GeoJSON,
                 Conditional Styling, Popups, & Nearest Safe Shelter Tool
   ========================================================================== */

// 1. Initialize Leaflet Map centered on Municipality of Babatngon, Leyte
const map = L.map('map', {
  center: [11.4185, 124.8430],
  zoom: 13
});

// 2. Raster Basemap Tile Layers (Module 5)
const osmStreets = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});

const esriSatellite = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
  }
);

// Add default Street basemap
osmStreets.addTo(map);

// 3. Primary Reference Point using Coordinate Variables (Module 6)
const mdrrmoLat = 11.4235;
const mdrrmoLng = 124.8475;
const mdrrmoName = 'Babatngon MDRRMO Command Center';

// Custom Purple Diamond Marker to match the sidebar Map Legend
const mdrrmoDiamondIcon = L.divIcon({
  className: 'mdrrmo-diamond-wrapper',
  html: `<div style="
    width: 18px;
    height: 18px;
    background: #6f42c1;
    border: 2.5px solid #ffffff;
    border-radius: 3px;
    transform: rotate(45deg);
    box-shadow: 0 2px 6px rgba(0,0,0,0.45);
  "></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12]
});

const mdrrmoMarker = L.marker([mdrrmoLat, mdrrmoLng], { icon: mdrrmoDiamondIcon }).addTo(map);
mdrrmoMarker.bindPopup(`
  <div class="popup-card">
    <span class="popup-badge" style="background:#6f42c1;color:#fff;">COMMAND CENTER</span>
    <h3 class="popup-title">${mdrrmoName}</h3>
    <p><strong>Role:</strong> Municipal Hall Primary Reference Point</p>
    <p><strong>Function:</strong> Emergency Dispatch, Monitoring &amp; Relief Coordination</p>
    <p class="popup-coords">Lat: ${mdrrmoLat.toFixed(4)}&deg; N | Lng: ${mdrrmoLng.toFixed(4)}&deg; E</p>
  </div>
`);

// 4. Overlay Layer Groups for Category Toggling & Nearest-Shelter Vectors
const floodLayer = L.layerGroup().addTo(map);
const landslideLayer = L.layerGroup().addTo(map);
const evacuationLayer = L.layerGroup().addTo(map);
const routeAnalysisLayer = L.layerGroup().addTo(map); // Holds dashed route + 1.5km radius

// Layer Switcher Control (Top-Right)
const baseMaps = {
  'OpenStreetMap (Streets)': osmStreets,
  'Esri World Imagery (Satellite)': esriSatellite
};

const overlayMaps = {
  'Flood-Prone Zones': floodLayer,
  'Landslide-Prone Areas': landslideLayer,
  'Designated Evacuation Centers': evacuationLayer,
  'Nearest Shelter Route & Radius': routeAnalysisLayer
};

L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);

// 5. Conditional Color Helper (Module 11)
function getRiskColor(riskLevel) {
  switch ((riskLevel || '').toLowerCase()) {
    case 'high':
      return '#dc3545'; // Red
    case 'moderate':
      return '#fd7e14'; // Orange
    case 'low':
      return '#198754'; // Green
    case 'safe':
      return '#0d6efd'; // Blue
    default:
      return '#6c757d';
  }
}

// Helper: Find nearest Evacuation Center from any hazard LatLng
function findNearestShelter(hazardLatLng, shelters) {
  if (!shelters.length) return null;
  let nearest = null;
  let minMeters = Infinity;

  shelters.forEach((shelter) => {
    const dist = map.distance(hazardLatLng, shelter.latlng);
    if (dist < minMeters) {
      minMeters =