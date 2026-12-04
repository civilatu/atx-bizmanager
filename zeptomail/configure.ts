import axios from "axios";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send email via ZeptoMail API
 * ZeptoMail API endpoint: POST https://api.zeptomail.in/v1.1/email
 */
export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  try {
    const response = await axios.post(
      "https://api.zeptomail.in/v1.1/email",
      {
        // ZeptoMail requires these fields
        from: "no-reply@atx-bizmanager.com", // Verify this domain in ZeptoMail
        to: [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text || stripHtml(options.html),
      },
      {
        headers: {
          "Authorization": `ZPLUS ${process.env.ZEPTOMAIL_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.status === 200 || response.status === 202) {
      console.log(`Email sent successfully to ${options.to}`);
      return true;
    } else {
      console.error(`ZeptoMail API error: ${response.status}`, response.data);
      return false;
    }
  } catch (error) {
    console.error("ZeptoMail send error:", error);
    if (axios.isAxiosError(error)) {
      console.error("Response data:", error.response?.data);
      console.error("Response status:", error.response?.status);
    }
    return false;
  }
}

/**
 * Strip HTML tags from a string
 */
function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "");
}

export { sendEmail };