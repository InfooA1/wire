window.AppViews = window.AppViews || {};

window.AppViews["home"] = {
  render(container) {
    const keyData = window.AppState.keyData || {};
    const typeLabel = keyData.type_kunci || "-";
    const expFormatted = keyData.expired_at
      ? new Date(keyData.expired_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })
      : "-";

    container.innerHTML = `
      <div class="chamfer-card">
        <div class="card-inner">
          <div class="card-top">
            <span class="label-muted">SISA WAKTU</span>
            <button type="button" class="sync-btn" onclick="syncData()">SINKRON ↻</button>
          </div>
          <div class="timer-row">
            <div class="timer-unit"><span class="timer-num" id="t-h">00</span><span class="timer-lbl">H</span></div>
            <div class="timer-unit"><span class="timer-num" id="t-j">00</span><span class="timer-lbl">J</span></div>
            <div class="timer-unit"><span class="timer-num" id="t-m">00</span><span class="timer-lbl">M</span></div>
            <div class="timer-unit"><span class="timer-num" id="t-d">00</span><span class="timer-lbl">D</span></div>
          </div>
          <div class="seg-bar" id="seg-bar"></div>
        </div>
      </div>

      <div class="chamfer-card">
        <div class="card-inner">
          <div class="card-top" style="margin-bottom:8px;">
            <span class="label-muted">ACTIVE KEY</span>
          </div>
          <div class="key-row">
            <div class="key-display" id="active-key-display">${window.AppState.keyVisible ? escapeHtml(window.AppState.currentKey) : "••••••••••"}</div>
            <button type="button" class="icon-btn" id="toggleKeyBtn" onclick="toggleKeyVisibility()" aria-label="Lihat Key">👁</button>
            <button type="button" class="copy-btn" id="copyKeyBtn" onclick="copyKey()">SALIN</button>
          </div>
          <div class="meta-grid">
            <div>
              <div class="label-muted">TIPE</div>
              <div class="meta-val" id="meta-type">${escapeHtml(typeLabel)}</div>
            </div>
            <div>
              <div class="label-muted">EXPIRED</div>
              <div class="meta-val" id="meta-expired">${escapeHtml(expFormatted)}</div>
            </div>
            <div>
              <div class="label-muted">DEVICE</div>
              <div class="meta-val">1/1</div>
            </div>
          </div>
        </div>
      </div>

      <div id="home-panel-slot"></div>

      <div class="help-label">BUTUH BANTUAN / UPDATE?</div>
      <div class="help-grid">
        <button type="button" class="chamfer-btn help-btn green" onclick="openWaChannel()">SALURAN WA</button>
        <button type="button" class="chamfer-btn help-btn" onclick="syncData()">CEK STATUS</button>
      </div>
    `;

    const segBar = document.getElementById("seg-bar");
    if (segBar) {
      for (let i = 0; i < 20; i++) {
        const s = document.createElement("div");
        s.className = "seg";
        segBar.appendChild(s);
      }
    }

    renderPanels();
    if (keyData.expired_at) {
      startCountdown(keyData.expired_at, typeLabel);
    }
  }
};
