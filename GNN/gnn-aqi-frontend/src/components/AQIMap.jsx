import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";

const stations = [
  { name: "Abids", position: [17.3833, 78.4804], aqi: 130 },
  { name: "Madhapur", position: [17.4483, 78.3915], aqi: 90 },
  { name: "Secunderabad", position: [17.4399, 78.4983], aqi: 160 },
  { name: "Bollaram", position: [17.5550, 78.3670], aqi: 110 },
  { name: "Sanathnagar", position: [17.4569, 78.4435], aqi: 140 },
];

function getColor(aqi) {
  if (aqi <= 50) return "green";
  if (aqi <= 100) return "yellow";
  if (aqi <= 150) return "orange";
  return "red";
}

export default function AQIMap({ onSelectStation, selectedStation }) {
  return (
    <MapContainer
      center={[17.3850, 78.4867]}
      zoom={11}
      className="h-full w-full"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      {stations.map((station) => (
        <CircleMarker
          key={station.name}
          center={station.position}
          radius={station.name === selectedStation ? 14 : 8} // 🔥 highlight
          pathOptions={{
            color: getColor(station.aqi),
            fillColor: getColor(station.aqi),
            fillOpacity: 0.9,
            weight: station.name === selectedStation ? 4 : 1,
          }}
          eventHandlers={{
            click: () => {
              onSelectStation(station.name); // 🔥 send to App
            },
          }}
        >
          <Tooltip>{station.name}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}