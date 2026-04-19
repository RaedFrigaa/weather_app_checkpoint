// API Endpoints
const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

// DOM Elements
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const weatherInfo = document.getElementById("weatherInfo");
const errorMsg = document.getElementById("errorMsg");

// Event Listeners
searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleSearch();
});

// Main Search Handler
async function handleSearch() {
  const city = searchInput.value.trim();

  if (!city) {
    showError("Please enter a city name");
    return;
  }

  clearMessages();

  try {
    // Get city coordinates
    const coordinates = await getCoordinates(city);
    if (!coordinates) {
      showError("City not found. Please try again.");
      return;
    }

    // Fetch weather data
    const weatherData = await getWeatherData(coordinates);
    displayWeather(weatherData, coordinates);
    searchInput.value = "";
  } catch (error) {
    showError("Error fetching weather data. Please try again.");
    console.error("Error:", error);
  }
}

// Get city coordinates from name
async function getCoordinates(cityName) {
  try {
    const response = await fetch(
      `${GEOCODING_API}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`,
    );
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        latitude: result.latitude,
        longitude: result.longitude,
        name: result.name,
        country: result.country,
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

// Fetch weather data
async function getWeatherData(coordinates) {
  try {
    const response = await fetch(
      `${WEATHER_API}?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current=temperature_2m,weather_code,relative_humidity_2m&timezone=auto`,
    );
    const data = await response.json();
    return data.current;
  } catch (error) {
    console.error("Weather fetch error:", error);
    throw error;
  }
}

// Map weather code to description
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
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };
  return weatherCodes[code] || "Unknown";
}

// Display weather information
function displayWeather(weather, location) {
  const weatherDescription = getWeatherDescription(weather.weather_code);
  const temperature = Math.round(weather.temperature_2m);
  const humidity = weather.relative_humidity_2m || "N/A";

  weatherInfo.innerHTML = `
        <div class="city-name">${location.name}, ${location.country}</div>
        <div class="temp">${temperature}°C</div>
        <div class="description">${weatherDescription}</div>
        <div class="details">
            <div class="detail-item"><strong>Humidity:</strong> ${humidity}%</div>
            <div class="detail-item"><strong>Latitude:</strong> ${location.latitude.toFixed(2)}°</div>
            <div class="detail-item"><strong>Longitude:</strong> ${location.longitude.toFixed(2)}°</div>
        </div>
    `;
}

// Error handling
function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.add("show");
  weatherInfo.innerHTML = "<p>Enter a city name to get weather info</p>";
}

function clearMessages() {
  errorMsg.classList.remove("show");
  errorMsg.textContent = "";
}
