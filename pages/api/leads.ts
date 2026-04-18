import type { NextApiRequest, NextApiResponse } from 'next';
import { companySearch, companyEnrich, personSearch, webSearch } from '../../lib/crustdata';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { icp } = req.body;
  // 1. Match companies on firmographic filters parsed from ICP
  const companies = await companySearch({
    industry: icp.industry,
    headcount_min: icp.headcount_min ?? 50,
    limit: 25,
  });
  // 2. Enrich for funding + tech stack
  const enriched = await companyEnrich(companies.results.map((c: any) => c.domain));
  // 3. Find buying committee
  const people = await Promise.all(
    enriched.map((c: any) =>
      personSearch({ company_domain: c.domain, titles: icp.titles ?? ['VP', 'Director'] })
    )
  );
  // 4. Recent funding signals
  const signals = await webSearch(`${icp.industry} series B 2026`);
  // 5. Rank: recency, seniority, headcount trajectory
  const ranked = enriched
    .map((c: any, i: number) => ({
      ...c,
      contacts: people[i].results?.slice(0, 3) ?? [],
      score: scoreAccount(c, signals),
    }))
    .sort((a: any, b: any) => b.score - a.score);
  res.json({ accounts: ranked });
}

function scoreAccount(c: any, signals: any): number {
  const fundingBoost = signals.results?.some((s: any) => s.company === c.name) ? 20 : 0;
  const growthBoost = Math.min((c.headcount_growth_pct ?? 0) * 2, 30);
  return 50 + fundingBoost + growthBoost;
}
