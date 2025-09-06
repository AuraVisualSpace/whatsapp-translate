import { MessagingResponse } from "twilio";
import OpenAI from "openai";
import getRawBody from "raw-body";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const config = {
  api: {
    bodyParser: false, // Required for Twilio webhook
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }

  const body = await getRawBody(req);
  const params = new URLSearchParams(body.toString());
  const incomingMsg = params.get("Body") || "";

  // Translate to English using OpenAI
  const translation = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Translate everything into English." },
      { role: "user", content: incomingMsg }
    ]
  });

  const englishText = translation.choices[0].message.content;

  const twiml = new MessagingResponse();
  twiml.message(`Translated: ${englishText}`);

  res.setHeader("Content-Type", "text/xml");
  res.send(twiml.toString());
}
