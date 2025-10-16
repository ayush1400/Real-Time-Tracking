// const socket = io();

// console.log("hey");

// if (navigator.geolocation) {
//   navigator.geolocation.watchPosition(
//     (position) => {
//       const { latitude, longitude } = position.coords;
//       socket.emit("send-location", { latitude, longitude });
//     },
//     (error) => {
//       console.error(error);
//     },
//     {
//       enableHighAccuracy: true,
//       timeout: 5000,
//       maximumAge: 0,
//     }
//   );
// }

// const map = L.map("map").setView([0, 0], 10);

// L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
//   attribution: "Real time tracker",
// }).addTo(map);

// const marker = {};

// socket.on("receive-location", (data) => {
//   const { id, latitude, longitude } = data;
//   map.setView([latitude, longitude], 16);
//   if (marker[id]) {
//     marker[id].setLatLng([latitude, longitude]);
//   } else {
//     marker[id] = L.marker([latitude, longitude]).addTo(map);
//   }
// });

// socket.on("user-diconnected", (id) => {
//   if (marker[id]) {
//     map.removerLayer(marker[id]);
//     delete marker[id];
//   }
// });

const socket = io();
console.log("hey");

// Detect device/browser automatically
const deviceName = navigator.userAgent;

// Geolocation tracking
if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      socket.emit("send-location", { latitude, longitude, deviceName });
    },
    (error) => {
      console.error(error);
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );
}

// Initialize map
const map = L.map("map").setView([0, 0], 2);

// OpenStreetMap tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "Real time tracker",
}).addTo(map);

// Keep track of markers
const markers = {};

// Default marker icon (your previous one)
// const defaultIcon = L.icon({
//   iconUrl: "marker-icon.png", // replace with your actual marker icon path
//   iconSize: [25, 41],
//   iconAnchor: [12, 41],
//   popupAnchor: [0, -35],
// });

socket.on("receive-location", (data) => {
  const { id, latitude, longitude, deviceName } = data;

  console.log(deviceName);

  // If marker exists, update position; else create new
  if (markers[id]) {
    markers[id].setLatLng([latitude, longitude]);
  } else {
    // Marker with popup showing device name
    markers[id] = L.marker([latitude, longitude]).addTo(map);
    markers[id].bindPopup(`
      <b>${deviceName}</b><br>
      Latitude: ${latitude.toFixed(6)}<br>
      Longitude: ${longitude.toFixed(6)}<br>
      Time: ${new Date().toLocaleTimeString()}
    `);
  }

  // Fit all markers in view
  const group = new L.featureGroup(Object.values(markers));
  map.fitBounds(group.getBounds(), { padding: [50, 50] });
});

socket.on("user-disconnected", (id) => {
  if (markers[id]) {
    map.removeLayer(markers[id]);
    delete markers[id];
  }
});
