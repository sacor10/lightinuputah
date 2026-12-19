const AI_ASSISTANTS = [
  { host: 'chatgpt.com', name: 'chatgpt' },
  { host: 'chat.openai.com', name: 'chatgpt' },
  { host: 'perplexity.ai', name: 'perplexity' },
  { host: 'claude.ai', name: 'claude' },
  { host: 'gemini.google.com', name: 'gemini' },
  { host: 'copilot.microsoft.com', name: 'copilot' },
  { host: 'grok.com', name: 'grok' },
] as const;

const AI_SESSION_KEY = 'ai_assistant_source';

export const detectAiAssistantSource = (): { host: string; name: string } | null => {
  if (typeof window === 'undefined') return null;

  const ref = (document.referrer || '').toLowerCase();
  const params = new URLSearchParams(window.location.search || '');
  const utmSource = (params.get('utm_source') || '').toLowerCase();

  for (const entry of AI_ASSISTANTS) {
    if (
      ref.includes(entry.host) ||
      utmSource.includes(entry.host) ||
      utmSource === entry.name
    ) {
      try {
        window.sessionStorage.setItem(AI_SESSION_KEY, entry.name);
      } catch {
        // sessionStorage unavailable
      }
      return { host: entry.host, name: entry.name };
    }
  }

  try {
    const existing = window.sessionStorage.getItem(AI_SESSION_KEY);
    if (existing) {
      const matched = AI_ASSISTANTS.find((a) => a.name === existing);
      return { host: matched ? matched.host : existing, name: existing };
    }
  } catch {
    // sessionStorage unavailable
  }

  return null;
};

export const trackLeadSubmission = (leadSource = 'contact_form'): void => {
  if (typeof window === 'undefined') return;

  if (typeof window.trackLead === 'function') {
    window.trackLead(leadSource);
    return;
  }

  const aiSource = detectAiAssistantSource();
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      currency: 'USD',
      value: 1,
      lead_source: leadSource,
      ...(aiSource ? { ai_assistant: aiSource.name, channel_group: 'AI Assistants' } : {}),
    });
  }
};

export const trackServiceSelect = (category: string): void => {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'select_content', {
    content_type: 'service_category',
    item_id: category,
  });
};
