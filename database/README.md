# Parfüm değerlendirme MVP veritabanı

Bu şema, uygulamanın merkezine `original_perfumes` tablosunu koyar. Ana sayfa yalnızca bu tabloyu arar ve listeler. Bir orijinal parfüm detayına girildiğinde `dupe_perfumes.original_perfume_id` üzerinden muadiller yüklenir.

## Temel ilişki

```text
brands ──< original_perfumes ──< dupe_perfumes ──< dupe_ratings >── user_profiles
                    │
                    └──< original_perfume_notes >── fragrance_notes
```

## Puanlama kuralları

- `similarity_percent`: 0–100
- `longevity`: 1–10
- `sillage`: 1–10
- `value_for_money`: 1–10
- Bir kullanıcı aynı muadile yalnızca bir oy bırakabilir; sonraki işlem mevcut oyu güncellemelidir.

`dupe_rating_summaries` görünümü, muadil listesinde gösterilecek oy sayısını ve dört kriterin topluluk ortalamasını hazır olarak verir. Hiç oy almamış muadiller de görünümde yer alır.

## Uygulama

Supabase CLI ile proje kökünden tüm migration'ları çalıştırın:

```powershell
npm.cmd run supabase:link -- --project-ref PROJE_REF
npm.cmd run supabase:db:push
```

CLI'nin kullandığı standart migration kopyaları `supabase/migrations` klasöründedir.
