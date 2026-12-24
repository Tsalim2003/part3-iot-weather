const axios = require("axios");

// Coordonnées d'Alger
const LAT = 36.75;
const LON = 3.06;

async function fromOpenMeteo() {
  const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: { latitude: LAT, longitude: LON, current: "temperature_2m,relative_humidity_2m" },
    timeout: 10000,
  });
  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
  };
}

// API de secours : données de MET Norway
async function fromMetNorway() {
  const { data } = await axios.get("https://api.met.no/weatherapi/locationforecast/2.0/compact", {
    params: { lat: LAT, lon: LON },
    headers: { "User-Agent": "https://toumi-aoyt.onrender.com github.com/Tsalim2003" },
    timeout: 10000,
  });
  const details = data.properties.timeseries[0].data.instant.details;
  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity,
  };
}

async function fetchWeather() {
  let values;
  try {
    values = await fromOpenMeteo();
  } catch (err) {
    console.log("Open-Meteo indisponible :", err.message);
    values = await fromMetNorway();
  }
  return { ...values, timestamp: new Date() };
}

module.exports = fetchWeather;