from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import jwt
import datetime
from functools import wraps

app = Flask(__name__)
CORS(app)  # enables CORS for local dev
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'  # Change this in production!

GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"


# For demo purposes, we'll use a simpler approach
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # For demo, allow requests without token but with a warning
        token = request.args.get('token')

        if not token:
            # Instead of rejecting, just note that it's a demo request
            # In a real app, you would return an error
            print("Warning: Request without token - demo mode")

        return f(*args, **kwargs)

    return decorated


@app.route('/api/login', methods=['POST'])
def login():
    auth_data = request.get_json()
    provider = auth_data.get('provider')

    # For demo purposes, create a simple token
    if provider in ['google', 'facebook', 'github', 'guest']:
        token = jwt.encode({
            'user': f'{provider}_user',
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'])

        return jsonify({'token': token})

    return jsonify({'error': 'Invalid provider'}), 400


@app.get("/api/weather")
@token_required
def get_weather():
    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "Query param ?city= is required"}), 400

    try:
        # 1) Geocode city → lat/lon
        g = requests.get(GEOCODE_URL, params={"name": city, "count": 1}).json()
        if not g.get("results"):
            return jsonify({"error": f"City '{city}' not found"}), 404
        place = g["results"][0]
        lat, lon = place["latitude"], place["longitude"]

        # 2) Get forecast
        f = requests.get(FORECAST_URL, params={
            "latitude": lat,
            "longitude": lon,
            "current_weather": True,
            "hourly": "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weathercode",
            "daily": "weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum",
            "timezone": "auto"
        }).json()

        data = {
            "query": city,
            "resolved_name": ", ".join([x for x in [
                place.get("name"),
                place.get("admin1"),
                place.get("country")
            ] if x]),
            "latitude": lat,
            "longitude": lon,
            "elevation": f.get("elevation"),
            "current": f.get("current_weather"),
            "hourly": f.get("hourly"),
            "daily": f.get("daily")
        }
        return jsonify(data)
    except Exception as e:
        print(f"Error fetching weather: {e}")
        return jsonify({"error": "Failed to fetch weather data"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)