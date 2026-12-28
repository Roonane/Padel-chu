export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  const url = process.env.SUPABASE_URL || 'https://yqndquwmjwblbeeeecbh.supabase.co';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY.startsWith('sb_secret_qk_jy')
      ? process.env.SUPABASE_SERVICE_ROLE_KEY
      : 'sb_publishable_sGji7THU1QOmIulMn_n6sQ_mcNpOOO1';

  const endpoint = `${url}/rest/v1/padel_state`;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json'
  };

  try {
    if (req.method === 'GET') {
      const response = await fetch(`${endpoint}?id=eq.main&select=inscriptions`, { headers });
      if (!response.ok) {
        const detail = await response.text();
        return res.status(response.status).json({ error: 'Lecture impossible', detail });
      }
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
  } catch (error) {
    return res.status(500).json({ error: 'Erreur serveur', detail: String(error?.message || error) });
  }
}
