import type { Session } from '@supabase/supabase-js';

import { originalPerfumes as bundledPerfumes } from '../data/perfumes';
import type { DupePerfume, OriginalPerfume, RatingValues } from '../types';
import { supabase } from './supabase';

const emptyScores: RatingValues = { similarity: 0, longevity: 0, sillage: 0, value: 0 };

const asBrandName = (brand: unknown) => {
  if (Array.isArray(brand)) return String(brand[0]?.name ?? '');
  return String((brand as { name?: string } | null)?.name ?? '');
};

export async function loadCatalog(): Promise<OriginalPerfume[]> {
  if (!supabase) return bundledPerfumes;

  const { data: originals, error: originalsError } = await supabase
    .from('original_perfumes')
    .select('id,name,image_url,description,concentration,gender_profile,release_year,notes_raw,source_product_id,source_url,brands(name)')
    .eq('is_published', true)
    .order('name');
  if (originalsError) throw originalsError;

  const originalIds = (originals ?? []).map((item) => item.id);
  const { data: dupes, error: dupesError } = originalIds.length
    ? await supabase
        .from('dupe_perfumes')
        .select('id,original_perfume_id,name,image_url,approximate_price,currency_code,brands(name)')
        .in('original_perfume_id', originalIds)
        .eq('is_published', true)
    : { data: [], error: null };
  if (dupesError) throw dupesError;

  const dupeIds = (dupes ?? []).map((item) => item.id);
  const { data: summaries, error: summariesError } = dupeIds.length
    ? await supabase
        .from('dupe_rating_summaries')
        .select('dupe_perfume_id,rating_count,similarity_percent,longevity,sillage,value_for_money')
        .in('dupe_perfume_id', dupeIds)
    : { data: [], error: null };
  if (summariesError) throw summariesError;

  const summaryByDupe = new Map((summaries ?? []).map((item) => [item.dupe_perfume_id, item]));
  const dupesByOriginal = new Map<string, DupePerfume[]>();
  for (const item of dupes ?? []) {
    const summary = summaryByDupe.get(item.id);
    const price = item.approximate_price
      ? `${Number(item.approximate_price).toLocaleString('tr-TR')} ${item.currency_code ?? 'TRY'}`
      : 'Fiyat belirtilmedi';
    const dupe: DupePerfume = {
      id: item.id,
      brand: asBrandName(item.brands),
      name: item.name,
      price,
      ratingCount: Number(summary?.rating_count ?? 0),
      scores: summary
        ? {
            similarity: Number(summary.similarity_percent ?? 0),
            longevity: Number(summary.longevity ?? 0),
            sillage: Number(summary.sillage ?? 0),
            value: Number(summary.value_for_money ?? 0),
          }
        : emptyScores,
      imageUrl: item.image_url ?? undefined,
      bottleColor: '#26272D',
      accentColor: '#D8BD89',
      bottleVariant: 'square',
    };
    const list = dupesByOriginal.get(item.original_perfume_id) ?? [];
    list.push(dupe);
    dupesByOriginal.set(item.original_perfume_id, list);
  }

  return (originals ?? []).map((item): OriginalPerfume => ({
    id: item.id,
    sourceProductId: item.source_product_id ?? undefined,
    sourceUrl: item.source_url ?? undefined,
    brand: asBrandName(item.brands),
    name: item.name,
    family: undefined,
    year: item.release_year ?? undefined,
    concentration: item.concentration ?? 'Belirtilmedi',
    gender: ['male', 'female', 'unisex'].includes(item.gender_profile ?? '')
      ? (item.gender_profile as OriginalPerfume['gender'])
      : 'unknown',
    description: item.description ?? '',
    notesText: item.notes_raw ?? '',
    imageUrl: item.image_url ?? undefined,
    dupes: dupesByOriginal.get(item.id) ?? [],
    bottleColor: '#26272D',
    accentColor: '#D8BD89',
    bottleVariant: 'square',
  }));
}

export async function loadUserRatings(session: Session | null): Promise<Record<string, RatingValues>> {
  if (!supabase || !session) return {};
  const { data, error } = await supabase
    .from('dupe_ratings')
    .select('dupe_perfume_id,similarity_percent,longevity,sillage,value_for_money')
    .eq('user_id', session.user.id);
  if (error) throw error;
  return Object.fromEntries(
    (data ?? []).map((item) => [
      item.dupe_perfume_id,
      {
        similarity: item.similarity_percent,
        longevity: item.longevity,
        sillage: item.sillage,
        value: item.value_for_money,
      },
    ]),
  );
}

export async function saveUserRating(session: Session, dupeId: string, values: RatingValues) {
  if (!supabase) throw new Error('Supabase bağlantısı yapılandırılmadı.');
  const { error } = await supabase.from('dupe_ratings').upsert(
    {
      dupe_perfume_id: dupeId,
      user_id: session.user.id,
      similarity_percent: values.similarity,
      longevity: values.longevity,
      sillage: values.sillage,
      value_for_money: values.value,
    },
    { onConflict: 'dupe_perfume_id,user_id' },
  );
  if (error) throw error;
}

export async function submitDupe(input: {
  originalId: string;
  brand: string;
  name: string;
  imageUrl?: string;
  price?: number;
}) {
  if (!supabase) throw new Error('Supabase bağlantısı yapılandırılmadı.');
  const { error } = await supabase.rpc('submit_dupe', {
    p_original_id: input.originalId,
    p_brand_name: input.brand,
    p_name: input.name,
    p_image_url: input.imageUrl || null,
    p_approximate_price: input.price ?? null,
    p_currency_code: input.price === undefined ? null : 'TRY',
  });
  if (error) throw error;
}
