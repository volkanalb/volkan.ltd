# volkan.ltd

Astro ile hazırlanmış statik portföy ve tarayıcı araçları.

## Geliştirme

Node.js 22.19 veya daha yeni bir sürüm kullanın (22 LTS önerilir).

```sh
npm ci
npm run dev
```

Üretim çıktısı: `npm run build`. Yerel üretim önizlemesi: `npm run preview`.
Derlenmiş dosyalar `dist/` klasörüne çıkar; bu klasör Git’e eklenmez.

## Yapı

- `src/layouts/BaseLayout.astro`: ortak sayfa iskeleti
- `src/components/`: menü, footer, gizlilik paneli ve araç kartları
- `src/pages/index.astro`: portföy
- `src/pages/tools/`: araç sayfaları
- `src/data/tools.js`: menü ve kartlar için tek araç listesi
- `src/styles/global.css`: ortak stiller
- `public/scripts/`: ortak davranışlar ve araçların tarayıcı kodu
- `public/`: favicon, CNAME ve doğrudan kopyalanan dosyalar

## Yeni araç ekleme

1. `src/pages/tools/arac-adi.astro` dosyasını oluşturun ve `BaseLayout` kullanın.
2. `src/data/tools.js` listesine başlık, `/tools/arac-adi.html` adresi ve iki dilde açıklama ekleyin.
3. Gerekirse tarayıcı kodunu `public/scripts/` altına koyup sayfada `slot="scripts"` ile yükleyin.

Menü ve kartlar listeden otomatik üretilir. Araçlar `/tools/*.html` adreslerinde yayınlanır.
Eski `/xml-beautifier.html` adresi yeni araç sayfasına yönlenir.

## GitHub Pages

Repository → Settings → Pages → Build and deployment → Source: **GitHub Actions**.
Workflow yalnızca `master` dalına merge/push yapıldığında derleyip yayınlar; `dev` push ve PR olaylarında çalışmaz. Yayın dalınız farklıysa
`.github/workflows/deploy.yml` içindeki `branches` değerini değiştirin.
Özel alan adı `public/CNAME` içinde `volkan.ltd` olarak korunur.

## Lisans

Proje [MIT lisansı](LICENSE) ile açık kaynak olarak sunulmaktadır. Üçüncü taraf bağımlılıklar kendi lisanslarına tabidir.

## Cron araçları

`/tools/cron-generator.html` ve `/tools/cron-interpreter.html`, Unix (5 alan)
ve Spring (6 alan, saniye dahil) biçimlerini destekler. Hesaplama Croner ve
cRonstrue ile tarayıcıda yapılır; görev zamanlanmaz veya çalıştırılmaz.

Ortak sözdizimi: yıldız, liste, aralık, adım, ay/gün adları ve yaygın makrolar.
Spring gün alanlarında `?` desteklenir; `L`, `W`, `#` ve yıl alanı desteklenmez.
Unix gün kısıtları VEYA, Spring gün kısıtları VE mantığıyla hesaplanır.
Saat dilimi IANA adıyla seçilir; yaz/kış saati davranışı hedef çalıştırıcıda
ayrıca doğrulanmalıdır.

Testler: `npm test`. Master yayın akışı testleri derlemeden önce çalıştırır.

## Yerel favoriler

`/tools/favorites.html` sayfası araç kartlarındaki ve araç sayfalarındaki yıldızlarla
oluşturulan listeyi gösterir. Seçimler yalnızca tarayıcıda `portfolio-favorite-tools`
localStorage kaydında tutulur; araç girdileri kaydedilmez. Aynı tarayıcıdaki
sekmeler `storage` olayıyla güncellenir. Depolama engelliyse kullanıcıya bilgi verilir.

## Ek araçlar

Timestamp, SQL Formatter, JSON ↔ YAML, URL Encode/Decode, Base64, UUID v4 ve FIX
Message Viewer, `src/data/utility-tools.js` listesinden ve ortak
`UtilityWorkbench.astro` bileşeninden üretilir. İşlemler `src/lib/utility.js` ve
`src/scripts/utility-workbench.js` içindedir. YAML ve SQL kütüphaneleri yalnızca
ilgili işlem kullanıldığında yüklenir.

- Timestamp: Unix saniye/milisaniye veya açık saat dilimli ISO tarihleri.
- YAML: tek belge, büyük tam sayı koruması; ondalıklar JavaScript hassasiyetinde.
- SQL: biçimlendirme; sorgu çalıştırma veya veritabanı doğrulaması yoktur.
- Base64: standart ve URL-safe; UTF-8 metin, ikili dosya desteği yoktur.
- UUID: tarayıcı `crypto.randomUUID()` ile v4; en fazla 100 adet.
- FIX: alan görüntüleyici; şema, grup yapısı ve checksum doğrulayıcısı değildir.

Tarayıcıda kullanılan üçüncü taraf kütüphanelerin lisans bildirimleri: [third-party-notices.txt](public/third-party-notices.txt).
