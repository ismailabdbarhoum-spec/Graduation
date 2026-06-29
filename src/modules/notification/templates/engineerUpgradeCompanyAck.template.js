const {
  escapeHtml,
  buildSunGateEmail,
  bodyParagraph,
  contentPanel,
} = require('./emailLayout');

function engineerUpgradeCompanyAckTemplate({ companyName }) {
  const safeName = escapeHtml(companyName || 'Company');
  const bodyHtml = [
    bodyParagraph(`Dear <strong style="color:#111827;">${safeName}</strong>,`),
    bodyParagraph('We have received your request to upgrade a user to the Engineer role.'),
    contentPanel(`
      <p style="margin:0;font-size:14px;line-height:1.75;color:#4b5563;">
        The request has been forwarded to our administration team for review.
        You will be notified once a decision is made.
      </p>
    `),
    bodyParagraph('Thank you for using SunGate.'),
  ].join('');

  return {
    subject: 'Engineer upgrade request received — SunGate',
    text: `${companyName || 'Company'}\n\nYour request to upgrade a user to Engineer has been received and is pending admin review.`,
    html: buildSunGateEmail({
      dir: 'ltr',
      headerTitle: 'Request received',
      headerSubtitle: 'Engineer role upgrade',
      bodyHtml,
      footerNote: 'This is an automated confirmation. No reply is required.',
    }),
  };
}

module.exports = engineerUpgradeCompanyAckTemplate;
