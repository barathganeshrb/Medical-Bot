import axios from "axios";

function normalizePhone(phone: string): string {
  // Strip spaces, dashes, plus signs
  let cleaned = phone.replace(/[\s\-\+\(\)]/g, "");
  // Auto-prefix India country code if missing
  if (!cleaned.startsWith("91")) {
    cleaned = "91" + cleaned;
  }
  return cleaned;
}

export async function sendSMS(phone: string, name: string, date: string) {
  const normalizedPhone = normalizePhone(phone);
  try {
    const response = await axios.post(
      "https://control.msg91.com/api/v5/flow/",
      {
        template_id: process.env.MSG91_TEMPLATE_ID,
        sender: process.env.MSG91_SENDER_ID,
        short_url: "0",
        recipients: [
          {
            mobiles: normalizedPhone,
            name: name,
            date: date,
          },
        ],
      },
      {
        headers: {
          authkey: process.env.MSG91_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );
    console.log("SMS sent successfully to:", normalizedPhone, "Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("SMS sending failed:", error);
    return null;
  }
}
