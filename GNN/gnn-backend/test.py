import requests

url = "http://127.0.0.1:5000/predict"

data = {
    "station": "Madhapur",
    "date": "2024-03-01",
    "time": "10:00"
}

response = requests.post(url, json=data)

print(response.json())