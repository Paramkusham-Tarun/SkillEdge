/** Fires a payload to a Google Sheets Apps Script webhook URL. */
export async function fireWebhook(
  key: 'leads' | 'Core' | 'Premium' | 'Ultimate',
  payload: Record<string, unknown>
): Promise<void> {
  const urlMap: Record<string, string> = {
    leads:    import.meta.env.VITE_WEBHOOK_LEADS   ?? '',
    Core:     import.meta.env.VITE_WEBHOOK_CORE    ?? '',
    Premium:  import.meta.env.VITE_WEBHOOK_PREMIUM ?? '',
    Ultimate: import.meta.env.VITE_WEBHOOK_ULTIMATE ?? '',
  };

  const url = urlMap[key];
  const enriched = { ...payload, timestamp: new Date().toISOString(), source: 'SkillEdge-LMS' };

  if (import.meta.env.VITE_DEBUG_WEBHOOKS === 'true') {
    console.log('[SkillEdge Webhook →]', key, enriched);
  }

  if (!url || url.includes('REPLACE_ME')) return;

  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enriched),
      mode: 'no-cors', // Apps Script does not return CORS headers
    });
  } catch {
    // Webhook failures are non-fatal
  }
}
