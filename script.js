// Module 4: Initialize Leaflet Map centered on Sta. Fe, Leyte
const studyAreaCenter = [11.1860, 124.9120];
const initialZoom = 15;

const map = L.map("map").setView(studyAreaCenter, initialZoom);

// Module 5: Load Two Distinct Raster Tile Layers
const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
});

const esriSatellite = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    maxZoom: 19,
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
  }
);

osmLayer.addTo(map);

// Module 6: Plot Primary Reference Point Using Coordinate Variables
const mdrrmoLat = 11.1846;
const mdrrmoLng = 124.9138;

const commandCenterMarker = L.marker([mdrrmoLat, mdrrmoLng])
  .addTo(map)
  .bindPopup(
    `<div class="popup-box">
      <h3>Sta. Fe MDRRMO Command Center</h3>
      <p><strong>Role:</strong> Primary Emergency Operations &amp; Dispatch Hub</p>
      <p><strong>Coordinates:</strong> ${mdrrmoLat.toFixed(4)}° N, ${mdrrmoLng.toFixed(4)}° E</p>
    </div>`
  );

// Module 11: Conditional Data Styling (if/else & switch)
function getMarkerColor(featureType, riskLevel) {
  if (featureType === "Evacuation Center") {
    return "#2563eb"; // Blue
  }
  switch (riskLevel) {
    case "High":
      return "#dc2626"; // Red
    case "Moderate":
      return "#f59e0b"; // Orange / Yellow
    case "Low":
      return "#16a34a"; // Green
    default:
      return "#64748b";
  }
}

function stylePointFeature(feature, latlng) {
  const props = feature.properties || {};
  const fillColor = getMarkerColor(props.feature_type, props.risk_level);
  const isEvac = props.feature_type === "Evacuation Center";

  return L.circleMarker(latlng, {
    radius: isEvac ? 9 : 8,
    fillColor: fillColor,
    color: "#ffffff",
    weight: 2,
    opacity: 1,
    fillOpacity: 0.9
  });
}

// Module 10: Interactive Popups & Safe Data Extraction
function bindFeaturePopup(feature, layer) {
  const p = feature.properties || {};
  const coords = feature.geometry && feature.geometry.coordinates ? feature.geometry.coordinates : [0, 0];

  const name = p.name || "Unnamed Location";
  const type = p.feature_type || "General Feature";
  const risk = p.risk_level || "Not Specified";
  const notes = p.capacity_or_notes || "No additional remarks.";
  const lng = Number(coords[0]).toFixed(5);
  const lat = Number(coords[1]).toFixed(5);

  const popupHTML = `
    <div class="popup-box">
      <h3>${name}</h3>
      <p><strong>Feature Type:</strong> ${type}</p>
      <p><strong>Risk Level:</strong> ${risk}</p>
      <p><strong>Coordinates:</strong> ${lat}° N, ${lng}° E</p>
      <p><strong>Capacity / Notes:</strong> ${notes}</p>
    </div>
  `;

  layer.bindPopup(popupHTML);
}

// Module 9: Dynamically Fetch & Render External GeoJSON
const hazardOverlayGroup = L.layerGroup().addTo(map);

fetch("data/hazards_evac.geojson")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return response.json();
  })
  .then((geojsonData) => {
    const geojsonLayer = L.geoJSON(geojsonData, {
      pointToLayer: stylePointFeature,
      onEachFeature: bindFeaturePopup
    });

    geojsonLayer.addTo(hazardOverlayGroup);

    if (geojsonLayer.getBounds().isValid()) {
      map.fitBounds(geojsonLayer.getBounds(), { padding: [30, 30] });
    }
  })
  .catch((error) => {
    console.error("Failed to load GeoJSON dataset:", error);
  });

// Module 5: Basemap & Overlay Layer Control
const baseMaps = {
  "OpenStreetMap (Streets)": osmLayer,
  "Esri World Imagery (Satellite)": esriSatellite
};

const overlayMaps = {
  "Hazards & Evacuation Centers": hazardOverlayGroup,
  "MDRRMO Command Center": commandCenterMarker
};

L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);