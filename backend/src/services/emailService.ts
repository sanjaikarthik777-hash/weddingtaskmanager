export class EmailService {
  static async sendEmail(to: string, subject: string, text: string) {
    console.log(`✉️ Mock Email Sent to ${to}: [${subject}] ${text}`);
    return true;
  }
}
