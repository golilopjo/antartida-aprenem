(() => {
  const element = document.getElementById('school-map');
  if (!element) return;
  const status = document.getElementById('map-status');
  const en = document.documentElement.lang === 'en';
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
      html: '<span style="display:block;width:14px;height:14px;box-sizing:border-box;border:2px solid white;border-radius:50%;box-shadow:0 1px 4px #0008;background:' + color + '"></span>',
      iconSize: [14, 14],
      popupAnchor: [0, -8]
    });
    L.marker(point, { icon, title: centre.nom }).addTo(map).bindPopup(popup);
  }

  if (points.length) {
    map.fitBounds(points, { padding: [24, 24], maxZoom: 15 });
    status.textContent = en
      ? points.length + ' participating schools · Blue: school · Orange: secondary school'
      : points.length + ' centres participants · Blau: escola · Taronja: institut';
  } else {
    map.fitBounds([[40.5, 0.15], [42.9, 3.35]]);
    status.textContent = en ? 'Schools will appear here as they join.'
      : 'Els centres apareixeran aquí a mesura que es confirmi la participació.';
  }
})();
