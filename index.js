'use strict';
// AutoMod Badge Bot — يبني قواعد AutoMod في كل سيرفر ويتتبّع الوصول لـ 100 قاعدة (شارة Uses AutoMod).
// ملف واحد، intent واحد (Guilds)، بدون قاعدة بيانات: التقدم يُحفظ في data.json.
const fs = require('fs');
const path = require('path');
const {
  Client, GatewayIntentBits, PermissionFlagsBits, MessageFlags, EmbedBuilder,
  SlashCommandBuilder, InteractionContextType, OAuth2Scopes, ActivityType,
} = require('discord.js');

// ───────────── الإعدادات ─────────────
let cfg;
try { cfg = require('./config.json'); } catch (e) { console.error('✖ config.json غير موجود أو فيه خطأ:', e.message); process.exit(1); }
const TOKEN = String(cfg.token || '').trim();
if (TOKEN.length < 50 || /\s/.test(TOKEN)) {
  console.error('✖ ضع توكن البوت في config.json (الحقل "token") ثم شغّل من جديد.');
  process.exit(1);
}
const TARGET = Math.max(1, Number(cfg.targetRules) || 100);
const MENTION_LIMIT = Math.min(50, Math.max(1, Number(cfg.mentionLimit) || 5));
const DEFAULT_WORDS = [
  ['idiot', 'stupid', 'moron', 'dumbass', 'imbecile'],
  ['loser', 'trash', 'garbage', 'pathetic', 'worthless'],
  ['shut up', 'shutup', 'stfu', 'get lost', 'go away'],
  ['scam', 'free nitro', 'free robux', 'giveaway link', 'click here'],
  ['حمار', 'غبي', 'تافه', 'حقير', 'واطي'],
  ['كلب', 'خنزير', 'قذر', 'وسخ', 'منحط'],
];
const WORD_GROUPS = (Array.isArray(cfg.wordGroups) ? cfg.wordGroups : DEFAULT_WORDS)
  .map((g) => (Array.isArray(g) ? g.map((w) => String(w).trim().slice(0, 60)).filter(Boolean) : []))
  .filter((g) => g.length).slice(0, 6);
if (!WORD_GROUPS.length) WORD_GROUPS.push(...DEFAULT_WORDS);

// ───────────── القواعد (حدود ديسكورد: 6 كلمات + سبام + مسيئة + منشنات + بروفايل = 10) ─────────────
const TAG = 'AutoMod Badge';
const LIMITS = { 1: 6, 3: 1, 4: 1, 5: 1, 6: 1 }; // حد كل نوع قاعدة في السيرفر
const BLOCK = { type: 1, metadata: { customMessage: 'Blocked by AutoMod.' } };
const RULES = [
  ...WORD_GROUPS.map((words, n) => ({
    key: `Keywords ${n + 1}`, label: `كلمات محظورة #${n + 1}`, eventType: 1, triggerType: 1,
    meta: { keywordFilter: words }, actions: [BLOCK],
  })),
  { key: 'Spam', label: 'رسائل السبام', eventType: 1, triggerType: 3, meta: {}, actions: [BLOCK] },
  { key: 'Flagged Words', label: 'كلمات مسيئة جاهزة (شتائم / جنسي / عنصري)', eventType: 1, triggerType: 4, meta: { presets: [1, 2, 3] }, actions: [BLOCK] },
  { key: 'Mention Spam', label: 'سبام المنشنات', eventType: 1, triggerType: 5, meta: { mentionTotalLimit: MENTION_LIMIT }, actions: [BLOCK] },
  { key: 'Member Profile', label: 'أسماء وبروفايل الأعضاء', eventType: 2, triggerType: 6, meta: { keywordFilter: WORD_GROUPS[0] }, actions: [{ type: 4 }] },
].map((r) => ({ ...r, name: `${TAG} • ${r.key}` }));
const NAMES = new Set(RULES.map((r) => r.name));
const PER_GUILD = RULES.length;

