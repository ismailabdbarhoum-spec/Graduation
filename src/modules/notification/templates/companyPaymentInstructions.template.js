const {
  escapeHtml,
  sanitizePlainText,
  buildSunGateEmail,
  bodyParagraph,
  contentPanel,
  primaryButton,
} = require('./emailLayout');

function plainTextFromHtml(html) {
  return String(html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * @param {{ companyName: string; instructionsHtml?: string | null }} params
 */
function companyPaymentInstructionsTemplate({ companyName, instructionsHtml }) {
  const safeNameHtml = escapeHtml(companyName);
  const safeNameText = sanitizePlainText(companyName);
  const bodyHtml = instructionsHtml || '';
  const bodyPlain = plainTextFromHtml(bodyHtml);

  const emailBody = [
    bodyParagraph(`مرحباً <strong style="color:#111827;">${safeNameHtml}</strong>،`),
    bodyParagraph(
      'يسرّنا إبلاغك بأنه تم قبول طلب تسجيل شركتك. لإكمال تفعيل الحساب، يرجى اتباع تعليمات الدفع أدناه.'
    ),
    contentPanel(`
      <p style="margin:0 0 12px;font-size:15px;font-weight:600;color:#0f766e;">تفاصيل الدفع</p>
      <div style="font-size:14px;line-height:1.85;color:#374151;">${bodyHtml}</div>
    `),
    primaryButton({ label: 'التواصل عبر واتساب', href: 'https://wa.me/970566050770' }),
    bodyParagraph(
      '<span style="font-size:13px;color:#6b7280;">بعد إتمام الدفع، سيؤكد فريق الإدارة الاشتراك ويُفعّل حساب شركتك في التطبيق.</span>'
    ),
  ].join('');

  return {
    subject: 'تعليمات الدفع — SunGate',
    text: `مرحباً ${safeNameText},\n\nتم قبول طلب شركتك. يرجى إكمال خطوات الدفع:\n\n${bodyPlain}\n\nمع تحيات فريق SunGate`,
    html: buildSunGateEmail({
      dir: 'rtl',
      headerTitle: 'تم قبول طلب شركتك',
      headerSubtitle: 'خطوات إكمال الدفع وتفعيل الحساب',
      bodyHtml: emailBody,
      footerNote: 'للاستفسارات، تواصل معنا عبر واتساب أو البريد الرسمي للمنصة.',
    }),
  };
}

module.exports = companyPaymentInstructionsTemplate;
