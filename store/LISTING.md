# Chrome Web Store listing

The short description in each language comes from `_locales/*/messages.json` (`extDesc`). Paste-ready long descriptions for all 26 languages are in `store/descriptions/` (built by `node tools/make_descriptions.js`); step-by-step dashboard guide: `store/DASHBOARD.md`.
Paste the detailed description below into the Developer Dashboard (Store listing → Description).

## English

**ChatGPT Editor Expander makes ChatGPT easier to use on large screens.**

By default ChatGPT keeps the conversation in a narrow column and the message box stops growing after a few lines. This extension lets you set both:

- **Chat width:** widen the conversation and the message box to 50–100% of the available space. Long code blocks, tables and answers fit without endless scrolling.
- **Message box height:** let the editor grow up to 80% of the screen height, so long prompts stay readable while you write them.
- **On/off switch:** turn it off with one click to restore ChatGPT's original layout.
- **Instant:** changes apply right away, with no page reload.
- **Robust:** the extension measures the page layout instead of relying on ChatGPT's internal class names, so it keeps working when ChatGPT updates its design.
- **26 languages**, light and dark theme.

**Privacy:** the extension only stores your three settings in Chrome sync storage. It does not read, collect or send your conversations or any other data. It runs only on chatgpt.com and chat.openai.com.

Not affiliated with or endorsed by OpenAI.

## Türkçe

**ChatGPT Editor Expander, ChatGPT'yi geniş ekranlarda çok daha rahat kullanmanızı sağlar.**

ChatGPT sohbeti varsayılan olarak dar bir sütunda gösterir ve mesaj kutusu birkaç satırdan sonra büyümeyi bırakır. Bu uzantı ile ikisini de ayarlayabilirsiniz:

- **Sohbet genişliği:** sohbeti ve mesaj kutusunu kullanılabilir alanın %50–100'üne kadar genişletin. Uzun kod blokları, tablolar ve yanıtlar rahatça sığar.
- **Mesaj kutusu yüksekliği:** editör ekran yüksekliğinin %80'ine kadar büyüyebilir, uzun istemler yazarken okunaklı kalır.
- **Aç/kapat düğmesi:** tek tıkla kapatıp ChatGPT'nin orijinal görünümüne dönün.
- **Anında:** değişiklikler sayfayı yenilemeden uygulanır.
- **Dayanıklı:** ChatGPT'nin iç sınıf adlarına bağlı değildir, sayfa düzenini ölçer. ChatGPT tasarımını güncellediğinde de çalışmaya devam eder.
- **26 dil**, açık ve koyu tema.

**Gizlilik:** uzantı yalnızca üç ayarınızı Chrome senkronizasyon deposunda saklar. Sohbetlerinizi veya başka hiçbir veriyi okumaz, toplamaz, göndermez. Yalnızca chatgpt.com ve chat.openai.com üzerinde çalışır.

OpenAI ile bağlantılı değildir ve OpenAI tarafından onaylanmamıştır.

## Permission justification (Privacy practices tab)

- **storage:** saves the user's width, height and on/off settings.
- **Host access (content script on chatgpt.com, chat.openai.com):** needed to adjust the page layout. No data is read or transmitted.
- **Single purpose:** adjusts the width of ChatGPT's chat area and the height of its message box.
