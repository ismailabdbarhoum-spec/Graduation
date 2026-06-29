const {
  escapeHtml,
  buildSunGateEmail,
  bodyParagraph,
  otpCodeBlock,
} = require('./emailLayout');

function companyRegistrationOtpTemplate({ companyEmail, token }) {
  const safeEmail = escapeHtml(companyEmail);
  const bodyHtml = [
    bodyParagraph('تم استلام طلب تسجيل حساب شركة على منصة SunGate.'),
    bodyParagraph(`البريد المسجّل: <strong style="color:#111827;">${safeEmail}</strong>`),
    otpCodeBlock(token),
    bodyParagraph(
      '<span style="font-size:13px;color:#6b7280;">لا تشارك هذا الرمز مع أي شخص. صلاحية الرمز محدودة.</span>'
    ),
  ].join('');

  return {
    subject: 'رمز التحقق — تسجيل حساب شركة SunGate',
    text: `رمز التحقق لبريد الشركة ${companyEmail} هو: ${token}`,
    html: buildSunGateEmail({
      dir: 'rtl',
      headerTitle: 'تسجيل حساب شركة',
      headerSubtitle: 'التحقق من البريد الإلكتروني',
      bodyHtml,
      footerNote: 'بعد التحقق، أكمل بيانات الشركة والمستندات الرسمية في التطبيق.',
    }),
  };
}

module.exports = companyRegistrationOtpTemplate;