// ───────────── حفظ التقدم ─────────────
const DATA_FILE = path.join(__dirname, 'data.json');
let data = { guilds: {}, notified: false, lastChannelId: null, lastUserId: null };
try { data = { ...data, ...JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) }; } catch { /* أول تشغيل */ }
function save() {
  try { fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(data, null, 2)); fs.renameSync(DATA_FILE + '.tmp', DATA_FILE); }
  catch (e) { console.error('تعذّر حفظ data.json:', e.message); }
}
const total = () => Object.values(data.guilds).reduce((s, g) => s + (g.rules || 0), 0);

// ───────────── الإمبدات ─────────────
const C = { ok: 0x23a55a, info: 0x5865f2, warn: 0xfee75c, err: 0xed4245, gold: 0xff8a1f };
const FOOT = { text: 'AutoMod Badge Bot' };
const bar = (n, max, len = 20) => { const f = Math.round(Math.min(1, n / max) * len); return '▰'.repeat(f) + '▱'.repeat(len - f); };
const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));

function progressFields() {
  const t = total(), rem = Math.max(0, TARGET - t);
  const present = Object.entries(data.guilds).filter(([id]) => client.guilds.cache.has(id));
  const full = Object.values(data.guilds).filter((g) => g.rules >= g.max).length;
  const capacity = present.reduce((s, [, g]) => s + Math.max(0, g.max - g.rules), 0);
  const newNeeded = Math.ceil(Math.max(0, rem - capacity) / PER_GUILD);
  const list = Object.entries(data.guilds).slice(-12).map(([id, g]) => {
    const left = !client.guilds.cache.has(id);
    const icon = g.rules >= g.max ? '✅' : g.rules > 0 ? '🟡' : '⚪';
    return `${icon} ${clip(g.name, 24)} — **${g.rules}/${g.max}**${left ? ' 🚪' : ''}`;
  }).join('\n') || 'ما في سيرفرات بعد.';
  return [
    { name: '📊 التقدم', value: `${bar(t, TARGET)}\n**${t} / ${TARGET}** — ${Math.min(100, Math.floor((t / TARGET) * 100))}%` },
    { name: '✅ تم إنشاؤه', value: `**${t}** قاعدة`, inline: true },
    { name: '⏳ المتبقي', value: `**${rem}** قاعدة`, inline: true },
    { name: '🏠 سيرفرات مكتملة', value: `**${full}**`, inline: true },
    { name: '🔁 سيرفرات فيها البوت وما اكتملت', value: rem ? `${present.filter(([, g]) => g.rules < g.max).length} (تتسع ${capacity} قاعدة)` : '—', inline: true },
    { name: '🆕 سيرفرات جديدة مطلوبة', value: rem ? `**${newNeeded}** (${PER_GUILD} قواعد لكل سيرفر)` : 'لا شي 🎉', inline: true },
    { name: '🗂️ السيرفرات', value: list },
  ];
}
const embed = (color, title, desc) => new EmbedBuilder().setColor(color).setTitle(title).setDescription(desc || null).setFooter(FOOT).setTimestamp();

// ───────────── العميل ─────────────
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const commands = [
  new SlashCommandBuilder().setName('automod').setDescription('أنشئ كل قواعد AutoMod في هذا السيرفر (مرة واحدة لكل سيرفر)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setContexts(InteractionContextType.Guild),
  new SlashCommandBuilder().setName('check').setDescription('افحص هل هذا السيرفر مكتمل أم ناقصه قواعد')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setContexts(InteractionContextType.Guild),
  new SlashCommandBuilder().setName('progress').setDescription('كم قاعدة سوّيت وكم باقي وكم سيرفر تحتاج')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).setContexts(InteractionContextType.Guild),
  new SlashCommandBuilder().setName('help').setDescription('شرح البوت وخطوات الاستعمال'),
].map((c) => c.toJSON());

function updatePresence() {
  client.user?.setPresence({ activities: [{ name: `AutoMod ${total()}/${TARGET}`, type: ActivityType.Watching }], status: 'online' });
}

