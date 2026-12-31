# تشغيل المشروع باستخدام Docker

ضع مستودعات etmam-server-v1 وetmam-front-v1 وetmam-admin-v1 بجوار بعضها في مجلد واحد. نفّذ الأوامر من داخل etmam-server-v1.

1. انسخ .env.example إلى .env في المجلد الرئيسي وعدّل القيم لتطابق الدومينات وبيانات PostgreSQL. يجب أن تتطابق كلمة المرور في DATABASE_URL مع POSTGRES_PASSWORD، مع ترميز الرموز الخاصة في الرابط.
2. اجعل PUBLIC_API_URL عنوان الـ API العام شاملًا /api، واجعل SITE_URL عنوان الموقع العام.
3. نفّذ الأوامر التالية من مجلد المشروع.

```sh
docker compose build
docker compose up -d db
docker compose run --rm api npm run migrate
docker compose up -d
```

الموقع على المنفذ 3000، ولوحة الإدارة على 8080، والـ API على 8000. اربط الدومينات بهذه المنافذ من إعدادات الاستضافة. بيانات PostgreSQL محفوظة في حجم postgres_data.

عند تغيير عنوان API أو عنوان الموقع أعد بناء صور الواجهات باستخدام docker compose up -d --build.

لعرض سجلات التشغيل استخدم docker compose logs -f.

