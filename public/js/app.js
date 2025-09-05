document.addEventListener("DOMContentLoaded", function () {
  const searchBtn = document.getElementById("search-btn");
  const locationBtn = document.getElementById("location-btn");
  const cityInput = document.getElementById("city-input");
  const loading = document.getElementById("loading");
  const errorModal = document.getElementById("error-modal");
  const closeErrorModal = document.getElementById("close-error-modal");
  const errorMessage = document.getElementById("error-message");

  searchBtn.addEventListener("click", searchByCity);
  locationBtn.addEventListener("click", getLocationWeather);
  cityInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") searchByCity();
  });
  closeErrorModal.addEventListener("click", () => {
    errorModal.style.display = "none";
  });

  function searchByCity() {
    const city = cityInput.value.trim();
    if (!city) {
      showError("Please enter a city name");
      return;
    }
    fetchWeather({ city });
  }

  function getLocationWeather() {
    if (!navigator.geolocation) {
      showError("Geolocation not supported");
      return;
    }
    loading.style.display = "flex";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        loading.style.display = "none";
        showError("Unable to get location");
      }
    );
  }

  async function fetchWeather(params) {
    try {
      loading.style.display = "flex";
      const qs = new URLSearchParams(params).toString();
      const res = await fetch(`/weather?${qs}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      displayWeather(data);
    } catch (err) {
      showError(err.message || "Failed to fetch weather");
    } finally {
      loading.style.display = "none";
    }
  }

  function displayWeather(data) {
    document.getElementById("location").textContent = data.name;
    document.getElementById(
      "current-temp"
    ).textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById("weather-condition").textContent =
      data.weather[0].description;
    document.getElementById(
      "feels-like"
    ).textContent = `${Math.round(data.main.feels_like)}°C`;
    document.getElementById("humidity").textContent = data.main.humidity;
    document.getElementById("wind").textContent = data.wind.speed;

    const weatherIcon = document.getElementById("weather-icon");
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    document.getElementById("forecast-container").innerHTML =
      "<p style='text-align:center;color:gray'>Forecast not available in free tier</p>";
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorModal.style.display = "flex";
  }
});