// يقرأ قواعد السيرفر ويحدّث العدّاد المحفوظ
async function analyze(guild) {
  const all = await guild.autoModerationRules.fetch();
  const used = {}; const owned = new Set();
  for (const r of all.values()) {
    used[r.triggerType] = (used[r.triggerType] || 0) + 1;
    if (r.creatorId === client.user.id && NAMES.has(r.name)) owned.add(r.name);
  }
  const plan = { ...used };
  const status = RULES.map((r) => {
    if (owned.has(r.name)) return 'done';
    if ((plan[r.triggerType] || 0) >= LIMITS[r.triggerType]) return 'blocked';
    plan[r.triggerType] = (plan[r.triggerType] || 0) + 1;
    return 'missing';
  });
  record(guild, owned.size, PER_GUILD - status.filter((s) => s === 'blocked').length);
  return { owned, status, used };
}
function record(guild, rules, max) {
  data.guilds[guild.id] = { name: guild.name, rules, max: Math.max(max, rules) };
  save();
}

const why = (e) => (e.code === 50013 || e.code === 50001 ? 'ما عندي صلاحية Manage Server'
  : e.code === 30032 || /maximum/i.test(e.message) ? 'وصل حد هذا النوع في السيرفر' : clip(e.message, 70));

async function getOwner() {
  if (cfg.ownerId) return client.users.fetch(String(cfg.ownerId));
  const o = (await client.application.fetch()).owner;
  if (o && typeof o.send === 'function') return o;
  if (o && o.ownerId) return client.users.fetch(o.ownerId);
  return null;
}

// عند الوصول للهدف: خاص للمالك، وإذا فشل نرسل في آخر روم استعملت فيه /automod
async function notifyDone() {
  if (data.notified || total() < TARGET) return;
  const servers = Object.values(data.guilds).filter((g) => g.rules > 0).length;
  const e = embed(C.gold, '🏆 وصلت للحد المطلوب!', [
    `تم إنشاء **${total()} قاعدة AutoMod** في **${servers} سيرفر**.`,
    '',
    '⏳ **الآن لازم تنتظر بس.** شارة **Uses AutoMod** تظهر تلقائياً على بروفايل البوت، وغالباً خلال **24 ساعة**.',
    '',
    '• لا تحذف أي قاعدة ولا تكرر الإنشاء.',
    '• الأفضل تبقي البوت في السيرفرات لحد ما تظهر الشارة.',
    '• بعد ظهورها تقدر تحذف القواعد وتطفي البوت.',
  ].join('\n'));
  let ok = false;
  try { const u = await getOwner(); if (u) { await u.send({ embeds: [e] }); ok = true; } } catch (err) { console.log('تعذّر إرسال الخاص:', err.message); }
  if (!ok && data.lastChannelId) {
    try {
      const ch = await client.channels.fetch(data.lastChannelId);
      await ch.send({ content: data.lastUserId ? `<@${data.lastUserId}>` : undefined, embeds: [e] });
      ok = true;
    } catch (err) { console.log('تعذّر الإرسال في الروم:', err.message); }
  }
  if (ok) { data.notified = true; save(); }
}

