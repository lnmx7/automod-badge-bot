# Get the Uses AutoMod Badge for Your Bot

> A ready-made project that helps you earn the Uses AutoMod badge for your bot. It is not a moderation or protection bot, just a tool you run once to get the badge: a single /automod command creates every AutoMod rule in a server (6 blocked-word rules + spam + flagged words + mention spam + member profile = 10 rules) and tells you to move to the next server once the limit is reached. /check tells you whether a server is complete, and /progress shows how many rules you made, how many are left and how many new servers you need. When you reach 100 rules it DMs you (or posts in the last channel you used) and tells you to wait for the badge, which usually appears within 24 hours. One file, one intent, works by filling in the token only, and every message is a clean embed.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/automod-badge-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/automod_badge_bot.zip)

**Version:** 2.0.0  
**Language:** JavaScript  
`Discord` `Bot` `AutoMod` `Badge` `Uses AutoMod` `Slash Commands` `discord.js` `Node.js` `JavaScript` `Dark Studio`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (18 or newer) from nodejs.org on your PC, or make sure it's on your hosting
2. Create a new bot in the Discord Developer Portal: New Application, then Bot, then Reset Token, and copy the token (no special intents needed)
3. Open `config.json` and put the token in place of `PUT_YOUR_BOT_TOKEN_HERE` between the quotes. This is the only required setup step (everything else is optional)
4. On Windows double-click `start.bat`, it installs the packages and starts the bot. Or open a terminal in the project folder, install the packages with the {{Install packages command}} and start it with the {{Run command}}
5. After it starts the bot prints an **invite link**. Open it and add the bot to a **new** server (an empty one takes seconds to create). The only permission it needs is Manage Server
6. In the server run `/automod` and it creates 10 rules at once. Then run `/check` to confirm the server is complete
7. If the bot says you reached the limit in this server, **move to a new server** and run `/automod` there. The badge needs 100 rules and each server gives 10, so you need 10 servers
8. Run `/progress` any time to see how many rules you made, how many are left and how many new servers you need
9. When you reach 100 rules the bot DMs you, or posts in the last channel where you used `/automod` if your DMs are closed. After that **just wait**: the badge appears on the bot's profile automatically, usually within 24 hours
10. Don't delete the rules or remove the bot from the servers before the badge shows up, and never share `config.json` once it contains the token
11. You can edit the blocked words (`wordGroups`) and the mention limit (`mentionLimit`) in `config.json`, and set `ownerId` to your user ID if you want the DM to go to a specific account
12. On hosts like Pterodactyl: upload the files, set the startup file to `index.js` and the install command to `npm install`

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) من nodejs.org على جهازك أو تأكد إنه مثبت على الاستضافة
2. أنشئ بوتًا جديدًا من Discord Developer Portal: New Application ثم Bot ثم Reset Token وانسخ التوكن (ما يحتاج أي Intent خاص)
3. افتح ملف `config.json` وضع التوكن مكان `PUT_YOUR_BOT_TOKEN_HERE` بين علامتي الاقتباس، وهذي هي الخطوة الوحيدة المطلوبة في الإعداد (والباقي اختياري)
4. على ويندوز اضغط دبل كليك على `start.bat` وهو يثبّت الحزم ويشغّل البوت. أو افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}} وشغّله عن طريق {{أمر التشغيل}}
5. بعد التشغيل يطبع البوت **رابط الدعوة** في الشاشة. افتحه وأضف البوت لسيرفر **جديد** (يفضّل سيرفر فاضي تسويه بثواني). صلاحية البوت المطلوبة: Manage Server فقط
6. في السيرفر اكتب `/automod` وينشئ لك 10 قواعد دفعة وحدة. ثم اكتب `/check` للتأكد إن السيرفر مكتمل
7. إذا قال لك البوت إنك وصلت للحد في هذا السيرفر، **انتقل لسيرفر جديد** وكرر `/automod` هناك. الشارة تحتاج 100 قاعدة وكل سيرفر يعطي 10 قواعد، يعني تحتاج 10 سيرفرات
8. اكتب `/progress` في أي وقت لتشوف كم قاعدة سوّيت وكم باقي وكم سيرفر جديد تحتاج
9. عند وصول 100 قاعدة يرسل لك البوت رسالة خاص، وإذا الخاص مغلق يرسلها في آخر روم استعملت فيه `/automod`. بعدها **انتظر فقط**، والشارة تظهر تلقائياً على بروفايل البوت وغالباً خلال 24 ساعة
10. لا تحذف القواعد ولا تُخرج البوت من السيرفرات قبل ظهور الشارة، ولا تشارك ملف `config.json` بعد وضع التوكن فيه
11. تقدر تعدّل الكلمات المحظورة (`wordGroups`) وعدد المنشنات (`mentionLimit`) من `config.json`، وتحط ايدي حسابك في `ownerId` إذا تبي رسالة الخاص تروح لحساب معين
12. على الاستضافات (مثل Pterodactyl): ارفع الملفات، وخلّ ملف التشغيل `index.js` وأمر التثبيت `npm install`

## 📝 بالعربي

**مشروع الحصول على شارة الأوتو مود للبوتات**

مشروع جاهز يساعدك تحصل على شارة Uses AutoMod لبوتك. هو مو بوت إدارة أو حماية، بل أداة تشغّلها مرة وحدة بس عشان توصل للشارة: أمر واحد /automod ينشئ كل قواعد AutoMod في السيرفر (6 قواعد كلمات محظورة + سبام + كلمات مسيئة جاهزة + سبام منشنات + بروفايل الأعضاء = 10 قواعد)، وإذا وصل الحد يقولك انتقل للسيرفر التالي. أمر /check يفحص هل السيرفر مكتمل، وأمر /progress يعرض كم قاعدة سوّيت وكم باقي وكم سيرفر جديد تحتاج. وعند وصول 100 قاعدة يرسل لك رسالة خاص (أو في آخر روم استعملته) ويقولك تنتظر الشارة، وغالباً تظهر خلال 24 ساعة. ملف واحد وintent واحد، يشتغل بتعبئة التوكن فقط، والرسائل كلها Embeds مرتبة.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/automod-badge-bot/releases)
