const {
  escapeHtml,
  buildSunGateEmail,
  bodyParagraph,
  otpCodeBlock,
} = require('./emailLayout');

function resetPasswordTemplate({ firstName, token }) {
  const safeName = escapeHtml(firstName || 'مستخدم SunGate');
  const bodyHtml = [
    bodyParagraph(`مرحباً <strong style="color:#111827;">${safeName}</strong>،`),
    bodyParagraph('تلقّينا طلباً لإعادة تعيين كلمة المرور. استخدم رمز التحقق التالي لإتمام العملية.'),
    otpCodeBlock(token),
    bodyParagraph(
      '<span style="font-size:13px;color:#6b7280;">إذا لم تطلب إعادة التعيين، يمكنك تجاهل هذه الرسالة.</span>'
    ),
  ].join('');

  return {
    subject: 'إعادة تعيين كلمة المرور — SunGate',
    text: `مرحباً ${firstName || 'مستخدم SunGate'}،\n\nرمز إعادة تعيين كلمة المرور هو: ${token}\n\nإذا لم تطلب هذا الإجراء، تجاهل هذه الرسالة.`,
    html: buildSunGateEmail({
      dir: 'rtl',
      headerTitle: 'إعادة تعيين كلمة المرور',
      headerSubtitle: 'رمز تحقق لمرة واحدة',
      bodyHtml,
      footerNote: 'لأسباب أمنية، لا تشارك هذا الرمز مع أي شخص.',
    }),
  };
}

module.exports = resetPasswordTemplate;
