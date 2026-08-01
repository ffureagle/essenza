BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE brands (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name        varchar(120) NOT NULL,
    slug        varchar(140) NOT NULL UNIQUE,
    created_at  timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT brands_name_unique UNIQUE (name)
);

-- Uygulamadaki arama ve keşif akışının kök varlığıdır.
CREATE TABLE original_perfumes (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id        uuid NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
    name            varchar(180) NOT NULL,
    slug            varchar(220) NOT NULL UNIQUE,
    image_url       text,
    description     text,
    release_year    smallint,
    concentration   varchar(40),
    gender_profile  varchar(30),
    is_published    boolean NOT NULL DEFAULT false,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT original_perfumes_brand_name_unique UNIQUE (brand_id, name),
    CONSTRAINT original_perfumes_release_year_check
        CHECK (release_year IS NULL OR release_year BETWEEN 1800 AND 2200)
);

-- Her muadil, kullanıcı akışında yalnızca bağlı olduğu orijinalin altında görünür.
CREATE TABLE dupe_perfumes (
    id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    original_perfume_id   uuid NOT NULL
        REFERENCES original_perfumes(id) ON DELETE CASCADE,
    brand_id              uuid NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
    name                  varchar(180) NOT NULL,
    slug                  varchar(220) NOT NULL UNIQUE,
    image_url             text,
    description           text,
    approximate_price     numeric(10, 2),
    currency_code         char(3),
    is_published          boolean NOT NULL DEFAULT false,
    created_at            timestamptz NOT NULL DEFAULT now(),
    updated_at            timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT dupe_perfumes_original_brand_name_unique
        UNIQUE (original_perfume_id, brand_id, name),
    CONSTRAINT dupe_perfumes_price_check
        CHECK (approximate_price IS NULL OR approximate_price >= 0),
    CONSTRAINT dupe_perfumes_currency_check
        CHECK (
            (approximate_price IS NULL AND currency_code IS NULL)
            OR
            (approximate_price IS NOT NULL AND currency_code IS NOT NULL)
        )
);

CREATE TABLE fragrance_notes (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name        varchar(100) NOT NULL UNIQUE,
    slug        varchar(120) NOT NULL UNIQUE
);

CREATE TYPE note_pyramid_level AS ENUM ('top', 'heart', 'base');

CREATE TABLE original_perfume_notes (
    original_perfume_id uuid NOT NULL
        REFERENCES original_perfumes(id) ON DELETE CASCADE,
    fragrance_note_id   uuid NOT NULL
        REFERENCES fragrance_notes(id) ON DELETE RESTRICT,
    pyramid_level       note_pyramid_level NOT NULL,
    display_order       smallint NOT NULL DEFAULT 0,
    PRIMARY KEY (original_perfume_id, fragrance_note_id, pyramid_level),
    CONSTRAINT original_perfume_notes_display_order_check
        CHECK (display_order >= 0)
);

-- Kimlik sağlayıcısındaki kullanıcıyı yerel oylara bağlayan minimal profil.
CREATE TABLE user_profiles (
    id            uuid PRIMARY KEY,
    display_name  varchar(80),
    avatar_url    text,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE dupe_ratings (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dupe_perfume_id     uuid NOT NULL
        REFERENCES dupe_perfumes(id) ON DELETE CASCADE,
    user_id             uuid NOT NULL
        REFERENCES user_profiles(id) ON DELETE CASCADE,
    similarity_percent  smallint NOT NULL,
    longevity           smallint NOT NULL,
    sillage             smallint NOT NULL,
    value_for_money     smallint NOT NULL,
    review_text         text,
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT dupe_ratings_one_vote_per_user UNIQUE (dupe_perfume_id, user_id),
    CONSTRAINT dupe_ratings_similarity_check
        CHECK (similarity_percent BETWEEN 0 AND 100),
    CONSTRAINT dupe_ratings_longevity_check CHECK (longevity BETWEEN 1 AND 10),
    CONSTRAINT dupe_ratings_sillage_check CHECK (sillage BETWEEN 1 AND 10),
    CONSTRAINT dupe_ratings_value_check CHECK (value_for_money BETWEEN 1 AND 10)
);

CREATE INDEX original_perfumes_brand_id_idx
    ON original_perfumes (brand_id);
CREATE INDEX original_perfumes_search_idx
    ON original_perfumes USING gin (
        to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(description, ''))
    );
CREATE INDEX dupe_perfumes_original_perfume_id_idx
    ON dupe_perfumes (original_perfume_id);
CREATE INDEX dupe_ratings_dupe_perfume_id_idx
    ON dupe_ratings (dupe_perfume_id);
CREATE INDEX original_perfume_notes_perfume_order_idx
    ON original_perfume_notes (original_perfume_id, pyramid_level, display_order);

-- Liste ekranı tek sorguda topluluk skorlarını okuyabilir.
CREATE VIEW dupe_rating_summaries AS
SELECT
    d.id AS dupe_perfume_id,
    count(r.id)::integer AS rating_count,
    round(avg(r.similarity_percent), 1) AS similarity_percent,
    round(avg(r.longevity), 1) AS longevity,
    round(avg(r.sillage), 1) AS sillage,
    round(avg(r.value_for_money), 1) AS value_for_money
FROM dupe_perfumes d
LEFT JOIN dupe_ratings r ON r.dupe_perfume_id = d.id
GROUP BY d.id;

CREATE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER original_perfumes_set_updated_at
BEFORE UPDATE ON original_perfumes
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER dupe_perfumes_set_updated_at
BEFORE UPDATE ON dupe_perfumes
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER user_profiles_set_updated_at
BEFORE UPDATE ON user_profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER dupe_ratings_set_updated_at
BEFORE UPDATE ON dupe_ratings
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