// ───────────── الأوامر ─────────────
async function cmdAutomod(i) {
  const guild = i.guild;
  data.lastChannelId = i.channelId; data.lastUserId = i.user.id; save();

  if (total() >= TARGET) {
    await notifyDone();
    return i.editReply({ embeds: [embed(C.gold, '🏆 وصلت للهدف مسبقاً', 'تم إنشاء العدد المطلوب من القواعد. لا تحتاج شي إضافي، انتظر ظهور الشارة (غالباً خلال 24 ساعة).').addFields(progressFields().slice(0, 1))] });
  }
  const me = await guild.members.fetchMe();
  if (!me.permissions.has(PermissionFlagsBits.ManageGuild)) {
    return i.editReply({ embeds: [embed(C.err, '❌ ينقصني صلاحية', 'أعطِ البوت صلاحية **Manage Server** ثم جرّب `/automod` من جديد.')] });
  }

  const { owned, status } = await analyze(guild);
  if (!status.includes('missing')) {
    const g = data.guilds[guild.id];
    return i.editReply({ embeds: [embed(C.warn, '🚫 وصلت للحد في هذا السيرفر',
      `هذا السيرفر فيه **${g.rules}/${g.max}** قاعدة وما في شي ينضاف.\n➡️ **انتقل للسيرفر التالي** وشغّل \`/automod\` هناك.`).addFields(progressFields())] });
  }

  const lines = []; let created = 0; let limitHit = 0;
  const room = TARGET - total();
  for (let n = 0; n < RULES.length; n++) {
    const r = RULES[n];
    if (status[n] === 'done') { lines.push(`⏭️ ${r.label} — موجودة`); continue; }
    if (status[n] === 'blocked') { lines.push(`🚫 ${r.label} — النوع ممتلئ بقواعد ثانية`); continue; }
    if (created >= room) { lines.push(`⏸️ ${r.label} — توقفت عند الهدف`); continue; }
    try {
      await guild.autoModerationRules.create({
        name: r.name, enabled: true, eventType: r.eventType, triggerType: r.triggerType,
        triggerMetadata: r.meta, actions: r.actions, reason: 'AutoMod badge setup',
      });
      created++; owned.add(r.name); lines.push(`✅ ${r.label}`);
    } catch (err) {
      if (err.code === 30032 || /maximum/i.test(err.message)) limitHit++;
      lines.push(`❌ ${r.label} — ${why(err)}`);
    }
  }
  const blocked = status.filter((s) => s === 'blocked').length + limitHit;
  record(guild, owned.size, PER_GUILD - blocked);
  updatePresence();

  const g = data.guilds[guild.id];
  const done = g.rules >= g.max;
  const reached = total() >= TARGET;
  const e = embed(reached ? C.gold : done ? C.ok : C.warn,
    reached ? '🏆 وصلت للهدف!' : done ? '✅ اكتمل هذا السيرفر' : '⚠️ اكتمل جزء من القواعد',
    `**${g.rules}/${g.max}** في هذا السيرفر` + (reached ? '\nانتظر ظهور الشارة، غالباً خلال 24 ساعة.'
      : done ? '\n➡️ **انتقل للسيرفر التالي** وشغّل `/automod`.' : '\nشغّل `/automod` مرة ثانية لإعادة محاولة الفاشل.'))
    .addFields({ name: 'التفاصيل', value: lines.join('\n') }, ...progressFields());
  await i.editReply({ embeds: [e] });
  await notifyDone();
}

async function cmdCheck(i) {
  const { owned, status } = await analyze(i.guild);
  const g = data.guilds[i.guild.id];
  const icon = { done: '✅ موجودة', missing: '❌ ناقصة', blocked: '🚫 غير ممكنة (النوع ممتلئ بقواعد ثانية)' };
  const full = g.rules >= g.max;
  const e = embed(full ? C.ok : C.warn, full ? '✅ هذا السيرفر مكتمل' : `⚠️ ناقص (${owned.size}/${g.max})`,
    full ? 'استعملته بالكامل. **انتقل للسيرفر التالي.**' : 'شغّل `/automod` لإنشاء الناقص.')
    .addFields({ name: 'القواعد', value: RULES.map((r, n) => `${icon[status[n]]} — ${r.label}`).join('\n') }, ...progressFields().slice(0, 3));
  return i.editReply({ embeds: [e] });
}

async function cmdProgress(i) {
  for (const guild of client.guilds.cache.values()) { try { await analyze(guild); } catch { /* بدون صلاحية */ } }
  updatePresence();
  const t = total();
  const e = embed(t >= TARGET ? C.gold : C.info, t >= TARGET ? '🏆 وصلت للهدف' : '📈 تقدّمك نحو الشارة',
    t >= TARGET ? 'انتظر ظهور الشارة، غالباً خلال 24 ساعة.' : 'كل سيرفر جديد يعطيك حتى 10 قواعد.').addFields(progressFields());
  await i.editReply({ embeds: [e] });
  await notifyDone();
}

