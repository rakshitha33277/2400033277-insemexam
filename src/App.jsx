import React, { useState } from "react";
import "./App.css";

// Weather code to description mapping
function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };
  return weatherCodes[code] || "Unknown";
}

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState("");

  const fetchWeather = async (e) => {
    e.preventDefault();
    if (!city.trim()) {
      setError("Please enter a city name");
      setWeather(null);
      setForecast(null);
      return;
    }

    try {
      setError("");
      // First get coordinates using Nominatim
      const geocodeResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`
      );

      if (!geocodeResponse.ok) throw new Error("Failed to find location");
      
      const locations = await geocodeResponse.json();
      if (!locations.length) throw new Error("City not found");

      const { lat, lon, display_name } = locations[0];

      // Get weather forecast using Open-Meteo
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`
      );

      if (!weatherResponse.ok) throw new Error("Failed to fetch weather");

      const data = await weatherResponse.json();
      
      // Current weather
      const details = {
        name: display_name.split(',')[0], // Just use the city name part
        temperature: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        condition: getWeatherDescription(data.current.weather_code)
      };
      
      // Next 3 days forecast
      const forecastData = data.daily;
      const forecast = [];
      for (let i = 0; i < 3; i++) {
        forecast.push({
          date: new Date(forecastData.time[i]).toLocaleDateString(),
          maxTemp: forecastData.temperature_2m_max[i],
          minTemp: forecastData.temperature_2m_min[i],
          condition: getWeatherDescription(forecastData.weather_code[i]),
          precipitationChance: forecastData.precipitation_probability_max[i]
        });
      }
      
      setWeather(details);
      setForecast(forecast);
    } catch (err) {
      setError(err.message);
      setWeather(null);
    }
  };

  return (
    <div className="weather-container">
      <h1>🌤️ React Weather App</h1>

      <form onSubmit={fetchWeather} className="weather-form">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit">Get Weather</button>
      </form>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>{weather.name}</h2>
          <div className="current-weather">
            <h3>Current Weather</h3>
            <p>🌡️ Temperature: {weather.temperature}°C</p>
            <p>💧 Humidity: {weather.humidity}%</p>
            <p>🌦️ Condition: {weather.condition}</p>
          </div>
          
          {forecast && (
            <div className="forecast">
              <h3>3-Day Forecast</h3>
              <div className="forecast-cards">
                {forecast.map((day, index) => (
                  <div key={index} className="forecast-day">
                    <h4>{day.date}</h4>
                    <p>🌡️ High: {day.maxTemp}°C</p>
                    <p>🌡️ Low: {day.minTemp}°C</p>
                    <p>🌦️ {day.condition}</p>
                    <p>🌧️ Rain: {day.precipitationChance}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
