# Haber sitesi + TheBaronlar yönetim paneli

Statik site (GitHub Pages) + Supabase (giriş, veritabanı, fotoğraf depolama). Ücretsiz planlarla çalışır.

## Kurulum
1. supabase.com'da ücretsiz proje açın.
2. SQL Editor'de `schema.sql` dosyasını çalıştırın.
3. Authentication > Users > Add user: yönetici e-posta ve parolası. Authentication > Sign In / Providers bölümünde yeni kayıtları (sign ups) kapatın.
4. SQL Editor: `insert into admins select id from auth.users where email='SIZIN@EPOSTA';` Yalnızca bu tabloya eklenen hesap haber ekleyebilir/silebilir (RLS sunucuda zorlar; parolalar Supabase'de bcrypt ile saklanır).
5. `config.js` içine Project URL, anon key, site adresi ve site adını yazın. `robots.txt` ve `sitemap.xml` içindeki `KULLANICI.github.io/REPO` adresini değiştirin.
6. Dosyaları GitHub'a yükleyin; Settings > Pages > Deploy from branch (main, /root).
7. Otomatik sitemap: repo Settings > Secrets > Actions: `SB_URL`, `SB_KEY` (anon key), `SITE_URL`. Actions sekmesinden `sitemap` iş akışını çalıştırın.
8. Google Search Console'a sitemap.xml adresini ekleyin. Yönetim paneli: `/admin.html`.

## Notlar
- Ücretsiz Supabase projesi bir hafta hiç kullanılmazsa duraklatılır; panelden tekrar başlatılır. Limitler: 500 MB veritabanı, 1 GB depolama. Yüklenen fotoğraflar otomatik 1600 px'e küçültülür.
- Haber URL'leri `/?h=haber-adresi` biçimindedir; Google sayfayı JavaScript ile işler. Başlık, açıklama ve NewsArticle verisi sayfada dinamik üretilir.
- Gerçek haber yayımlarken "Kaynak / atıf" alanını doldurun.
