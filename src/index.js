require('dotenv').config();
const { Telegraf } = require('telegraf');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// 1. Configuración de Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// 2. Configuración de Telegram
const bot = new Telegraf(process.env.TELEGRAM_TOKEN);

bot.start((ctx) => ctx.reply('¡Cerebro activado! Soy tu asistente con IA. ¿En qué te ayudo hoy?'));

// 3. Lógica principal con IA
bot.on('text', async (ctx) => {
  const mensajeUsuario = ctx.message.text;
  await ctx.sendChatAction('typing');

  // 1. Obtener la fecha y hora actual en el formato que prefieras
  const ahora = new Date();
  const fechaLegible = ahora.toLocaleString('es-VE', { 
    timeZone: 'America/Caracas',
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // 2. Definir el System Prompt dinámico
  const systemPrompt = `
    Eres Nexo, un agente de IA experto en productividad. 
    Contexto actual: Hoy es ${fechaLegible}.
    Tu objetivo es ayudar al usuario a gestionar su correo y calendario.
    Si el usuario menciona fechas relativas como "hoy", "mañana" o "ayer", 
    utiliza la fecha actual (${fechaLegible}) para calcular el día exacto.
  `;

  try {
    // 3. Enviamos el prompt de sistema + el mensaje del usuario
    // Usamos startChat para mantener una estructura más limpia
    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "Entendido. Soy Nexo y estoy listo con el contexto temporal actualizado." }] },
      ],
    });

    const result = await chat.sendMessage(mensajeUsuario);
    const respuestaIA = result.response.text();

    await ctx.reply(respuestaIA);
  } catch (error) {
    console.error("Error en Fase 1.3:", error);
    ctx.reply("Hubo un error al procesar el contexto temporal.");
  }
});

bot.launch().then(() => console.log('✅ Agente con IA en línea...'));

// Manejo de cierre limpio
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));