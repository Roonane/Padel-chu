export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = process.env.SUPABASE_URL || 'https://yqndquwmjwblbeeeecbh.supabase.co';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY && !/[^\x00-\x7F]/.test(process.env.SUPABASE_SERVICE_ROLE_KEY)
    ? process.env.SUPABASE_SERVICE_ROLE_KEY
    : 'sb_publishable_sGji7THU1QOmIulMn_n6sQ_mcNpOOO1';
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
    const alerts = [];

    for (const [date, players] of Object.entries(inscriptions)) {
      const count = Array.isArray(players) ? players.length : 0;
      if (count < 8) continue;

      const thresholds = [];
      for (let threshold = 8; threshold <= 40; threshold += 4) {
        if (count >= threshold) thresholds.push(threshold);
      }

      const parsed = date.split('-').map(Number);
      const sessionDate = new Date(parsed[0], parsed[1] - 1, parsed[2]);
      const dateLabel = sessionDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      alerts.push({
        date,
        dateLabel,
        playersCount: count,
        reachedThresholds: thresholds,
        message: `Padel Shot — ${dateLabel} : ${count} joueur(s) inscrit(s). Prochaine session à 10h–11h30.`,
        adminPhone,
        smsLink: `sms://${adminPhone}&body=${encodeURIComponent(`Padel Shot — ${dateLabel} : ${count} joueur(s) inscrit(s).`)}`
      });
    }

    alerts.sort((a, b) => a.date.localeCompare(b.date));

    return res.status(200).json({
      checkedAt: new Date().toISOString(),
      adminPhone,
      alerts
    });
  } catch (error) {
    return res.status(500).json({ error: 'Erreur serveur', detail: String(error?.message || error) });
  }
}
