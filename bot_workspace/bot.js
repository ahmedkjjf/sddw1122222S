import { Client, GatewayIntentBits } from 'discord.js';
import { GoogleGenAI } from '@google/genai';

// تهيئة بوت ديسكورد مع الصلاحيات المطلوبة
// تنبيه: يجب تفعيل 'Message Content Intent' في صفحة المطورين بديسكورد لقراءة محتوى الرسائل!
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// تهيئة الذكاء الاصطناعي من جوجل (تلقائي باستعمال المفتاح المتاح في الخادم)
const aiKey = process.env.GEMINI_API_KEY;
let ai = null;
if (aiKey) {
  ai = new GoogleGenAI({ apiKey: aiKey });
  console.log("🤖 تم تفعيل ميزة الذكاء الاصطناعي Gemini للبوت!");
} else {
  console.log("⚠️ تنبيه: لم يتم العثور على مفتاح GEMINI_API_KEY في الخادم.");
}

client.on('ready', () => {
  console.log(`🟢 تم تشغيل البوت بنجاح! مسجل كـ: ${client.user?.tag}`);
  console.log("✨ البوت جاهز لاستقبال الأوامر في السيرفرات.");
});

client.on('messageCreate', async (message) => {
  // تجاهل رسائل البوتات لتفادي التكرار اللا نهائي
  if (message.author.bot) return;

  const content = message.content.trim();

  // أمر فحص الاتصال
  if (content === '!ping') {
    return message.reply('pong! 🏓');
  }

  // أمر المساعدة
  if (content === '!help') {
    const helpMessage = `
**🤖 أهلاً بك في البوت المستضاف!**
الأوامر المتاحة:
• \`!ping\` - للتحقق من سرعة الاتصال.
• \`!ai [سؤالك]\` - للتحدث مع ذكاء Gemini الاصطناعي.
• \`!help\` - لعرض هذه القائمة.
`;
    return message.reply(helpMessage);
  }

  // أمر الذكاء الاصطناعي
  if (content.startsWith('!ai ')) {
    const prompt = content.slice(4).trim();
    if (!prompt) {
      return message.reply('الرجاء كتابة سؤال بعد الأمر. مثال: `!ai ما هي عاصمة السعودية؟`');
    }

    if (!ai) {
      return message.reply('عذراً، ميزة الذكاء الاصطناعي غير مفعلة حالياً في الخادم لعدم توفر مفتاح API.');
    }

    try {
      // محاكاة جاري الكتابة لتجربة مستخدم أفضل
      await message.channel.sendTyping();

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const replyText = response.text || "لم أستطع معالجة السؤال.";
      
      if (replyText.length > 2000) {
        return message.reply(replyText.slice(0, 1990) + '...');
      }

      return message.reply(replyText);
    } catch (err) {
      console.error("خطأ الذكاء الاصطناعي:", err);
      return message.reply(`حدث خطأ أثناء الاتصال بالذكاء الاصطناعي: ${err.message}`);
    }
  }
});

// تسجيل الدخول بالرمز الممرر من لوحة التحكم تلقائياً
client.login(process.env.DISCORD_TOKEN);
