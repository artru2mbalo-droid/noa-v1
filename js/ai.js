/**
 * Narong Online Academy V7.1 — Multi-Provider AI Adapter
 * Supports ALL models from Google Gemini and OpenAI (ChatGPT) via live model listing or custom model ID.
 * Falls back gracefully to local content/dictionary when no API key is configured.
 */
window.NOA_AI = (function () {
  const PRESET_MODELS = {
    gemini: [
      'gemini-3.8-flash',
      'gemini-2.5-flash',
      'gemini-2.5-pro',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite'
    ],
    openai: [
      'gpt-4o-mini',
      'gpt-4o',
      'gpt-4.1',
      'gpt-4.1-mini',
      'gpt-4.1-nano',
      'o4-mini',
      'o3-mini',
      'o1'
    ]
  };

  function getActiveConfig(override) {
    const s = window.NOA_STORE ? window.NOA_STORE.getSettings() : {};
    const cfg = Object.assign({
      aiProvider: s.aiProvider || 'gemini',
      geminiKey: s.geminiKey || '',
      geminiModel: s.geminiModel || 'gemini-3.8-flash',
      openaiKey: s.openaiKey || '',
      openaiModel: s.openaiModel || 'gpt-4o-mini'
    }, override || {});
    return cfg;
  }

  function hasConfiguredProvider(override) {
    const cfg = getActiveConfig(override);
    if (cfg.aiProvider === 'none') return false;
    return Boolean(cfg.geminiKey || cfg.openaiKey);
  }

  async function listModels(provider, apiKey) {
    const key = String(apiKey || '').trim();
    if (!key) throw new Error('กรุณากรอก API Key ก่อนดึงรายชื่อโมเดล');

    if (provider === 'gemini') {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`);
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data?.error?.message || `Gemini API Error (${res.status})`);
      }
      const models = (data.models || [])
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, ''))
        .filter(Boolean)
        .sort();
      return models;
    }

    if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${key}` }
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data?.error?.message || `OpenAI API Error (${res.status})`);
      }
      const exclude = /(audio|realtime|tts|whisper|transcribe|embedding|moderation|dall-e|image|babbage|davinci|sora)/i;
      const models = (data.data || [])
        .map(m => String(m.id || ''))
        .filter(id => /^(gpt-|o1|o3|o4|chatgpt-)/i.test(id) && !exclude.test(id))
        .sort();
      return models;
    }

    throw new Error('ไม่รองรับผู้ให้บริการนี้: ' + provider);
  }

  async function callGemini(prompt, apiKey, model) {
    const cleanModel = String(model || 'gemini-3.8-flash').trim().replace(/^models\//, '');
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data?.error?.message || `Gemini Error (${res.status})`);
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini ไม่ส่งข้อความตอบกลับ');
    return String(text).trim();
  }

  async function callOpenAI(prompt, apiKey, model) {
    const cleanModel = String(model || 'gpt-4o-mini').trim();
    const isReasoning = /^(o1|o3|o4)/i.test(cleanModel);
    const payload = {
      model: cleanModel,
      messages: [{ role: 'user', content: prompt }]
    };
    if (!isReasoning) {
      payload.temperature = 0.4;
    }
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data?.error?.message || `OpenAI Error (${res.status})`);
    }
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('OpenAI ไม่ส่งข้อความตอบกลับ');
    return String(text).trim();
  }

  function isTransientError(errMsg) {
    return /(high demand|overloaded|temporar|try again later|rate limit|quota|resource_exhausted|unavailable|503|429|500|502|504)/i.test(String(errMsg || ''));
  }

  function buildCandidateChain(cfg) {
    const chain = [];
    const pushUnique = (provider, model, apiKey) => {
      if (!apiKey || !model) return;
      const cleanModel = String(model).trim().replace(/^models\//, '');
      if (!chain.some(c => c.provider === provider && c.model === cleanModel)) {
        chain.push({ provider, model: cleanModel, apiKey });
      }
    };

    if (cfg.aiProvider === 'openai') {
      pushUnique('openai', cfg.openaiModel, cfg.openaiKey);
      ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'].forEach(m => pushUnique('openai', m, cfg.openaiKey));
      pushUnique('gemini', cfg.geminiModel, cfg.geminiKey);
      ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'].forEach(m => pushUnique('gemini', m, cfg.geminiKey));
    } else {
      pushUnique('gemini', cfg.geminiModel, cfg.geminiKey);
      ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-3.8-flash'].forEach(m => pushUnique('gemini', m, cfg.geminiKey));
      pushUnique('openai', cfg.openaiModel, cfg.openaiKey);
      ['gpt-4o-mini', 'gpt-4o'].forEach(m => pushUnique('openai', m, cfg.openaiKey));
    }
    return chain;
  }

  async function generateText(prompt, override) {
    const cfg = getActiveConfig(override);
    if (cfg.aiProvider === 'none') {
      throw new Error('AI API ถูกปิดใช้งาน');
    }

    const candidates = buildCandidateChain(cfg);
    if (!candidates.length) {
      throw new Error('ยังไม่ได้ตั้งค่า API Key');
    }

    let lastErr = null;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      try {
        if (c.provider === 'openai') {
          return await callOpenAI(prompt, c.apiKey, c.model);
        }
        return await callGemini(prompt, c.apiKey, c.model);
      } catch (err) {
        lastErr = err;
        // Stop immediately on auth/key errors unless another provider exists
        if (!isTransientError(err.message) && candidates.every(x => x.provider === c.provider)) {
          throw err;
        }
      }
    }
    throw lastErr || new Error('ไม่สามารถเชื่อมต่อ AI API ได้ในขณะนี้');
  }

  async function testConnection(override) {
    const cfg = getActiveConfig(override);
    const provider = cfg.aiProvider === 'openai' ? 'openai' : 'gemini';
    const model = provider === 'openai' ? cfg.openaiModel : cfg.geminiModel;
    try {
      const reply = await generateText('Reply with strictly: OK', cfg);
      return { ok: true, provider, model, reply };
    } catch (err) {
      return { ok: false, provider, model, error: err.message || String(err) };
    }
  }

  return {
    PRESET_MODELS,
    getActiveConfig,
    hasConfiguredProvider,
    listModels,
    generateText,
    testConnection
  };
})();
