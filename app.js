var form = document.getElementById("form");
var input = document.getElementById("city");
var statusEl = document.getElementById("status");
var btn = document.getElementById("searchBtn");

function weatherText(code) {
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 67) return  "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code >= 95) return "⛈️";
  return "☁️";
}

async function findCity(name) {
  var url = "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(name);
  var res = await fetch(url);
  if (!res.ok) throw new Error("The search service is not responding. Try again.");
  var data = await res.json();
  if (!data.results || !data.results.length) throw new Error("City not found. Try another city.");
  var c = data.results[0];
  return { name: c.name, country: c.country, lat: c.latitude, lon: c.longitude };
}

async function getWeather(lat, lon) {
  var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=5&timezone=auto";
  var res = await fetch(url);
  if (!res.ok) throw new Error("Could not load the forecast.");
  return res.json();
}

async function searchCity(name) {
  if (!name) { statusEl.textContent = "Type a city name."; return; }
  statusEl.textContent = "Loading...";
  btn.disabled = true;
  document.getElementById("current").classList.add("hidden");
document.getElementById("forecastTitle").classList.add("hidden");
document.getElementById("forecast").innerHTML = "";
  try {
    var city = await findCity(name);
    var weather = await getWeather(city.lat, city.lon);
    localStorage.setItem("lastCity", name);

    document.getElementById("cityName").textContent = city.name + ", " + city.country;
    document.getElementById("weatherIcon").textContent = weatherText(weather.current.weather_code);
    document.getElementById("temp").textContent = Math.round(weather.current.temperature_2m) + "°C";
    document.getElementById("condition").textContent = weatherText(weather.current.weather_code);
    document.getElementById("current").classList.remove("hidden");
    document.getElementById("forecastTitle").classList.remove("hidden");
    statusEl.textContent = "Showing weather for " + city.name;

    var forecast = document.getElementById("forecast");
    forecast.innerHTML = "";
    weather.daily.time.forEach(function(dateStr, i) {
      var div = document.createElement("div");
      div.className = "day";
      var d = document.createElement("b");
      d.textContent = new Date(dateStr).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      var t = document.createElement("p");
      t.textContent = Math.round(weather.daily.temperature_2m_max[i]) + "° / " + Math.round(weather.daily.temperature_2m_min[i]) + "°";
      var c = document.createElement("p");
      c.textContent = weatherText(weather.daily.weather_code[i]);
      div.append(d, t, c);
      forecast.append(div);
    });
    } catch (err) {
    if (err instanceof TypeError) {
        statusEl.textContent =
            "Network problem. Please check your internet connection.";
    } else {
        statusEl.textContent = err.message;
    }
}
finally {
  btn.disabled=false;
}
}
form.addEventListener("submit", function(e) {
  e.preventDefault();
  searchCity(input.value.trim());
});

// Load last city on open
var last = localStorage.getItem("lastCity");
if (last) { input.value = last; searchCity(last); }