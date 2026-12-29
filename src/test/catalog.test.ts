import { describe, expect, it } from 'vitest';
import { dapps, filterDapps, safeUrl } from '@/lib/catalog';
describe('Real dapp catalog',()=>{
 it('contains at least 2000 unique real source listings',()=>{expect(dapps.length).toBeGreaterThanOrEqual(2000);expect(new Set(dapps.map(d=>d.id)).size).toBe(dapps.length);expect(dapps.every(d=>d.name && safeUrl(d.url))).toBe(true);expect(dapps.some(d=>d.category==='CEX'||d.category==='Chain')).toBe(false);});
 it('searches real names without case sensitivity',()=>{const results=filterDapps(dapps,{q:'aAVE v3'});expect(results.some(d=>d.name==='Aave V3')).toBe(true);expect(filterDapps(dapps,{q:'no-such-dapp-0000'})).toHaveLength(0);});
 it('combines chain and category filters',()=>{const results=filterDapps(dapps,{chain:'Ethereum',category:'Lending'});expect(results.length).toBeGreaterThan(0);expect(results.every(d=>d.chains.includes('Ethereum')&&d.category==='Lending')).toBe(true);});
 it('orders rankings by reported TVL',()=>{const results=filterDapps(dapps,{sort:'tvl'});expect(results.every((d,i)=>i===0||d.tvl<=(results[i-1]?.tvl??0))).toBe(true);});
 it('shows only saved items in the saved view',()=>{const d=dapps[0];if(!d)throw new Error('Empty catalog');expect(filterDapps(dapps,{tab:'saved'},[d.id]).map(x=>x.id)).toEqual([d.id]);expect(filterDapps(dapps,{tab:'saved'})).toHaveLength(0);});
 it('rejects unsafe external URLs',()=>{expect(safeUrl('javascript:alert(1)')).toBe('');expect(safeUrl('https://aave.com')).toBe('https://aave.com/');});
});
