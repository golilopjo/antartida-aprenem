(() => {
  const element = document.getElementById('school-map');
  if (!element) return;
  const status = document.getElementById('map-status');
  const en = document.documentElement.lang === 'en';
  const es = document.documentElement.lang === 'es';
  if (!window.L) {
    status.textContent = en ? 'Map unavailable.' : 'Mapa no disponible.';
    return;
  }

  const map = L.map(element, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  const points = [];
  const markers = [];
  const lines = L.layerGroup().addTo(map);
  for (const centre of window.centresParticipants || []) {
    if (!Number.isFinite(centre.lat) || !Number.isFinite(centre.lon)) continue;
    const point = [centre.lat, centre.lon];
    points.push(point);
    const popup = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = centre.nom;
    popup.append(name);
    for (const line of [centre.municipi, centre.zer]) {
      if (line) popup.append(document.createElement('br'), document.createTextNode(line));
    }

    const color = centre.institut ? '#d65300' : '#006cb7';
    const icon = L.divIcon({
      className: 'school-marker',
      html: `<span aria-hidden="true" style="display:grid;place-items:center;width:42px;height:42px;box-sizing:border-box;border:3px solid ${color};border-radius:50%;background:white;box-shadow:0 2px 6px #0006;font-size:26px;line-height:1">🐧</span>`,
      iconSize: [42, 42],
      popupAnchor: [0, -22]
    });
    const marker = L.marker(point, { icon, title: centre.nom }).addTo(map).bindPopup(popup);
    markers.push(marker);
  }

  // Keep nearby schools clickable while preserving their geographic anchors.
  function positionMarkers() {
    lines.clearLayers();
    const placed = [];
    const size = map.getSize();
    markers.forEach((marker, index) => {
      const origin = map.latLngToContainerPoint(points[index]);
      let target = origin;
      const available = candidate => placed.every(other => candidate.distanceTo(other) >= 46);
      if (!available(origin)) {
        const candidates = [];
        for (let radius = 24; radius <= 200; radius += 12) {
          for (let step = 0; step < 16; step++) {
            const angle = step * Math.PI / 8;
            const candidate = origin.add([radius * Math.cos(angle), radius * Math.sin(angle)]);
            if (available(candidate)) candidates.push(candidate);
          }
          if (candidates.some(visible)) break;
        }
        target = candidates.find(visible) || candidates[0] || origin;
      }
      placed.push(target);
      const location = target === origin ? points[index] : map.containerPointToLatLng(target);
      marker.setLatLng(location);
      if (target !== origin) {
        const style = { color: '#143e55', weight: 2, interactive: false };
        L.polyline([points[index], location], style).addTo(lines);
        L.circleMarker(points[index], { ...style, radius: 3, fillOpacity: 1 }).addTo(lines);
      }
    });

    function visible(point) {
      return point.x >= 24 && point.y >= 24 && point.x <= size.x - 24 && point.y <= size.y - 24;
    }
  }

  if (points.length) {
    map.fitBounds(points, { padding: [46, 46], maxZoom: 15 });
    positionMarkers();
    map.on('zoomend resize', positionMarkers);
    status.textContent = en
      ? points.length + ' participating schools · Blue: school · Orange: secondary school'
      : es
        ? points.length + ' centros participantes · Azul: escuela · Naranja: instituto'
        : points.length + ' centres participants · Blau: escola · Taronja: institut';
  } else {
    map.fitBounds([[40.5, 0.15], [42.9, 3.35]]);
    status.textContent = '';
  }
})();
