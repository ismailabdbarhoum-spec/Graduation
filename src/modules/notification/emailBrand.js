const env = require('../../config/env');

/**
 * Absolute URL for the SunGate mark used in HTML emails (requires a publicly reachable host).
 * Override with `SUNGATE_EMAIL_LOGO_URL` when testing locally (e.g. ngrok) or when hosting the asset on a CDN.
 */
function sunGateEmailLogoUrl() {
  const override = process.env.SUNGATE_EMAIL_LOGO_URL;
  if (override && String(override).trim()) {
    return String(override).trim().replace(/\/$/, '');
  }
  return `https://res.cloudinary.com/dzy5pvokd/image/upload/v1778316135/2f890d5d5a434d3cae4194a43223a4a1_wpejyz.png`;
}

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/**
 * Raw &lt;img&gt; for templates that already provide a wrapper (e.g. gradient header).
 * @param {{ height?: number }} [opts]
 */
function sunGateLogoImgHtml({ height = 52 } = {}) {
  const url = sunGateEmailLogoUrl();
  const h = Number(height) || 52;
  const src = escapeAttr(url);
  return `<img src="${src}" alt="SunGate" width="180" height="${h}" style="height:${h}px;width:180px;max-width:100%;display:block;margin:0 auto;border:0;outline:none;text-decoration:none;object-fit:contain;" />`;
}

/**
 * Logo on a light tile so it reads cleanly on colored email headers (blue/teal bars).
 * @param {{ height?: number }} [opts]
 */
function sunGateLogoBadgeHtml({ height = 52 } = {}) {
  const inner = sunGateLogoImgHtml({ height });
  return `<div style="display:inline-block;padding:10px 14px;background:rgba(255,255,255,0.96);border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,0.12);">${inner}</div>`;
}

module.exports = {
  sunGateEmailLogoUrl,
  sunGateLogoImgHtml,
  sunGateLogoBadgeHtml,
};
