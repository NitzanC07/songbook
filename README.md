# ספר השירים

## 1. Supabase
1. צור פרויקט ב-supabase.com.
2. SQL Editor -> הדבק את supabase.sql -> Run.
3. Authentication -> Users -> Add user: צור משתמש אחד (מייל וסיסמה) עם Auto confirm.
4. Authentication -> Sign In / Providers: כבה הרשמה חדשה (Allow new users to sign up) כדי שרק אתה תיכנס.
5. Project Settings -> API: העתק את Project URL ואת מפתח anon (public).

## 2. הרצה מקומית
```
npm install
cp .env.example .env      # ומלא את שני הערכים
npm run dev
```
פתח את הכתובת שמוצגת. בטלפון באותה רשת: פתח את כתובת ה-Network.

## 3. העלאה
1. העלה ל-GitHub (git init, add, commit, push). הקובץ .env לא עולה (מוגדר ב-.gitignore).
2. ב-Vercel: Add New -> Project -> בחר את המאגר (Vite מזוהה אוטומטית).
3. Settings -> Environment Variables: הוסף VITE_SUPABASE_URL ו-VITE_SUPABASE_ANON_KEY, ואז Redeploy.

## פורמט אקורדים
שורה N באקורדים מתאימה לשורה N במילים. תיבות מופרדות ב-| ואקורדים באותה תיבה ב-נקודה:
`Am . G | C | F`
