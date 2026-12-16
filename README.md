# أسبوعي

مخطط أهداف أسبوعي بالعربي: لكل هدف ورد يومي، والتطبيق بيحسب التأخير وإمتى بتخلص. بيشتغل على التلفون والكمبيوتر، وبدون نت، وبيتزامن بين الأجهزة عن طريق Firebase.

## الملفات
| الملف | شو فيه |
|---|---|
| `index.html` | الهيكل |
| `css/app.css` | الشكل الأساسي (الألوان، اليوم، الأسبوع، الأهداف) |
| `css/more.css` | النوافذ وشاشات «المزيد» |
| `js/core.js` | التواريخ والتخزين والمزامنة وحسابات الأهداف |
| `js/feats.js` | العادات، الشهر، حاسبة النوم، صورة اليوم |
| `js/sheets.js` | نوافذ الإضافة والتعديل والإعدادات |
| `js/views.js` | الشاشات |
| `js/main.js` | الكبسات والتشغيل |
| `js/firebase-config.js` | إعداد Firebase (بتلصقه مرة وحدة) |
| `sw.js` | الشغل بدون نت. غيّر `V` مع كل نسخة جديدة |
| `firestore.rules` | قاعدة الحماية: كل واحد بيشوف بياناته بس |

## التشغيل لأول مرة
1. **GitHub Pages:** من صفحة المستودع: Settings ← Pages ← Source: Deploy from a branch ← `main` و`/ (root)` ← Save. بعد دقيقة بيصير الرابط `https://odaiawwad.github.io/usbu3i/`.
2. **Firebase:** على console.firebase.google.com:
   - Add project ← اسمه `usbu3i` (بدون Google Analytics).
   - Build ← Authentication ← Get started ← Email/Password ← Enable.
   - Authentication ← Settings ← Authorized domains ← Add `odaiawwad.github.io`.
   - Build ← Firestore Database ← Create database ← Production mode. من تبويب Rules الصق محتوى `firestore.rules` واكبس Publish.
   - Project settings ← Your apps ← أيقونة الويب `</>` ← سجّل التطبيق، وانسخ قيم `firebaseConfig` لملف `js/firebase-config.js`.
3. افتح الرابط، ومن «المزيد ← الإعدادات» اعمل حساب جديد. اعمل نفس الحساب على كل أجهزتك.

## نقل البيانات من نسخة Claude
بنسخة Claude: المزيد ← الإعدادات ← «انسخ النسخة». بالنسخة الجديدة: الإعدادات ← الصق بمربع «رجّع النسخة» ← «رجّع النسخة».

## الخصوصية
- الكود مكشوف بهالمستودع، بس ما فيه أي بيانات شخصية ولا أسرار. قيم Firebase بـ`firebase-config.js` مش سرية.
- البيانات بـFirestore تحت `u/<رقم حسابك>/`، والقواعد بتمنع أي حدا غيرك يقرأها أو يكتب عليها.
- «اطلع من الحساب» بتمسح النسخة اللي على هالجهاز.
