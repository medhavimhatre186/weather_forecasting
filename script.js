let chart;
let forecastChart;

async function getWeather() {
    const city = document.getElementById("city").value.trim();

    if (city === "") {
        document.getElementById("result").innerHTML = "Please enter a city name";
        return;
    }

    try {
        // 🌍 Geocoding API
        const geoRes = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );
        const geoData = await geoRes.json();

        if (!geoData.results) {
            document.getElementById("result").innerHTML = "City not found!";
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // 🌦 Weather API
        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,precipitation_probability_max&hourly=relativehumidity_2m&timezone=auto`
        );
        const weatherData = await weatherRes.json();

        // Current Weather
        const todayTemp = weatherData.current_weather.temperature;
        const wind = weatherData.current_weather.windspeed;

        // 🤖 Simple AI Prediction
        const yesterdayTemp = (todayTemp - 1.5).toFixed(1);
        const tomorrowTemp = (todayTemp + wind / 10).toFixed(1);

        const advice =
            todayTemp > 30 ? "🔥 Stay hydrated" :
            todayTemp < 20 ? "🧥 Cold weather" :
            "😊 Pleasant weather";

        document.getElementById("result").innerHTML = `
            <h3>${name}, ${country}</h3>
            <p>🌡 Current Temp: ${todayTemp} °C</p>
            <p>🌬 Wind Speed: ${wind} km/h</p>
            <hr>
            <h4>🤖 AI Forecast</h4>
            <p>📈 Predicted Temp Tomorrow: ${tomorrowTemp} °C</p>
            <p>🧠 AI Advice: ${advice}</p>
        `;

        // 🌧 Rain & 💧 Humidity
        const rain = weatherData.daily.precipitation_probability_max[0];
        const humidity = weatherData.hourly.relativehumidity_2m[0];

        document.getElementById("extra").innerHTML = `
            <h4>🌦 Extra Weather Info</h4>
            <p>🌧 Rain Probability: ${rain}%</p>
            <p>💧 Humidity: ${humidity}%</p>
        `;

        // Charts
        drawTodayChart(yesterdayTemp, todayTemp, tomorrowTemp);

        const days = weatherData.daily.time.slice(0, 5);
        const temps = weatherData.daily.temperature_2m_max.slice(0, 5);
        draw5DayChart(days, temps);

    } catch (err) {
        document.getElementById("result").innerHTML = "Error fetching data";
        console.error(err);
    }
}

function drawTodayChart(yesterday, today, tomorrow) {
    const ctx = document.getElementById("weatherChart").getContext("2d");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: ["Yesterday", "Today", "Tomorrow"],
            datasets: [{
                label: "Temperature (°C)",
                data: [yesterday, today, tomorrow],
                borderWidth: 2,
                tension: 0.4
            }]
        }
    });
}

function draw5DayChart(days, temps) {
    const ctx = document.getElementById("forecastChart").getContext("2d");

    if (forecastChart) forecastChart.destroy();

    forecastChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: days,
            datasets: [{
                label: "5-Day Max Temperature (°C)",
                data: temps,
                borderWidth: 2,
                tension: 0.4
            }]
        }
    });
}
