# Essenza

Essenza, lüks ve niş **orijinal parfümleri** merkeze alan; her orijinalin altında kullanıcıların eklediği ve topluluğun puanladığı muadilleri gösteren Expo/React Native MVP'sidir.

## Kullanıcı akışı

1. Ana sayfa yalnızca orijinal parfümleri listeler ve arar.
2. Orijinal detayında resmi ürün görseli, konsantrasyon, kullanım profili ve koku notaları gösterilir.
3. Aynı sayfanın altında kullanıcıların eklediği muadiller sıralanır.
4. Yalnızca giriş yapan kullanıcılar muadil ekleyebilir ve benzerlik, kalıcılık, silaj, fiyat/performans puanı verebilir.
5. Her kullanıcının bir muadil için tek oyu vardır; yeniden puanladığında mevcut oyu güncellenir.

## Katalog

`database/sephora_catalog.json`, kullanıcının verdiği Sephora Türkiye erkek EDP kategori sayfasındaki 200 ürünün 1 Ağustos 2026 tarihinde açık Chrome oturumunda doğrulanan kaynak kaydıdır. Mobil uygulama aynı kataloğu `mobile/src/data/perfumes.ts` içinden çevrimdışı yedek olarak açar. Supabase aktarımı `supabase/migrations/202608010003_sephora_mens_edp_seed.sql` ile yapılır.

Kaynakta nota alanı boş olan ürünlere tahmini bilgi eklenmemiştir. Katalog hiçbir hazır muadil içermez.

## Supabase kurulumu

Supabase CLI proje köküne geliştirme bağımlılığı olarak kuruludur. İlk bağlantı için:

```powershell
cd C:\Users\mfurk\Documents\designer
npm.cmd run supabase:login
npm.cmd run supabase:link -- --project-ref PROJE_REF
npm.cmd run supabase:db:push
```

`PROJE_REF`, Supabase panelindeki Project Settings → General bölümünde görünen referanstır. `db:push`; şemayı, hesap/RLS kurallarını ve katalog verisini `supabase/migrations` klasöründen sırayla uygular.

Ardından `mobile/.env.example` dosyasını `mobile/.env` adıyla kopyalayın. Supabase Connect ekranındaki Project URL ve publishable key değerlerini ekleyin:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://PROJE_REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Eski bir projede publishable key yerine anon/public key de kullanılabilir.

Servis rolü anahtarını mobil uygulamaya eklemeyin. Yalnızca anon/public anahtarı kullanılmalıdır.

Yerel Supabase servislerini `npm.cmd run supabase:start` ile açmak için Docker Desktop gereklidir. Hosted projeye `login`, `link` ve `db:push` ile bağlanmak için Docker gerekmez.

## Expo Go ile çalıştırma

Expo Go'nun App Store'dan güncel olduğundan emin olun. Ardından PowerShell'de:

```powershell
cd C:\Users\mfurk\Documents\designer\mobile
npm.cmd install
npm.cmd run tunnel -- --clear
```

Terminal açık kalmalıdır. QR kodunu iPhone kamerasıyla tarayın. Önbellek sorunu yaşarsanız:

```powershell
npx.cmd expo start --tunnel --clear
```

## Doğrulama

```powershell
npm.cmd run typecheck
npx.cmd expo-doctor
npx.cmd expo export --platform android
```

Proje Expo SDK 54 ile uyumludur. Son kontrolde TypeScript, Expo Doctor (18/18) ve Android üretim paketi başarıyla tamamlanmıştır.
