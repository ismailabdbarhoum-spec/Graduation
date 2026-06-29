const verificationTemplate = require('./templates/verification.template');
const resetPasswordTemplate = require('./templates/resetPassword.template');
const companyRegistrationOtpTemplate = require('./templates/companyRegistrationOtp.template');
const companyPaymentInstructionsTemplate = require('./templates/companyPaymentInstructions.template');
const engineerUpgradeUserTemplate = require('./templates/engineerUpgradeUser.template');
const engineerUpgradeCompanyAckTemplate = require('./templates/engineerUpgradeCompanyAck.template');

class NotificationService {
  constructor({ channels = {} }) {
    this.channels = channels;
  }

  getChannel(channelName) {
    const channel = this.channels[channelName];
    if (!channel || typeof channel.send !== 'function') {
      throw new Error(`Notification channel "${channelName}" is not configured`);
    }
    return channel;
  }

  async sendVerification({ channel = 'email', to, firstName, token }) {
    const content = verificationTemplate({ firstName, token });
    const sender = this.getChannel(channel);
    await sender.send({
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
  }

  async sendPasswordReset({ channel = 'email', to, firstName, token }) {
    const content = resetPasswordTemplate({ firstName, token });
    const sender = this.getChannel(channel);
    await sender.send({
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
  }

  async sendCompanyRegistrationOtp({ channel = 'email', to, companyEmail, token }) {
    const content = companyRegistrationOtpTemplate({ companyEmail, token });
    const sender = this.getChannel(channel);
    await sender.send({
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
  }

  async sendCompanyPaymentInstructions({ channel = 'email', to, companyName, instructionsHtml }) {
    const content = companyPaymentInstructionsTemplate({ companyName, instructionsHtml });
    const sender = this.getChannel(channel);
    await sender.send({
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
  }

  async sendEngineerUpgradeUserNotice({ channel = 'email', to, fullName }) {
    const content = engineerUpgradeUserTemplate({ fullName });
    const sender = this.getChannel(channel);
    await sender.send({
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
  }

  async sendEngineerUpgradeCompanyAck({ channel = 'email', to, companyName }) {
    const content = engineerUpgradeCompanyAckTemplate({ companyName });
    const sender = this.getChannel(channel);
    await sender.send({
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
  }
}

module.exports = NotificationService;