async function cmdHelp(i) {
  const e = embed(C.info, '🤖 AutoMod Badge Bot', [
    'الهدف الوحيد: الحصول على شارة **Uses AutoMod** للبوت.',
    `الشارة تحتاج **${TARGET} قاعدة AutoMod**، وكل سيرفر يعطي حتى **${PER_GUILD} قواعد** → تحتاج **${Math.ceil(TARGET / PER_GUILD)} سيرفرات** (يفضّل جديدة).`,
  ].join('\n')).addFields(
    { name: '`/automod`', value: `ينشئ قواعد السيرفر كلها (${WORD_GROUPS.length} كلمات + سبام + مسيئة + منشنات + بروفايل).\n**مرة واحدة لكل سيرفر.** إذا وصل الحد يقولك انتقل للتالي.` },
    { name: '`/check`', value: 'يفحص هل هذا السيرفر مكتمل أو ناقصه قواعد.' },
    { name: '`/progress`', value: 'كم قاعدة سوّيت، كم باقي، وكم سيرفر جديد تحتاج.' },
    { name: '📝 الخطوات', value: [
      '1️⃣ أضف البوت لسيرفر جديد بصلاحية **Manage Server**.',
      '2️⃣ شغّل `/automod` ثم `/check` للتأكد.',
      '3️⃣ كرر في سيرفر جديد حتى يقول لك البوت إنك وصلت للهدف.',
      '4️⃣ عند الوصول يرسل لك البوت رسالة خاص (أو في آخر روم استعملته).',
      '5️⃣ انتظر، الشارة تظهر تلقائياً غالباً خلال **24 ساعة**.',
    ].join('\n') },
    { name: '⚠️ مهم', value: 'لا تحذف القواعد ولا تكرر الأوامر بعد الوصول للهدف.' },
  );
  return i.reply({ embeds: [e], flags: MessageFlags.Ephemeral });
}

client.on('interactionCreate', async (i) => {
  if (!i.isChatInputCommand()) return;
  try {
    if (i.commandName === 'help') return await cmdHelp(i);
    if (!i.guild) return;
    if (!i.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
      return await i.reply({ embeds: [embed(C.err, '❌ تحتاج صلاحية', 'هذا الأمر يحتاج صلاحية **Manage Server**.')], flags: MessageFlags.Ephemeral });
    }
    await i.deferReply(i.commandName === 'progress' ? { flags: MessageFlags.Ephemeral } : {});
    if (i.commandName === 'automod') return await cmdAutomod(i);
    if (i.commandName === 'check') return await cmdCheck(i);
    if (i.commandName === 'progress') return await cmdProgress(i);
  } catch (err) {
    console.error(err);
    const msg = { embeds: [embed(C.err, '❌ صار خطأ', clip(err.message, 300))] };
    if (i.deferred || i.replied) await i.editReply(msg).catch(() => {});
    else await i.reply({ ...msg, flags: MessageFlags.Ephemeral }).catch(() => {});
  }
});

// عند دخول سيرفر جديد: تنبيه خفيف للمالك بالخطوة التالية
client.on('guildCreate', async (guild) => {
  try {
    const u = await getOwner();
    if (u) await u.send({ embeds: [embed(C.info, '➕ انضممت لسيرفر جديد', `**${clip(guild.name, 60)}**\nاكتب \`/automod\` هناك لإنشاء القواعد.\nالتقدم الحالي: **${total()}/${TARGET}**`)] });
  } catch { /* الخاص مغلق */ }
});

client.once('clientReady', async () => {
  await client.application.commands.set(commands);
  for (const guild of client.guilds.cache.values()) { try { await analyze(guild); } catch { /* بدون صلاحية */ } }
  updatePresence();
  const invite = client.generateInvite({ scopes: [OAuth2Scopes.Bot, OAuth2Scopes.ApplicationsCommands], permissions: [PermissionFlagsBits.ManageGuild] });
  console.log(`✔ جاهز: ${client.user.tag}\n  التقدم: ${total()}/${TARGET}\n  رابط الدعوة:\n  ${invite}`);
  await notifyDone();
});

process.on('unhandledRejection', (e) => console.error('unhandledRejection:', e));
client.login(TOKEN).catch((e) => { console.error('✖ فشل تسجيل الدخول:', e.message); process.exit(1); });
