// 地図初期化時に最大ズームを指定
map = L.map('map', { maxZoom: 19 }).setView(startLocation, 16);

// AEDマーカー設定
aedLocations.forEach(loc => {
  const marker = L.marker([loc.lat, loc.lng], {
    icon: L.divIcon({ 
      className:'', 
      html:'<div class="aed-icon">AED</div>', 
      iconSize:[32,32], 
      iconAnchor:[16,32] 
    })
  }).addTo(map);

  // タップ・クリックでも必ずポップアップ開く
  marker.on('click touchstart', () => {
    const distance = getDistanceTo(loc);
    const disabled = distance > DISTANCE_LIMIT ? 'disabled' : '';
    const popupContent = `
      <b>ヒント:</b> ${loc.hint}<br>
      <button id="btn-${loc.id}" class="stamp-btn" ${disabled}>スタンプ取得</button>
    `;
    marker.bindPopup(popupContent).openPopup();

    // ボタンイベント登録
    setTimeout(() => {
      const btn = document.getElementById('btn-' + loc.id);
      if(btn) btn.addEventListener('click', () => collectStamp(loc.id, btn, marker));
    }, 100);
  });
});

// 現在地マーカーを定期更新
if(navigator.geolocation) {
  navigator.geolocation.watchPosition(pos => {
    const latlng = [pos.coords.latitude, pos.coords.longitude];
    if(currentMarker) {
      currentMarker.setLatLng(latlng);
    } else {
      currentMarker = L.marker(latlng, {
        icon: L.divIcon({ className:'', html:'<div class="current-pos"></div>', iconSize:[24,24], iconAnchor:[12,12] })
      }).addTo(map).bindPopup("あなたの現在地");
    }
    updateDistances();
  }, err => console.log(err), { enableHighAccuracy: true });
}
