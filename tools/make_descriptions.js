// Builds paste-ready Chrome Web Store descriptions: store/descriptions/<locale>.txt
// Run: node tools/make_descriptions.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const { TEXTS } = vm.runInNewContext(
  fs.readFileSync(path.join(root, 'store/screenshots/texts.js'), 'utf8') + ';({ TEXTS })'
);

// [privacy sentence, "not affiliated" sentence]
const FOOTER = {
  en: ['Privacy: only your settings are stored in Chrome. Your conversations are never read, collected or sent.', 'Not affiliated with OpenAI.'],
  tr: ['Gizlilik: Chrome\'da yalnızca ayarlarınız saklanır. Sohbetleriniz asla okunmaz, toplanmaz veya gönderilmez.', 'OpenAI ile bağlantılı değildir.'],
  de: ['Datenschutz: Nur Ihre Einstellungen werden in Chrome gespeichert. Ihre Unterhaltungen werden nie gelesen, gesammelt oder gesendet.', 'Nicht mit OpenAI verbunden.'],
  fr: ['Confidentialité : seuls vos réglages sont stockés dans Chrome. Vos conversations ne sont jamais lues, collectées ni envoyées.', 'Non affilié à OpenAI.'],
  es: ['Privacidad: solo se guardan tus ajustes en Chrome. Tus conversaciones nunca se leen, recopilan ni envían.', 'No está afiliado a OpenAI.'],
  it: ['Privacy: in Chrome vengono salvate solo le tue impostazioni. Le tue conversazioni non vengono mai lette, raccolte o inviate.', 'Non affiliato a OpenAI.'],
  pt_BR: ['Privacidade: apenas suas configurações são salvas no Chrome. Suas conversas nunca são lidas, coletadas ou enviadas.', 'Sem afiliação com a OpenAI.'],
  ru: ['Конфиденциальность: в Chrome сохраняются только ваши настройки. Ваши переписки никогда не читаются, не собираются и не отправляются.', 'Не связано с OpenAI.'],
  uk: ['Конфіденційність: у Chrome зберігаються лише ваші налаштування. Ваші розмови ніколи не читаються, не збираються й не надсилаються.', 'Не пов’язано з OpenAI.'],
  pl: ['Prywatność: w Chrome zapisywane są tylko Twoje ustawienia. Twoje rozmowy nigdy nie są odczytywane, zbierane ani wysyłane.', 'Niepowiązane z OpenAI.'],
  nl: ['Privacy: alleen je instellingen worden in Chrome opgeslagen. Je gesprekken worden nooit gelezen, verzameld of verzonden.', 'Niet gelieerd aan OpenAI.'],
  sv: ['Integritet: endast dina inställningar sparas i Chrome. Dina konversationer läses, samlas in eller skickas aldrig.', 'Inte anslutet till OpenAI.'],
  cs: ['Soukromí: v Chrome se ukládá jen vaše nastavení. Vaše konverzace se nikdy nečtou, neshromažďují ani neodesílají.', 'Není spojeno s OpenAI.'],
  ro: ['Confidențialitate: în Chrome se salvează doar setările tale. Conversațiile tale nu sunt niciodată citite, colectate sau trimise.', 'Nu este afiliat cu OpenAI.'],
  el: ['Απόρρητο: στο Chrome αποθηκεύονται μόνο οι ρυθμίσεις σας. Οι συνομιλίες σας δεν διαβάζονται, δεν συλλέγονται και δεν αποστέλλονται ποτέ.', 'Δεν συνδέεται με την OpenAI.'],
  ar: ['الخصوصية: تُحفظ إعداداتك فقط في Chrome. لا تتم قراءة محادثاتك أو جمعها أو إرسالها أبدًا.', 'غير تابع لـ OpenAI.'],
  fa: ['حریم خصوصی: فقط تنظیمات شما در Chrome ذخیره می‌شود. گفتگوهای شما هرگز خوانده، جمع‌آوری یا ارسال نمی‌شوند.', 'وابسته به OpenAI نیست.'],
  he: ['פרטיות: רק ההגדרות שלכם נשמרות ב-Chrome. השיחות שלכם אף פעם לא נקראות, נאספות או נשלחות.', 'אינו קשור ל-OpenAI.'],
  hi: ['गोपनीयता: Chrome में केवल आपकी सेटिंग्स सहेजी जाती हैं। आपकी बातचीत को कभी पढ़ा, एकत्र या भेजा नहीं जाता।', 'OpenAI से संबद्ध नहीं।'],
  ja: ['プライバシー：Chromeに保存されるのは設定だけです。会話が読み取られたり、収集・送信されたりすることはありません。', 'OpenAIとは提携していません。'],
  ko: ['개인정보: Chrome에는 설정만 저장됩니다. 대화 내용은 절대 읽거나 수집하거나 전송하지 않습니다.', 'OpenAI와 제휴하지 않았습니다.'],
  zh_CN: ['隐私：Chrome 中只保存你的设置。绝不读取、收集或发送你的对话。', '与 OpenAI 无关联。'],
  zh_TW: ['隱私：Chrome 中只儲存你的設定。絕不讀取、收集或傳送你的對話。', '與 OpenAI 無關聯。'],
  id: ['Privasi: hanya pengaturan Anda yang disimpan di Chrome. Percakapan Anda tidak pernah dibaca, dikumpulkan, atau dikirim.', 'Tidak berafiliasi dengan OpenAI.'],
  vi: ['Quyền riêng tư: chỉ cài đặt của bạn được lưu trong Chrome. Cuộc trò chuyện của bạn không bao giờ bị đọc, thu thập hay gửi đi.', 'Không liên kết với OpenAI.'],
  th: ['ความเป็นส่วนตัว: Chrome จะบันทึกเฉพาะการตั้งค่าของคุณ บทสนทนาของคุณจะไม่ถูกอ่าน เก็บ หรือส่งออกไปเด็ดขาด', 'ไม่มีส่วนเกี่ยวข้องกับ OpenAI'],
};

class DescriptionBuilder {
  constructor(lang) {
    const [t1, s1, , , t2, s2, t3, s3, features] = TEXTS[lang];
    Object.assign(this, { t1, s1, t2, s2, t3, s3, features, footer: FOOTER[lang] });
  }

  build() {
    return [
      `${this.t1}\n${this.s1}`,
      `${this.t2}\n${this.s2}`,
      `${this.t3}\n${this.s3}`,
      this.features.map((f) => `✓ ${f}`).join('\n'),
      this.footer.join('\n'),
    ].join('\n\n') + '\n';
  }
}

const out = path.join(root, 'store/descriptions');
fs.mkdirSync(out, { recursive: true });
const missing = Object.keys(TEXTS).filter((l) => !FOOTER[l]);
if (missing.length) throw new Error(`No footer for: ${missing}`);
for (const lang of Object.keys(TEXTS)) fs.writeFileSync(path.join(out, `${lang}.txt`), new DescriptionBuilder(lang).build());
console.log(`${Object.keys(TEXTS).length} descriptions -> ${out}`);
