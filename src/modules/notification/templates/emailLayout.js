const { sunGateLogoBadgeHtml } = require('../emailBrand');

const BRAND = {
  primary: '#0f766e',
  primaryDark: '#134e4a',
  text: '#111827',
  textSecondary: '#4b5563',
  textMuted: '#6b7280',
  border: '#e5e7eb',
  surface: '#ffffff',
  pageBg: '#f4f7fb',
  accentBg: '#f0fdfa',
  footerBg: '#f9fafb',
};

const FONT_STACK = "'Segoe UI', Tahoma, 'Helvetica Neue', Arial, sans-serif";

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizePlainText(value) {
  return String(value ?? '')
    .replace(/[<>]/g, '')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    .trim();
}

/**
 * @param {{ dir?: 'rtl' | 'ltr'; headerTitle: string; headerSubtitle?: string; bodyHtml: string; footerNote?: string }} opts
 */
function buildSunGateEmail({ dir = 'rtl', headerTitle, headerSubtitle = '', bodyHtml, footerNote = '' }) {
  const subtitleBlock = headerSubtitle
    ? `<p style="color:#d1fae5;margin:8px 0 0;font-size:14px;font-weight:400;line-height:1.5;">${headerSubtitle}</p>`
    : '';

  const footerNoteBlock = footerNote
    ? `<p style="margin:0 0 8px;font-size:12px;color:${BRAND.textMuted};line-height:1.6;">${footerNote}</p>`
    : '';

  return `
<div dir="${dir}" style="font-family:${FONT_STACK};background:${BRAND.pageBg};padding:32px 16px;margin:0;">
  <div style="max-width:560px;margin:0 auto;background:${BRAND.surface};border-radius:16px;overflow:hidden;border:1px solid ${BRAND.border};box-shadow:0 8px 24px rgba(15,23,42,0.08);">
    <div style="background:linear-gradient(135deg,${BRAND.primary},${BRAND.primaryDark});padding:28px 24px;text-align:center;">
      ${sunGateLogoBadgeHtml({ height: 52 })}
      <h1 style="color:#ffffff;margin:18px 0 0;font-size:22px;font-weight:600;line-height:1.35;letter-spacing:-0.02em;">${headerTitle}</h1>
      ${subtitleBlock}
    </div>
    <div style="padding:32px 28px;background:${BRAND.surface};">
      ${bodyHtml}
    </div>
    <div style="background:${BRAND.footerBg};padding:20px 24px;text-align:center;border-top:1px solid ${BRAND.border};">
      ${footerNoteBlock}
      <p style="margin:0;font-size:12px;color:${BRAND.textMuted};">© ${new Date().getFullYear()} SunGate. All rights reserved.</p>
    </div>
  </div>
</div>`.trim();
}

/**
 * @param {string} html
 */
function bodyParagraph(html) {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.75;color:${BRAND.textSecondary};">${html}</p>`;
}

/**
 * @param {string} token
 */
function otpCodeBlock(token) {
  const safe = escapeHtml(token);
  return `
<div style="text-align:center;margin:24px 0;">
  <div style="display:inline-block;background:${BRAND.accentBg};border:2px dashed ${BRAND.primary};border-radius:12px;padding:16px 28px;">
    <span style="font-size:32px;font-weight:700;color:${BRAND.primary};letter-spacing:6px;font-family:Consolas,'Courier New',monospace;">${safe}</span>
  </div>
</div>`;
}

/**
 * @param {string} innerHtml
 */
function contentPanel(innerHtml) {
  return `
<div style="background:${BRAND.footerBg};border:1px solid ${BRAND.border};border-radius:12px;padding:20px 22px;margin:20px 0;">
  ${innerHtml}
</div>`;
}

/**
 * @param {{ label: string; href: string }} opts
 */
function primaryButton({ label, href }) {
  const safeHref = escapeHtml(href);
  const safeLabel = escapeHtml(label);
  return `
<div style="text-align:center;margin:24px 0;">
  <a href="${safeHref}" style="display:inline-block;background:${BRAND.primary};color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:10px;font-size:15px;font-weight:600;">${safeLabel}</a>
</div>`;
}

module.exports = {
  BRAND,
  escapeHtml,
  sanitizePlainText,
  buildSunGateEmail,
  bodyParagraph,
  otpCodeBlock,
  contentPanel,
  primaryButton,
};
