const API_KEY = "fc4beba7f3e80b159b7ec18148e468a1";

const searchScreen = document.getElementById("searchScreen");
const weatherScreen = document.getElementById("weatherScreen");

const cityInput = document.getElementById("cityInput");
const searchIcon = document.getElementById("searchIcon");
const locationBtn = document.getElementById("locationBtn");
const backBtn = document.getElementById("backBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");
const forecast = document.getElementById("forecast");
const weatherIcon = document.getElementById("weatherIcon");
const hero = document.getElementById("hero");
const errorMsg = document.getElementById("errorMsg");

const iconMap = {
  Clear: "☀️",
  Clouds: "⛅",
  Rain: "🌧️",
  Thunderstorm: "🌩️",
  Snow: "❄️"
};

function showWeather() {
  searchScreen.classList.remove("active");
  weatherScreen.classList.add("active");
}

function showSearch() {
  weatherScreen.classList.remove("active");
  searchScreen.classList.add("active");
}

function setVisuals(main) {
  hero.className = "hero";

  if (main === "Clear") hero.classList.add("sunny");
  else if (main === "Rain") hero.classList.add("rainy");
  else if (main === "Thunderstorm") hero.classList.add("thunder");
  else hero.classList.add("cloudy");

  weatherIcon.textContent = iconMap[main] || "🌤️";
}

async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    if (!res.ok) throw new Error("City not found");

    const data = await res.json();

    cityName.textContent = data.name;
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    condition.textContent = data.weather[0].description;
    wind.textContent = `${data.wind.speed} m/s`;
    humidity.textContent = `${data.main.humidity}%`;

    setVisuals(data.weather[0].main);
    getForecast(city);
    showWeather();
  } catch (err) {
    errorMsg.textContent = err.message;
  }
}

async function getForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
  );
  const data = await res.json();

  forecast.innerHTML = "";

  data.list
    .filter(item => item.dt_txt.includes("12:00:00"))
    .slice(0, 5)
    .forEach(day => {
      const icon = iconMap[day.weather[0].main] || "🌤️";
      forecast.innerHTML += `
        <div>
          ${new Date(day.dt_txt).toLocaleDateString("en-US",{weekday:"short"})}
          <span>${icon}</span>
          ${Math.round(day.main.temp)}°
        </div>
      `;
    });
}

/* Events */
searchIcon.onclick = () => {
  if (cityInput.value.trim()) getWeather(cityInput.value.trim());
};

cityInput.addEventListener("keydown", e => {
  if (e.key === "Enter") getWeather(cityInput.value.trim());
});

locationBtn.onclick = () => {
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude, longitude } = pos.coords;
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    )
      .then(res => res.json())
      .then(data => {
        cityName.textContent = data.name;
        temperature.textContent = `${Math.round(data.main.temp)}°C`;
        condition.textContent = data.weather[0].description;
        wind.textContent = `${data.wind.speed} m/s`;
        humidity.textContent = `${data.main.humidity}%`;
        setVisuals(data.weather[0].main);
        getForecast(data.name);
        showWeather();
      });
  });
};

backBtn.onclick = showSearch;
