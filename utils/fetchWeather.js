const axios = require("axios");

// Default location: Algiers (same coordinates as in the assignment)
const URL = "https://api.open-meteo.com/v1/forecast";

async function fetchWeather() {
  const { data } = await axios.get(URL, {
    params: {
      latitude: 36.75,
      longitude: 3.06,
      current: "temperature_2m,relative_humidity_2m",
    },
    timeout: 10000,
  });

  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date(), // the moment our "sensor" took the reading
  };
}

module.exports = fetchWeather;
