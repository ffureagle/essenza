BEGIN;

ALTER TABLE original_perfumes
    ADD COLUMN IF NOT EXISTS source_name varchar(80),
    ADD COLUMN IF NOT EXISTS source_product_id varchar(80),
    ADD COLUMN IF NOT EXISTS source_url text,
    ADD COLUMN IF NOT EXISTS source_synced_at timestamptz,
    ADD COLUMN IF NOT EXISTS notes_raw text;

-- Aynı ürün adı; refill, seyahat boyu veya farklı konsantrasyonla birden fazla kaynak kaydı olabilir.
ALTER TABLE original_perfumes
    DROP CONSTRAINT IF EXISTS original_perfumes_brand_name_unique;

CREATE UNIQUE INDEX IF NOT EXISTS original_perfumes_source_product_id_unique
    ON original_perfumes (source_product_id)
    WHERE source_product_id IS NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_profiles_auth_user_fk'
    ) THEN
        ALTER TABLE user_profiles
            ADD CONSTRAINT user_profiles_auth_user_fk
            FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END;
$$;

ALTER TABLE dupe_perfumes
    ADD COLUMN IF NOT EXISTS submitted_by uuid REFERENCES user_profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS dupe_perfumes_submitted_by_idx
    ON dupe_perfumes (submitted_by);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.user_profiles (id, display_name)
    VALUES (NEW.id, NULLIF(NEW.raw_user_meta_data ->> 'display_name', ''))
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO user_profiles (id, display_name)
SELECT id, NULLIF(raw_user_meta_data ->> 'display_name', '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE original_perfumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE original_perfume_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE fragrance_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dupe_perfumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dupe_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY brands_public_read ON brands
    FOR SELECT USING (true);

CREATE POLICY originals_public_read ON original_perfumes
    FOR SELECT USING (is_published);

CREATE POLICY fragrance_notes_public_read ON fragrance_notes
    FOR SELECT USING (true);

CREATE POLICY original_notes_public_read ON original_perfume_notes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM original_perfumes op
            WHERE op.id = original_perfume_id AND op.is_published
        )
    );

CREATE POLICY dupes_public_read ON dupe_perfumes
    FOR SELECT USING (is_published OR submitted_by = auth.uid());

CREATE POLICY ratings_public_read ON dupe_ratings
    FOR SELECT USING (true);

CREATE POLICY ratings_owner_insert ON dupe_ratings
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE POLICY ratings_owner_update ON dupe_ratings
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY ratings_owner_delete ON dupe_ratings
    FOR DELETE TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY profiles_owner_read ON user_profiles
    FOR SELECT TO authenticated
    USING (id = auth.uid());

CREATE POLICY profiles_owner_update ON user_profiles
    FOR UPDATE TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

GRANT SELECT ON brands, original_perfumes, fragrance_notes,
    original_perfume_notes, dupe_perfumes, dupe_rating_summaries
    TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON dupe_ratings TO authenticated;
GRANT SELECT, UPDATE ON user_profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.submit_dupe(
    p_original_id uuid,
    p_brand_name text,
    p_name text,
    p_image_url text DEFAULT NULL,
    p_approximate_price numeric DEFAULT NULL,
    p_currency_code text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_brand_id uuid;
    v_dupe_id uuid;
    v_brand_name text := btrim(p_brand_name);
    v_name text := btrim(p_name);
    v_slug text;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Giris yapman gerekiyor';
    END IF;
    IF length(v_brand_name) < 2 OR length(v_name) < 2 THEN
        RAISE EXCEPTION 'Marka ve parfum adi en az 2 karakter olmali';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM original_perfumes WHERE id = p_original_id AND is_published) THEN
        RAISE EXCEPTION 'Orijinal parfum bulunamadi';
    END IF;

    SELECT id INTO v_brand_id FROM brands WHERE lower(name) = lower(v_brand_name) LIMIT 1;
    IF v_brand_id IS NULL THEN
        INSERT INTO brands (name, slug)
        VALUES (v_brand_name, lower(regexp_replace(v_brand_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(gen_random_uuid()::text, 1, 6))
        RETURNING id INTO v_brand_id;
    END IF;

    v_slug := lower(regexp_replace(v_brand_name || '-' || v_name, '[^a-zA-Z0-9]+', '-', 'g'))
        || '-' || substr(gen_random_uuid()::text, 1, 8);

    INSERT INTO dupe_perfumes (
        original_perfume_id, brand_id, name, slug, image_url,
        approximate_price, currency_code, is_published, submitted_by
    ) VALUES (
        p_original_id, v_brand_id, v_name, v_slug, NULLIF(btrim(p_image_url), ''),
        p_approximate_price,
        CASE WHEN p_approximate_price IS NULL THEN NULL ELSE upper(COALESCE(NULLIF(btrim(p_currency_code), ''), 'TRY')) END,
        true, v_user_id
    )
    RETURNING id INTO v_dupe_id;

    RETURN v_dupe_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_dupe(uuid, text, text, text, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_dupe(uuid, text, text, text, numeric, text) TO authenticated;

COMMIT;
