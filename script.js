const apiKey = "b59b728d9688056648a54426023df259"; // Replace with your key


const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

// Hero Card Elements
const cityName = document.getElementById("cityName");
const dateEl = document.getElementById("date");
const tempEl = document.getElementById("temp");
const descEl = document.getElementById("description");

// Metrics
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const uvEl = document.getElementById("uv");

// Chart and Icons
let forecastChart;
const forecastIconsContainer = document.getElementById("forecastIcons");

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    }
});

async function getWeather(city) {
    try {
        // Current weather
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        const data = await response.json();
        if (data.cod !== 200) {
            alert("City not found!");
            return;
        }

        cityName.textContent = data.name;
        dateEl.textContent = new Date().toLocaleDateString();
        tempEl.textContent = `${data.main.temp}°C`;
        descEl.textContent = data.weather[0].description;

        humidityEl.textContent = `${data.main.humidity}%`;
        windEl.textContent = `${data.wind.speed} m/s`;

        // UV Index
        const lat = data.coord.lat;
        const lon = data.coord.lon;
        const uvResponse = await fetch(`https://api.openweathermap.org/data/2.5/uvi?lat=${lat}&lon=${lon}&appid=${apiKey}`);
        const uvData = await uvResponse.json();
        uvEl.textContent = uvData.value;

        // 5-day forecast
        const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
        const forecastData = await forecastResponse.json();

        const forecastList = forecastData.list.filter(item => item.dt_txt.includes("12:00:00"));
        const labels = forecastList.map(item => new Date(item.dt_txt).toLocaleDateString());
        const temps = forecastList.map(item => item.main.temp);

        renderChart(labels, temps);

        // Render icons below chart
        forecastIconsContainer.innerHTML = "";
        forecastList.forEach(item => {
            const iconCode = item.weather[0].icon;
            const img = document.createElement("img");
            img.src = `https://openweathermap.org/img/wn/${iconCode}.png`;
            img.alt = item.weather[0].description;
            forecastIconsContainer.appendChild(img);
        });

        // Dynamic background
        const mainWeather = data.weather[0].main.toLowerCase();
        if(mainWeather.includes("cloud")) document.body.style.background = "linear-gradient(to bottom, #bdc3c7, #2c3e50)";
        else if(mainWeather.includes("rain")) document.body.style.background = "linear-gradient(to bottom, #4e54c8, #8f94fb)";
        else if(mainWeather.includes("clear")) document.body.style.background = "linear-gradient(to bottom, #fceabb, #f8b500)";
        else document.body.style.background = "linear-gradient(to bottom, #00c6ff, #0072ff)";

    } catch (error) {
        console.error(error);
        alert("Error fetching weather data.");
    }
}

function renderChart(labels, temps) {
    const ctx = document.getElementById("forecastChart").getContext("2d");

    if(forecastChart) forecastChart.destroy();

    forecastChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Temp (°C)",
                data: temps,
                borderColor: "orange",
                backgroundColor: "rgba(255, 165, 0, 0.2)",
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: false
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}