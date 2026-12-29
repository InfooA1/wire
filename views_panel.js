window.AppViews = window.AppViews || {};

window.AppViews["panel"] = {
  render(container) {
    container.innerHTML = `
      <div class="page-title">PANEL</div>
      <div id="panel-tab-slot"></div>
      <button type="button" class="chamfer-btn help-btn" style="width:100%;" onclick="openPlatformModal(true)">
        GANTI PLATFORM (ANDROID / IPHONE)
      </button>
    `;
    renderPanels();
  }
};
