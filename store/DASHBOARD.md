# Developer Dashboard rehberi (v2.0.0)

Chrome Web Store paneli otomasyona kapalı, bu adımlar elle yapılır. Hepsi kopyala-yapıştır.

## 1. Store listing → Product details

Sayfanın üstündeki dil menüsünden her dili sırayla seçin. Her dil için:

| Alan | Ne girilecek |
|---|---|
| Description | `store/descriptions/<dil>.txt` dosyasının tamamı |
| Screenshots | `store/screenshots/<dil>/screenshot-1.png`, `-2.png`, `-3.png` |

Dil kodları panelde biraz farklı görünür: `he` = Hebrew (iw), `pt_BR` = Portuguese (Brazil), `zh_CN` / `zh_TW` = Chinese (Simplified / Traditional).
Bir dile görsel yüklemezseniz o dilde İngilizce görseller gösterilir. En azından `en` ve `tr` yeterlidir.

Bütün diller için ortak alanlar (bir kez):

| Alan | Değer |
|---|---|
| Category | Productivity → Tools (şu an Developer Tools; isterseniz kalabilir) |
| Language | English |
| Small promo tile (440×280) | `store/promo-small-440x280.png` |
| Marquee promo tile (1400×560) | `store/promo-marquee-1400x560.png` |
| Homepage URL | https://github.com/veysiabay/chatgpt-editor-expander |
| Support URL | https://github.com/veysiabay/chatgpt-editor-expander/issues |

Store icon paketin içinden (`icons/icon128.png`) otomatik gelir.

## 2. Privacy

| Alan | Değer |
|---|---|
| Single purpose | Adjusts the width of ChatGPT's chat area and the height of its message box. |
| storage justification | Saves the user's width, height and on/off settings. |
| Host permission justification | The content script runs only on chatgpt.com and chat.openai.com to adjust the page layout. No data is read or transmitted. |
| Remote code | No, I am not using remote code |
| Data usage | Hiçbir kutuyu işaretlemeyin (veri toplanmıyor), alttaki üç beyanı onaylayın |
| Privacy policy URL | https://github.com/veysiabay/chatgpt-editor-expander/blob/main/PRIVACY.md |

## 3. Gönderim

Kaydedin, sağ üstten **Submit for review**. Durumu sonra `python tools/cws.py status` ile de görebilirsiniz (API kurulduysa).
