import snapshot from '@/data/protocols.json';

export interface Dapp {
  id: string; name: string; slug: string; url: string; description: string;
  category: string; chains: string[]; tvl: number; change: number | null;
  listedAt: number; logo: string;
}
export const dapps: Dapp[] = snapshot;
export interface CatalogFilters { q?: string; category?: string; chain?: string; sort?: string; view?: string; page?: number; tab?: string }
export const pageSize = 12;
export function filterDapps(items: Dapp[], filters: CatalogFilters, saved: string[] = []) {
  const query = (filters.q ?? '').trim().toLowerCase();
  const result = items.filter(d => (!query || `${d.name} ${d.description} ${d.category} ${d.chains.join(' ')}`.toLowerCase().includes(query)) &&
    (!filters.category || d.category === filters.category) && (!filters.chain || d.chains.includes(filters.chain)) &&
    (filters.tab !== 'saved' || saved.includes(d.id)));
  return result.sort((a,b) => filters.sort === 'name' ? a.name.localeCompare(b.name) : filters.sort === 'new' ? b.listedAt - a.listedAt : filters.sort === 'growth' ? (b.change ?? -Infinity) - (a.change ?? -Infinity) : b.tvl - a.tvl);
}
export function money(value: number) {
  if (!value) return '—';
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}
export function safeUrl(value: string) { try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } }
export const categories = [...new Set(dapps.map(d => d.category))].sort();
export const chains = [...new Set(dapps.flatMap(d => d.chains))].sort();
