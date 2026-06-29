const { Resend } = require('resend');

class EmailChannel {
  constructor({ apiKey, from, isProd = false }) {
    this.from = from;
    this.isProd = isProd;
    this.client = apiKey ? new Resend(apiKey) : null;
  }

  async send({ to, subject, text, html }) {
    if (!this.client) {
      if (this.isProd) {
        throw new Error('Resend API key is not configured');
      }
      console.warn('[EmailChannel] Resend not configured — skipping email in dev mode');
      return;
    }

    try {
      const { data, error } = await this.client.emails.send({
        from: this.from,
        to,
        subject,
        text,
        html,
      });

      if (error) {
        throw new Error(`Resend API error: ${error.message}`);
      }

      console.log(`[EmailChannel] Email sent to ${to} (id: ${data?.id})`);
      return data;
    } catch (err) {
      console.error(`[EmailChannel] Failed to send email to ${to}:`, err.message);
      throw err;
    }
  }
}

module.exports = EmailChannel;
