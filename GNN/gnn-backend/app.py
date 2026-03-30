from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import torch.nn.functional as F
from torch_geometric.nn import GCNConv
import numpy as np

app = Flask(__name__)
CORS(app)

# -------------------------------
# MODEL DEFINITION
# -------------------------------

class STGCN(torch.nn.Module):
    def __init__(self, num_nodes):
        super(STGCN, self).__init__()
        self.gcn1 = GCNConv(2, 16)
        self.gcn2 = GCNConv(16, 2)

    def forward(self, x, edge_index):
        batch_size, time_steps, num_nodes, features = x.shape
        outputs = []

        for t in range(time_steps):
            xt = x[:, t, :, :]
            xt = xt.reshape(-1, 2)

            out = self.gcn1(xt, edge_index)
            out = F.relu(out)
            out = self.gcn2(out, edge_index)

            outputs.append(out.reshape(batch_size, num_nodes, 2))

        outputs = torch.stack(outputs, dim=1)
        outputs = torch.mean(outputs, dim=1)

        return outputs


# -------------------------------
# LOAD MODEL
# -------------------------------

model = STGCN(num_nodes=5)
model.load_state_dict(torch.load("stgcn_model.pth", map_location=torch.device("cpu")))
model.eval()

# -------------------------------
# GRAPH STRUCTURE
# -------------------------------

edge_index = torch.tensor([
    [0,0,0,0,1,1,1,1,2,2,2,3,3,4,4,4],
    [1,2,3,4,0,2,3,4,0,1,4,0,1,0,1,2]
], dtype=torch.long)

# -------------------------------
# STATION MAP
# -------------------------------

station_map = {
    "Abids": 0,
    "Madhapur": 1,
    "Secunderabad": 2,
    "Bollaram": 3,
    "Sanathnagar": 4
}


@app.route("/")
def home():
    return "GNN Backend is Running Successfully!"


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    station = data.get("station")

    if station not in station_map:
        return jsonify({"error": "Invalid station"}), 400

    print("API HIT")

    # -------------------------------
    # CLEAN INPUT GENERATION (FIXED)
    # -------------------------------

    latest_window = []

    for i in range(6):  # 6 time steps
        step = []
        for j in range(5):  # 5 stations
            
            base = 40 + j * 10
            
            no2 = base + np.random.randint(-10, 10)
            pm25 = base * 1.5 + np.random.randint(-20, 20)
            
            step.append([no2, pm25])
        
        latest_window.append(step)

    # Convert to tensor
    latest_window = torch.tensor(latest_window, dtype=torch.float32)
    latest_window = latest_window.unsqueeze(0)

    print("Input shape:", latest_window.shape)

    # -------------------------------
    # MODEL PREDICTION
    # -------------------------------

    with torch.no_grad():
        prediction = model(latest_window, edge_index)

    print("Raw prediction:", prediction)

    prediction = prediction.squeeze().numpy()

    station_index = station_map[station]
    values = prediction[station_index]

    no2 = values[0]
    pm25 = values[1]

    aqi_value = int(max(pm25 * 2, no2 * 1.5))

    return jsonify({
        "aqi": aqi_value,
        "components": {
            "no2": round(float(no2), 2),
            "pm25": round(float(pm25), 2)
        },
        "predicted_for": "Next Hour Forecast"
    })


if __name__ == "__main__":
    app.run(debug=True, use_reloader=False, host="0.0.0.0", port=5000)