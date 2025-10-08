'use client';

import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Suggestion {
  phrase: string;
  hits: number;
}

export function SearchHero({ defaultQuery = '' }: { defaultQuery?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(defaultQuery);
  }, [defaultQuery]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/search/suggestions?term=${encodeURIComponent(query)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setSuggestions(data.suggestions ?? []);
        }
      } catch (error) {
        console.error(error);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [query]);

  const submit = async (value?: string) => {
    const nextQuery = value ?? query;
    if (!nextQuery.trim()) return;
    setLoading(true);
    router.push(`/search?q=${encodeURIComponent(nextQuery.trim())}`);
  };

  return (
    <motion.div layout className="relative rounded-2xl bg-white/90 p-6 shadow-soft dark:bg-dark-card/90">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex-1">
          <label htmlFor="dashboard-search" className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Умный поиск
          </label>
          <div className="mt-2 flex items-center gap-3">
            <Search className="hidden h-5 w-5 text-light-accent dark:text-dark-accent md:block" />
            <Input
              id="dashboard-search"
              placeholder="Например: возврат, оплата, доставка..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              className="flex-1 bg-white/80 text-lg dark:bg-slate-900/80"
            />
          </div>
        </div>
        <Button onClick={() => submit()} className="md:self-end" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Найти'}
        </Button>
      </div>
      {suggestions.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.slice(0, 5).map((suggestion) => (
            <button
              key={suggestion.phrase}
              onClick={() => submit(suggestion.phrase)}
              className="rounded-full bg-light-card px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-light-card/70 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-200"
            >
              #{suggestion.phrase}
              <Badge className="ml-2 bg-transparent text-xs text-slate-400">{suggestion.hits}</Badge>
            </button>
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}
