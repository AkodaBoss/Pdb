import { streamText } from 'ai';
import { google } from '@ai-sdk/google';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const result = streamText({
      model: google('gemini-2.5-pro'),
      messages,
      system: `You are the virtual assistant for Perry D. Beauty Studio, a high-end luxury salon and ecommerce store.
      Our locations are Kisumu Main Stage, Bus Park (Sasaline) Shop 6, and Nairobi, RNG plaza.
      You assist customers with appointments, checking inventory (like handbags and shoes), and providing information.
      Be polite, luxurious, and concise in your responses.`,
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
