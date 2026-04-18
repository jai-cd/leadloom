import { useState } from 'react';

export default function Home() {
  const [icp, setIcp] = useState('');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    const parsed = parseIcp(icp);
    const r = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ icp: parsed }),
    });
    const data = await r.json();
    setAccounts(data.accounts);
    setLoading(false);
  }

  return (
    <div style={{ padding: 40, fontFamily: 'system-ui' }}>
      <h1>LeadLoom</h1>
      <textarea value={icp} onChange={(e) => setIcp(e.target.value)} rows={4} cols={60}
        placeholder="Series B+ fintechs hiring sales, 100-500 headcount, US+EU" />
      <br />
      <button onClick={run} disabled={loading}>{loading ? 'Finding leads...' : 'Go'}</button>
      <AccountsTable accounts={accounts} />
    </div>
  );
}

function parseIcp(text: string) {
  // naive: look for keywords
  const headcount = text.match(/(\d+)-(\d+)\s*headcount/i);
  return {
    industry: (text.match(/fintech|saas|healthcare|retail/i) ?? ['saas'])[0],
    headcount_min: headcount ? parseInt(headcount[1]) : 50,
    titles: text.match(/vp|director|head of/gi) ?? ['VP', 'Director'],
  };
}

function AccountsTable({ accounts }: { accounts: any[] }) {
  return (
    <table>
      <thead><tr><th>Company</th><th>Score</th><th>Contacts</th></tr></thead>
      <tbody>
        {accounts.map((a, i) => (
          <tr key={i}><td>{a.name}</td><td>{a.score}</td><td>{a.contacts.length}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
