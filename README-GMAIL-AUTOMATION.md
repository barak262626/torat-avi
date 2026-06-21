# העלאת קבצים אוטומטית מ-Gmail

המערכת קוראת רק מיילים הנושאים את התווית `עדכונים לאתר`, בודקת שהשולח מורשה,
מורידה רק PDF, DOCX, JPG ו-PNG, ומעדכנת את עמוד `updates.html`.

## מה כבר מוכן

- התחברות באמצעות Gmail API ו-OAuth 2.0 בלבד, ללא סיסמת Gmail בקוד.
- נעילת זהות לחשבון `bl0527009541@gmail.com`; הרשאה מחשבון אחר תידחה מיד.
- בניסוי הנוכחי מתקבלים מסמכים רק מהשולח `bl262626@gmail.com`.
- רשימת שולחים מורשים.
- בדיקת סיומת, MIME וחתימת הקובץ בפועל.
- מגבלת גודל ומספר קבצים למייל.
- מניעת כפילויות לפי SHA-256.
- שמירת הקבצים תחת `public/uploads/beit-din/`.
- מאגר ציבורי תחת `public/uploads/beit-din/files.json`.
- סימון מייל שטופל בתווית `טופל באתר`.
- לוג הצלחות ולוג שגיאות תחת `logs/gmail-import/`.
- תזמון מוכן לשעה 03:00 לפי שעון ישראל באמצעות GitHub Actions.

## הכנה חד-פעמית ב-Google

1. פותחים פרויקט ב-Google Cloud Console.
2. מפעילים את Gmail API.
3. מגדירים OAuth consent screen.
4. יוצרים OAuth Client מסוג Desktop app.
5. שומרים את `Client ID` ואת `Client secret` במקום פרטי.
6. בתיבת Gmail יוצרים את התוויות `עדכונים לאתר` ו-`טופל באתר`.

ההרשאה המבוקשת היא `gmail.modify`. היא דרושה לקריאת הקבצים ולשינוי התוויות לאחר
הטיפול. הכלי אינו מבקש הרשאה למחיקת הודעות.

## יצירת Refresh Token

ב-PowerShell מגדירים זמנית:

```powershell
$env:GMAIL_CLIENT_ID="..."
$env:GMAIL_CLIENT_SECRET="..."
python tools/gmail-import/oauth_setup.py
```

ייפתח דפדפן לאישור מול Google. את `GMAIL_REFRESH_TOKEN` שמתקבל שומרים כמפתח סודי
ולא בקובץ באתר.

## בדיקה מקומית

```powershell
$env:GMAIL_CLIENT_ID="..."
$env:GMAIL_CLIENT_SECRET="..."
$env:GMAIL_REFRESH_TOKEN="..."
$env:GMAIL_EXPECTED_ACCOUNT="bl0527009541@gmail.com"
$env:GMAIL_ALLOWED_SENDERS="bl262626@gmail.com"
python tools/gmail-import/import_gmail.py
```

כדי לראות את העמוד המקומי:

```powershell
python -m http.server 8000
```

ואז נכנסים ל-`http://localhost:8000/updates.html`.

## הפעלה אוטומטית ב-GitHub

לאחר שהאתר יימצא במאגר GitHub:

1. מוסיפים ב-Settings > Secrets and variables > Actions את:
   `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`,
   `GMAIL_ALLOWED_SENDERS`.
2. מפעילים ידנית פעם אחת את workflow בשם `Gmail site import`.
3. בודקים שהקבצים נוספו ושהמייל עבר לתווית `טופל באתר`.

הפעולה המתוזמנת נמצאת ב-`.github/workflows/gmail-site-import.yml`.

## חיבור לאחסון עתידי

כעת הפעולה מעדכנת את קובצי האתר במאגר. אם האחסון יתפרסם אוטומטית מ-GitHub,
לא נדרשת התאמה נוספת. באחסון FTP/cPanel יוחלף רק שלב `Publish changed files`
בשלב העלאה מאובטח לשרת; כלי Gmail ועמוד האתר יישארו ללא שינוי.

## כללי טיפול

- מייל משולח שאינו ברשימה אינו מטופל ונרשם בלוג השגיאות.
- קובץ לא מורשה נדחה.
- מייל מסומן כטופל רק לאחר שמירת הקבצים ועדכון `files.json`.
- בהרצה האוטומטית, סימון המייל מתבצע רק לאחר שהעדכון פורסם בהצלחה במאגר האתר.
- קובץ זהה שכבר נמצא במאגר אינו נשמר שוב.
- כתובת השולח נשמרת במאגר לפי דרישת המערכת. אם אין צורך להציג אותה לציבור,
  מומלץ בהמשך לשמור רק שם תצוגה מאושר.
