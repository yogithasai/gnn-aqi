import { useState } from "react";
import AQIMap from "./components/AQIMap";
import CountUp from "react-countup";

function getAQIStatus(aqi) {
  if (!aqi) return "";
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Poor";
  return "Severe";
}

function getColor(aqi) {
  if (!aqi) return "text-slate-400";
  if (aqi <= 50) return "text-green-400";
  if (aqi <= 100) return "text-yellow-400";
  if (aqi <= 150) return "text-orange-400";
  return "text-red-500";
}

function App() {
  const [selectedStation, setSelectedStation] = useState("Abids");
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  // ✅ FIXED FUNCTION
  const fetchPrediction = async (stationOverride) => {
    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          station: stationOverride || selectedStation,
          date: selectedDate,
          time: selectedTime,
        }),
      });

      const data = await response.json();
      console.log("API response:", data); // debug

      setPrediction(data);
      setLoading(false);
    } catch (error) {
      console.error("Prediction error:", error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* NAVBAR */}
      <nav className="px-10 py-5 border-b border-white/10">
        <h1 className="text-2xl font-bold text-orange-500">
          GNN AQI Dashboard
        </h1>
      </nav>

      {/* MAIN */}
      <div className="p-10 grid lg:grid-cols-2 gap-8">

        {/* LEFT */}
        <div className="space-y-6">

          {/* AQI CARD */}
          <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 flex justify-between items-center min-h-[180px]">

            <div>
              <h2 className="text-sm text-slate-400 mb-1">
                Real-time AQI
              </h2>

              <h3 className="text-lg mb-3">
                {selectedStation}
              </h3>

              <div className={`text-6xl font-bold ${getColor(prediction?.aqi)}`}>
                {prediction ? <CountUp end={prediction.aqi} duration={1.5} /> : "--"}
              </div>

              <div className="text-slate-300 mt-1">
                {prediction ? getAQIStatus(prediction.aqi) : "Waiting..."}
              </div>
            </div>

            <img
              src={
                !prediction
                  ? "/moderate.png"
                  : prediction.aqi <= 100
                    ? "/good.png"
                    : prediction.aqi <= 150
                      ? "/moderate.png"
                      : "/severe.png"
              }
              className="h-52 opacity-95 drop-shadow-xl"
            />

          </div>

          {/* POLLUTANTS */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 grid grid-cols-3 gap-4">

            <div className="text-center">
              <p className="text-sm text-slate-400">PM2.5</p>
              <p className="text-2xl font-bold">
                {prediction?.components?.pm25 ?? "--"}
              </p>
            </div>

            <div className="text-center">
              <p className="text-sm text-slate-400">PM10</p>
              <p className="text-2xl font-bold">
                {prediction?.components?.pm10 ?? "--"}
              </p>
            </div>

            <div className="text-center">
              <p className="text-sm text-slate-400">NO₂</p>
              <p className="text-2xl font-bold">
                {prediction?.components?.no2 ?? "--"}
              </p>
            </div>

          </div>

          {/* CONTROLS */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">

            <label className="block text-sm mb-2 text-slate-400">
              Select Station
            </label>

            {/* ✅ FIXED DROPDOWN */}
            <select
              value={selectedStation}
              onChange={(e) => {
                const station = e.target.value;
                setSelectedStation(station);
                setPrediction(null); // optional reset
              }}
              className="w-full mb-4 px-4 py-2 bg-slate-800 rounded-lg"
            >
              <option>Abids</option>
              <option>Madhapur</option>
              <option>Secunderabad</option>
              <option>Bollaram</option>
              <option>Sanathnagar</option>
            </select>

            {/* DATE + TIME */}
            <div className="flex gap-3 mb-4">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-800 rounded-lg"
              />

              <input
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-800 rounded-lg"
              />
            </div>

            {/* BUTTON */}
            <button
              onClick={() => fetchPrediction()}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 rounded-lg"
            >
              Predict with GNN
            </button>

          </div>

        </div>

        {/* MAP */}
        <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800">
          <AQIMap
            selectedStation={selectedStation}
            onSelectStation={(name) => {
              setSelectedStation(name);
              setPrediction(null);
            }}
          />
        </div>

      </div>

    </div>
  );
}

export default App;