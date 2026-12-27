<div dir="rtl">

# ad-copy-lint

[Read in English](README.md)

أداة بتراجع نصوص إعلاناتك على حدود Google Ads وMicrosoft Advertising وMeta وLinkedIn وTikTok، عشان تعرف إن العنوان زايد حرف قبل ما المنصة ترفضه.

- كل حد جنبه رابط المصدر الرسمي وتاريخ آخر مراجعة.
- بتقرا ملفات CSV وملفات Google Ads Editor وJSON.
- بتتعامل مع العربي، وبتكشف الرموز المخفية اللي بتيجي مع النص المنسوخ من Word أو واتساب.
- مش محتاجة أي مكتبات تانية.

## راجع ملف

محتاج [Node.js](https://nodejs.org) إصدار 20 أو أحدث.

</div>

```sh
npx github:7oss1/ad-copy-lint ads.csv --format google-rsa
```

<div dir="rtl">

أسماء الأعمدة زي Google Ads Editor بالظبط: `Headline 1` و`Description 1` و`Path 1`. لو عندك أكتر من منصة في نفس الملف، ضيف عمود اسمه `Format`. فيه ملف جاهز للتجربة في [`examples/ads.csv`](examples/ads.csv).

لو شغال على Excel، احفظ الملف بصيغة **CSV UTF-8**، لأن صيغة CSV العادية بتبوظ العربي.

النتيجة نوعين:

- **error**: النص كسر حد معلن، زي عنوان أطول من المسموح.
- **warning**: حاجة محتاجة تبص عليها، زي عنوان مكرر أو رقم تليفون في إعلان Google.

النتيجة النضيفة مش معناها إن المنصة هتوافق على الإعلان، لأن مراجعة السياسات عندهم هم.

## الحروف بتتحسب إزاي

- كل حرف عربي بواحد، والتشكيل بيتحسب كمان.
- الحرف الصيني والياباني والكوري باتنين على Google وMicrosoft وTikTok.
- الإيموجي باتنين على Microsoft.

## ساعد في المشروع

لقيت رقم قديم أو منصة ناقصة؟ [افتح بلاغ](https://github.com/7oss1/ad-copy-lint/issues/new/choose)، بالعربي أو بالإنجليزي. إضافة منصة جديدة عبارة عن ملف واحد، والخطوات في [CONTRIBUTING.md](CONTRIBUTING.md).

النسخة الأولى اتكتبت بمساعدة Claude، وهو نموذج ذكاء اصطناعي.

</div>
