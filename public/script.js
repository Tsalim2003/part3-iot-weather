const $ = (id) => document.getElementById(id);
const button = $("fetch-btn");

async function getJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

function fillTable(tbody, readings) {
  tbody.replaceChildren();
  if (readings.length === 0) {
    const cell = tbody.insertRow().insertCell();
    cell.colSpan = 3;
    cell.textContent = "No readings yet. Press Fetch Now.";
    return;
  }
  for (const r of readings) {
    const row = tbody.insertRow();
    [new Date(r.timestamp).toLocaleString("en-GB"), `${r.temperature} °C`, `${r.humidity} %`]
      .forEach((text) => (row.insertCell().textContent = text));
  }
}

async function loadCurrent() {
  const res = await fetch("/api/readings/current");
  if (res.status === 404) {
    $("updated").textContent = "No readings yet.";
    return;
  }
  if (!res.ok) throw new Error("Could not load the current reading");
  const r = await res.json();
  $("temperature").textContent = `${r.temperature} °C`;
  $("humidity").textContent = `${r.humidity} %`;
  $("updated").textContent = `Measured ${new Date(r.timestamp).toLocaleString("en-GB")}`;
}

async function refresh() {
  try {
    const [, last24, all] = await Promise.all([
      loadCurrent(),
      getJSON("/api/readings/last24"),
      getJSON("/api/readings"),
    ]);
    fillTable($("last24"), last24);
    fillTable($("all"), all);
    $("count").textContent = all.length;
  } catch (err) {
    $("status").textContent = "Could not load readings. Reload the page to try again.";
  }
}

button.addEventListener("click", async () => {
  button.disabled = true;
  $("status").textContent = "Collecting…";
  try {
    await getJSON("/api/readings/fetch-now", { method: "POST" });
    $("status").textContent = "New reading stored.";
    await refresh();
  } catch (err) {
    $("status").textContent = "Could not collect a reading. Try again in a minute.";
  } finally {
    button.disabled = false;
  }
});

refresh();
setInterval(refresh, 5 * 60 * 1000);
