const {
  escapeHtml,
  buildSunGateEmail,
  bodyParagraph,
  contentPanel,
} = require('./emailLayout');

function engineerUpgradeUserTemplate({ fullName }) {
  const greeting = fullName ? `Hello ${escapeHtml(fullName)},` : 'Hello,';
  const bodyHtml = [
    bodyParagraph(greeting),
    bodyParagraph(
      'Your organization has requested to upgrade your account to <strong style="color:#111827;">Engineer</strong>.'
    ),
    contentPanel(`
      <p style="margin:0 0 10px;font-size:14px;font-weight:600;color:#0f766e;">Next steps</p>
      <ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.8;color:#4b5563;">
        <li>Sign in to the SunGate application.</li>
        <li>Complete your engineer profile.</li>
        <li>Upload your <strong>years of experience</strong> and <strong>certificate</strong>.</li>
      </ol>
    `),
    bodyParagraph(
      'Your request is pending admin approval. You will be notified once it is reviewed.'
    ),
  ].join('');

  return {
    subject: 'Engineer role upgrade requested — SunGate',
    text: `${greeting}\n\nYour account has been requested to be changed to Engineer. Please log in and upload your years of experience and certificate.\n\nPending admin approval.`,
    html: buildSunGateEmail({
      dir: 'ltr',
      headerTitle: 'Engineer upgrade requested',
      headerSubtitle: 'Action required on your account',
      bodyHtml,
      footerNote: 'If you did not expect this request, contact your company administrator.',
    }),
  };
}

module.exports = engineerUpgradeUserTemplate;
