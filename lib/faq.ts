import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export type FaqEntry = {
  keyword: string;
  answer: string;
};

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "") // remove punctuation
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Searches for a matching keyword in the database.
 * Returns the keyword and answer if found, otherwise null.
 * Supports partial matches (e.g., "college loc" matches "college location").
 */
export async function findFaqMatch(
  userInput: string,
): Promise<FaqEntry | null> {
  const q = normalize(userInput);
  if (!q) return null;

  // 1. Try exact match
  let { data } = await supabase
    .from("faqs") // Ensure your table name is 'faqs' or change this line
    .select("keyword, answer")
    .eq("keyword", q)
    .maybeSingle();

  if (data) return { keyword: data.keyword, answer: data.answer };

  // 2. Try partial match (keyword contains input, or input contains keyword)
  // We use ILIKE for case-insensitive matching
  ({ data } = await supabase
    .from("faqs")
    .select("keyword, answer")
    .or(`keyword.ilike.%${q}%,keyword.ilike.${q}%`)
    .limit(1)
    .maybeSingle());

  if (data) return { keyword: data.keyword, answer: data.answer };

  return null;
}