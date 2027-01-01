export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = process.env.SUPABASE_URL || 'https://yqndquwmjwblbeeeecbh.supabase.co';
  const supabaseKey = 'sb_publishable_sGji7THU1QOmIulMn_n6sQ_mcNpOOO1';
  const adminPhone = process.env.ADMIN_PHONE || '0695736708';

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/padel_state?id=eq.main&select=inscriptions`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      }
    });

    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({ error: 'Impossible de lire les inscriptions', detail });
    }

    const rows = await response.json();
    const inscriptions = rows[0]?.inscriptions || {};
    const sent = inscriptions.__sentNotifications || {};
    const alerts = [];

    for (const [date, players] of Object.entries(inscriptions)) {
      if (date === '__sentNotifications' || !Array.isArray(players)) continue;

      const count = players.length;
      if (count < 8 || sent[date]) continue;

      const parsed = date.split('-').map(Number);
      const sessionDate = new Date(parsed[0], parsed[1] - 1, parsed[2]);
      const dateLabel = sessionDate.toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });

      sent[date] = true;
      alerts.push({
        date,
        dateLabel,
        threshold: 8,
        playersCount: count,
        message: `Padel Shot — ${dateLabel} : 8 joueurs atteints avec ${count} joueur(s) inscrit(s).`,
        adminPhone
      });
    }

    inscriptions.__sentNotifications = sent;

    const save = await fetch(`${supabaseUrl}/rest/v1/padel_state?id=eq.main`, {
      method: 'PATCH',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ inscriptions })
    });

    if (!save.ok) {
      const detail = await save.text();
      return res.status(save.status).json({ error: 'Impossible de mémoriser les notifications', detail });
    }

    return res.status(200).json({
      checkedAt: new Date().toISOString(),
      adminPhone,
      alerts
    });
  } catch (error) {
    return res.status(500).json({ error: 'Erreur serveur', detail: String(error?.message || error) });
  }
}
