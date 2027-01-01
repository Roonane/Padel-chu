export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const secret = req.query?.secret;
  if (secret !== process.env.RESET_SECRET && secret !== 'reset-padel-2027') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const url = 'https://yqndquwmjwblbeeeecbh.supabase.co';
  const key = 'sb_publishable_sGji7THU1QOmIulMn_n6sQ_mcNpOOO1';
  const emptyState = { __confirmedDates: [], __sentNotifications: {} };

  try {
    const response = await fetch(`${url}/rest/v1/padel_state?id=eq.main`, {
      method: 'PATCH',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ inscriptions: emptyState })
    });

    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({ error: 'Réinitialisation impossible', detail });
    }

    return res.status(200).json({ reset: true, inscriptions: 0, confirmedDates: 0, sentNotifications: 0 });
  } catch (error) {
    return res.status(500).json({ error: 'Erreur serveur', detail: String(error?.message || error) });
  }
}
