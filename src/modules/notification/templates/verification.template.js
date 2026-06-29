const {
  escapeHtml,
  buildSunGateEmail,
  bodyParagraph,
  otpCodeBlock,
} = require('./emailLayout');

function verificationTemplate({ firstName, token }) {
  const safeName = escapeHtml(firstName || 'مستخدم');
  const bodyHtml = [
    bodyParagraph(`مرحباً <strong style="color:#111827;">${safeName}</strong>،`),
    bodyParagraph(
      'شكراً لانضمامك إلى SunGate. يرجى استخدام رمز التحقق أدناه لإكمال التسجيل وتفعيل حسابك.'
    ),
    otpCodeBlock(token),
    bodyParagraph(
      '<span style="font-size:13px;color:#6b7280;">صلاحية الرمز محدودة. لا تشارك هذا الرمز مع أي شخص.</span>'
    ),
  ].join('');

  return {
    subject: 'تأكيد حسابك — SunGate',
    text: `مرحباً ${firstName || 'مستخدم'}،\n\nرمز التحقق الخاص بك هو: ${token}\n\nإذا لم تطلب هذا الرمز، يمكنك تجاهل هذه الرسالة.`,
    html: buildSunGateEmail({
      dir: 'rtl',
      headerTitle: 'تأكيد البريد الإلكتروني',
      headerSubtitle: 'خطوة أخيرة لتفعيل حسابك',
      bodyHtml,
      footerNote: 'إذا لم تطلب هذا الرمز، يمكنك تجاهل هذه الرسالة بأمان.',
    }),
  };
}

module.exports = verificationTemplate;
