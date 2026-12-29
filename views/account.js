window.AppViews = window.AppViews || {};

window.AppViews["account"] = {
  render(container) {
    const keyData = window.AppState.keyData || {};
    const typeLabel = keyData.type_kunci || "-";
    const deviceId = keyData.device_id || "-";

    container.innerHTML = `
      <div class="page-title">AKUN</div>
      <div class="card-top" style="margin-bottom:8px;">
        <span class="label-muted">ACTIVE SESSIONS</span>
        <span class="label-muted">1</span>
      </div>
      <div class="chamfer-card">
        <div class="card-inner">
          <div class="session-row">
            <div class="session-icon">💻</div>
            <div class="session-body">
              <div class="session-top">
                <span class="session-name" id="session-device-name">${escapeHtml(detectDeviceName())}</span>
                <span class="this-device-badge">THIS DEVICE</span>
              </div>
              <div class="session-sub" id="session-device-id">ID: ${escapeHtml(deviceId)}</div>
              <div class="session-sub" id="session-key-info">Key: ${escapeHtml(typeLabel)} · Aktif</div>
            </div>
          </div>
        </div>
      </div>
      <button type="button" class="chamfer-btn logout-btn" onclick="logoutUser()">↪ Log out</button>
    `;
  }
};
