export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return res.status(503).json({ error: 'Base de données non configurée' });
  }

  const endpoint = `${url}/rest/v1/padel_state`;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json'
  };

  if (req.method === 'GET') {
    const response = await fetch(`${endpoint}?id=eq.main&select=inscriptions`, { headers });
    if (!response.ok) return res.status(response.status).json({ error: 'Lecture impossible' });
    const rows = await response.json();
    return res.status(200).json(rows[0]?.inscriptions || {});
  }

  if (req.method === 'POST') {
    const inscriptions = req.body?.inscriptions;
    if (!inscriptions || typeof inscriptions !== 'object') {
      return res.status(400).json({ error: 'Données invalides' });
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{ id: 'main', inscriptions }])
    });

    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({ error: 'Sauvegarde impossible', detail });
    }

    return res.status(200).json({ saved: true });
  }

  return res.status(405).json({ error: 'Méthode non autorisée' });
}
