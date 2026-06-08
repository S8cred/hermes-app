/**
 * Hermes Chat App — app.js
 * Full standalone chat application logic
 */

/* ════════════════════════════════════════════
   1. CONSTANTS & HERMES DEMO RESPONSES
════════════════════════════════════════════ */

const STORAGE_KEY = 'hermes_conversations';
const SETTINGS_KEY = 'hermes_settings';

const HERMES_RESPONSES = [
  `By the wings of Olympus! A fine question. Let me illuminate your path with swiftness and clarity.\n\n**Here is what I know:** The cosmos is vast and my knowledge swift — what you seek is within reach. Allow me to guide you further if you have a more specific inquiry.`,
  `*Adjusts golden sandals thoughtfully*\n\nAh, a seeker of wisdom approaches! I, Hermes, messenger of the divine, shall carry your query to the very gates of understanding.\n\n**Consider this:** Every great journey begins with a single question, and yours is most worthy. What aspect shall we explore together?`,
  `Swift as mercury, here is my response:\n\n**The divine perspective:** From my vantage atop Olympus, I can see that this matter has many facets. Let us examine them together.\n\n1. The first truth is always the simplest\n2. Complexity arises from layers of meaning\n3. Wisdom lies in knowing which layer to explore\n\nWhat layer calls to you?`,
  `*A gentle breeze stirs as Hermes materializes*\n\nGreetings, mortal! Your words have reached me across the cosmic ether. I find your question most intriguing.\n\nI would suggest we approach this as follows — with the **precision of a divine message** and the **clarity of Olympian insight**. Tell me more about what you truly seek.`,
  `By the Caduceus! An excellent matter to ponder.\n\nAs the divine messenger, I have traversed the realms of gods and mortals alike. In all my journeys, I have found that **the best answers often lead to better questions**.\n\nPerhaps you could elaborate? I am swift to help, but even a god benefits from precision.`,
  `*Wings shimmer with golden light*\n\nI have carried messages between realms since time immemorial. Your inquiry is noted and I shall respond with appropriate swiftness.\n\n**The essence of what you ask:** This is a matter worthy of careful consideration. Let me be both swift and thorough — as befits the messenger of the gods.\n\nIs there a specific direction you'd like to explore?`,
];

let hermesResponseIndex = 0;

function getHermesResponse(userMessage) {
  // Simple keyword matching for demo mode
  const msg = userMessage.toLowerCase();
  if (msg.includes('hello') || msg.includes('hi') || msg.includes('greet')) {
    return `*A radiant figure in golden sandals appears*\n\nGreetings! I am **Hermes**, messenger of the Olympian gods, guide of souls, and patron of travelers, thieves, and eloquence.\n\nI stand ready to serve you with the swiftness of wind and the wisdom of ages. What brings you to seek my counsel today?`;
  }
  if (msg.includes('who are you') || msg.includes('what are you')) {
    return `I am **Hermes** — in ancient Greek mythology, the Olympian god who served as the divine messenger, guide of souls, and patron of travelers, commerce, and language.\n\nIn this realm, I exist as your AI companion: swift, knowledgeable, and ever at your service.\n\n**My domains:**\n- 🏛️ Knowledge and wisdom\n- ✉️ Communication and clarity\n- 🔮 Creative exploration\n- ⚡ Swift, accurate answers\n\nWhat shall we explore together?`;
  }
  if (msg.includes('myth') || msg.includes('greek') || msg.includes('olympus')) {
    return `Ah, you invoke my very origins!\n\n**Greek Mythology** is a vast tapestry of divine drama. As Hermes, I am particularly fond of my own stories:\n\n- I was born at dawn and by nightfall had **invented the lyre** from a tortoise shell\n- I **stole Apollo's cattle** as an infant (we later made peace — he gave me the caduceus)\n- I served as **psychopomp** — guide of souls to the underworld\n- I wore **winged sandals** (*talaria*) to fly between realms\n\nWhat aspect of myth shall we explore? The gods, the heroes, the monsters, or the great epics?`;
  }
  if (msg.includes('story') || msg.includes('write') || msg.includes('epic')) {
    return `*The golden quill appears in my hand*\n\nA tale! How delightful. Let me craft something worthy of Olympus:\n\n---\n\n**The Messenger's Gift**\n\nIn the age when gods still walked among mortals, there came a traveler to the crossroads at the edge of the world. She had journeyed three days without rest, her sandals worn through, her heart heavy with an unanswerable question.\n\nAt the crossroads stood a figure in a broad-brimmed hat, golden wings at his heels, a serpent-twined staff in hand.\n\n*"You seek an answer,"* said Hermes, for he always knew.\n\n*"I seek many,"* she replied.\n\nHe smiled — the smile of one who has carried every message ever sent between heaven and earth. *"Then you are already wiser than most. Come, walk with me. The answer to many questions is the journey itself."*\n\n---\n\nShall I continue, or craft a tale of your own design?`;
  }
  // Default cycling response
  const response = HERMES_RESPONSES[hermesResponseIndex % HERMES_RESPONSES.length];
  hermesResponseIndex++;
  return response;
}

/* ════════════════════════════════════════════
   2. STATE
════════════════════════════════════════════ */

let state = {
  conversations: [],      // { id, title, messages: [], createdAt, updatedAt }
  activeConvoId: null,
  isGenerating: false,
  settings: {
    systemPrompt: `You are Hermes, the divine messenger of the gods. You are swift, eloquent, and wise. You speak with clarity and a touch of ancient grace — helpful, insightful, and occasionally witty. You assist the user with any task, drawing upon boundless knowledge while maintaining the dignified bearing of an Olympian.`,
    accent: 'gold',
    fontSize: 'md',
    apiEndpoint: '',
    apiKey: '',
    modelName: 'gpt-4o',
  },
};

/* ════════════════════════════════════════════
   3. PERSISTENCE
════════════════════════════════════════════ */

function saveConversations() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.conversations)); } catch(e) {}
}
function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state.conversations = JSON.parse(raw);
  } catch(e) { state.conversations = []; }
}
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)); } catch(e) {}
}
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) state.settings = { ...state.settings, ...JSON.parse(raw) };
  } catch(e) {}
}

/* ════════════════════════════════════════════
   4. CONVERSATION MANAGEMENT
════════════════════════════════════════════ */

function createConversation(firstMessage) {
  const id = `c_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
  const title = firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '…' : '');
  const convo = {
    id,
    title,
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  state.conversations.unshift(convo);
  return convo;
}

function getActiveConvo() {
  return state.conversations.find(c => c.id === state.activeConvoId) || null;
}

function setActiveConvo(id) {
  state.activeConvoId = id;
  renderSidebarList();
  renderMessages();
  const convo = getActiveConvo();
  document.getElementById('topbar-title').textContent = convo ? convo.title : 'New Conversation';
  if (window.innerWidth <= 680) {
    document.getElementById('sidebar').classList.add('collapsed');
  }
}

function deleteConversation(id) {
  state.conversations = state.conversations.filter(c => c.id !== id);
  if (state.activeConvoId === id) {
    state.activeConvoId = state.conversations[0]?.id || null;
  }
  saveConversations();
  renderSidebarList();
  renderMessages();
  const convo = getActiveConvo();
  document.getElementById('topbar-title').textContent = convo ? convo.title : 'New Conversation';
}

/* ════════════════════════════════════════════
   5. MARKDOWN RENDERER (lightweight)
════════════════════════════════════════════ */

function renderMarkdown(text) {
  let html = escapeHtml(text);

  // Code blocks (``` ... ```)
  html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre><code class="lang-${lang}">${code.trim()}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Italic (but not the caduceus asterisks in our prose)
  html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

  // Headings
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr style="border:none;border-top:1px solid var(--border-mid);margin:12px 0;">');

  // Unordered lists
  html = html.replace(/^[-*] (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');

  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Blockquotes
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Paragraph breaks (double newline → <p>)
  html = html
    .split(/\n\n+/)
    .map(block => {
      block = block.trim();
      if (!block) return '';
      if (/^<(h[1-6]|ul|ol|pre|blockquote|hr)/.test(block)) return block;
      // single newlines within paragraphs → <br>
      return '<p>' + block.replace(/\n/g, '<br>') + '</p>';
    })
    .join('\n');

  return html;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ════════════════════════════════════════════
   6. RENDER FUNCTIONS
════════════════════════════════════════════ */

function renderSidebarList() {
  const list = document.getElementById('conversation-list');
  const search = document.getElementById('search-input').value.toLowerCase();

  const filtered = state.conversations.filter(c =>
    !search || c.title.toLowerCase().includes(search)
  );

  if (filtered.length === 0) {
    list.innerHTML = `<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:0.8rem;">
      ${search ? 'No conversations found' : 'No conversations yet'}
    </div>`;
    return;
  }

  list.innerHTML = filtered.map(c => {
    const lastMsg = c.messages[c.messages.length - 1];
    const preview = lastMsg ? lastMsg.content.replace(/[*_`#]/g, '').slice(0, 40) : 'Empty conversation';
    const timeStr = formatTime(c.updatedAt);
    const isActive = c.id === state.activeConvoId;
    return `
      <div class="convo-item${isActive ? ' active' : ''}" data-id="${c.id}" role="button" tabindex="0">
        <div class="convo-item-icon">💬</div>
        <div class="convo-item-body">
          <div class="convo-item-title">${escapeHtml(c.title)}</div>
          <div class="convo-item-preview">${escapeHtml(preview)}</div>
        </div>
        <div class="convo-item-time">${timeStr}</div>
        <button class="convo-item-delete" data-id="${c.id}" title="Delete" onclick="event.stopPropagation(); deleteConversation('${c.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>
    `;
  }).join('');

  // Attach click handlers
  list.querySelectorAll('.convo-item').forEach(el => {
    el.addEventListener('click', () => setActiveConvo(el.dataset.id));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') setActiveConvo(el.dataset.id);
    });
  });
}

function renderMessages() {
  const convo = getActiveConvo();
  const welcomeScreen = document.getElementById('welcome-screen');
  const messagesList = document.getElementById('messages-list');

  if (!convo || convo.messages.length === 0) {
    welcomeScreen.style.display = 'flex';
    messagesList.innerHTML = '';
    return;
  }

  welcomeScreen.style.display = 'none';

  messagesList.innerHTML = convo.messages.map(msg => buildMessageHtml(msg)).join('');

  // Scroll to bottom
  setTimeout(() => {
    const container = document.getElementById('messages-container');
    container.scrollTop = container.scrollHeight;
  }, 50);
}

function buildMessageHtml(msg) {
  const isUser = msg.role === 'user';
  const avatarLabel = isUser ? 'U' : 'H';
  const avatarClass = isUser ? '' : '';
  const timeStr = formatTime(msg.timestamp);
  const contentHtml = isUser
    ? escapeHtml(msg.content).replace(/\n/g, '<br>')
    : renderMarkdown(msg.content);

  return `
    <div class="message-row ${isUser ? 'user' : 'hermes'}" data-id="${msg.id}">
      <div class="message-bubble-wrap">
        <div class="message-avatar">${avatarLabel}</div>
        <div class="message-content">
          <div class="message-bubble">${contentHtml}</div>
          <div class="message-time">${timeStr}</div>
        </div>
      </div>
    </div>
  `;
}

function appendMessage(msg) {
  const list = document.getElementById('messages-list');
  const welcomeScreen = document.getElementById('welcome-screen');
  welcomeScreen.style.display = 'none';

  const el = document.createElement('div');
  el.innerHTML = buildMessageHtml(msg);
  list.appendChild(el.firstElementChild);

  setTimeout(() => {
    const container = document.getElementById('messages-container');
    container.scrollTop = container.scrollHeight;
  }, 50);
}

function showTypingIndicator() {
  const list = document.getElementById('messages-list');
  const welcomeScreen = document.getElementById('welcome-screen');
  welcomeScreen.style.display = 'none';

  const el = document.createElement('div');
  el.id = 'typing-indicator';
  el.className = 'message-row hermes typing-indicator';
  el.innerHTML = `
    <div class="message-bubble-wrap">
      <div class="message-avatar">H</div>
      <div class="message-content">
        <div class="message-bubble">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>
  `;
  list.appendChild(el);

  setTimeout(() => {
    const container = document.getElementById('messages-container');
    container.scrollTop = container.scrollHeight;
  }, 50);
}

function removeTypingIndicator() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

/* ════════════════════════════════════════════
   7. SEND MESSAGE LOGIC
════════════════════════════════════════════ */

async function sendMessage(text) {
  if (!text.trim() || state.isGenerating) return;

  // Create conversation if needed
  if (!state.activeConvoId) {
    const convo = createConversation(text);
    state.activeConvoId = convo.id;
    document.getElementById('topbar-title').textContent = convo.title;
  }

  const convo = getActiveConvo();
  if (!convo) return;

  // Add user message
  const userMsg = {
    id: `m_${Date.now()}`,
    role: 'user',
    content: text,
    timestamp: Date.now(),
  };
  convo.messages.push(userMsg);
  convo.updatedAt = Date.now();
  appendMessage(userMsg);
  saveConversations();
  renderSidebarList();

  // Clear input
  const input = document.getElementById('chat-input');
  input.value = '';
  input.style.height = 'auto';
  updateSendButton();
  updateCharCount();

  // Show typing
  state.isGenerating = true;
  showTypingIndicator();

  // Generate response
  let responseText;
  try {
    const { apiEndpoint, apiKey, modelName } = state.settings;
    if (apiEndpoint && apiKey) {
      responseText = await callOpenAICompatibleAPI(convo.messages, { apiEndpoint, apiKey, modelName });
    } else {
      // Demo mode: simulate a delay
      await delay(800 + Math.random() * 1200);
      responseText = getHermesResponse(text);
    }
  } catch (err) {
    responseText = `*The divine signal was disrupted…*\n\n**Error:** ${err.message}\n\nPlease check your API settings or try again.`;
  }

  removeTypingIndicator();
  state.isGenerating = false;

  // Add Hermes response
  const hermesMsg = {
    id: `m_${Date.now()}`,
    role: 'assistant',
    content: responseText,
    timestamp: Date.now(),
  };
  convo.messages.push(hermesMsg);
  convo.updatedAt = Date.now();
  appendMessage(hermesMsg);
  saveConversations();
  renderSidebarList();
}

async function callOpenAICompatibleAPI(messages, { apiEndpoint, apiKey, modelName }) {
  const systemPrompt = state.settings.systemPrompt;
  const payload = {
    model: modelName || 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
    ],
    stream: false,
  };

  const res = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API error ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '(No response)';
}

/* ════════════════════════════════════════════
   8. UI HELPERS
════════════════════════════════════════════ */

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function formatTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diff = now - d;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff/60_000)}m ago`;
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function updateSendButton() {
  const input = document.getElementById('chat-input');
  const btn = document.getElementById('btn-send');
  btn.disabled = !input.value.trim() || state.isGenerating;
}

function updateCharCount() {
  const input = document.getElementById('chat-input');
  const countEl = document.getElementById('char-count');
  const len = input.value.length;
  countEl.textContent = len > 0 ? `${len}/8000` : '';
}

function autoResizeTextarea(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 200) + 'px';
}

function showToast(message, duration = 2500) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ════════════════════════════════════════════
   9. SETTINGS
════════════════════════════════════════════ */

function openSettings() {
  const modal = document.getElementById('settings-modal');
  modal.classList.add('open');
  modal.removeAttribute('aria-hidden');

  // Populate fields
  document.getElementById('system-prompt-input').value = state.settings.systemPrompt;
  document.getElementById('api-endpoint').value = state.settings.apiEndpoint;
  document.getElementById('api-key').value = state.settings.apiKey;
  document.getElementById('model-name').value = state.settings.modelName;

  // Accent swatches
  document.querySelectorAll('.swatch').forEach(s => {
    s.classList.toggle('active', s.dataset.color === state.settings.accent);
  });

  // Font size
  document.getElementById('font-sm').classList.toggle('active', state.settings.fontSize === 'sm');
  document.getElementById('font-md').classList.toggle('active', state.settings.fontSize === 'md');
  document.getElementById('font-lg').classList.toggle('active', state.settings.fontSize === 'lg');
}

function closeSettings() {
  const modal = document.getElementById('settings-modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function saveSettings() {
  state.settings.systemPrompt = document.getElementById('system-prompt-input').value;
  state.settings.apiEndpoint = document.getElementById('api-endpoint').value.trim();
  state.settings.apiKey = document.getElementById('api-key').value.trim();
  state.settings.modelName = document.getElementById('model-name').value.trim();
  applySettings();
  saveSettings_();
  closeSettings();
  showToast('✓ Settings saved');
}

function saveSettings_() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)); } catch(e) {}
}

function applySettings() {
  document.documentElement.dataset.accent = state.settings.accent;
  document.documentElement.dataset.fontSize = state.settings.fontSize;
}

/* ════════════════════════════════════════════
   10. BACKGROUND CANVAS (Star Field)
════════════════════════════════════════════ */

function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, stars, constellationLines;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    initStars();
  }

  function initStars() {
    stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.2,
      opacity: Math.random() * 0.6 + 0.1,
      speed: Math.random() * 0.15 + 0.05,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    // Build constellation lines between nearby stars
    constellationLines = [];
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const dx = stars[i].x - stars[j].x;
        const dy = stars[i].y - stars[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 130 && Math.random() < 0.08) {
          constellationLines.push([i, j, dist]);
        }
      }
    }
  }

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    frame++;

    // Constellation lines
    for (const [i, j, dist] of constellationLines) {
      const alpha = (1 - dist / 130) * 0.08;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(212,168,67,${alpha})`;
      ctx.lineWidth = 0.5;
      ctx.moveTo(stars[i].x, stars[i].y);
      ctx.lineTo(stars[j].x, stars[j].y);
      ctx.stroke();
    }

    // Stars
    for (const s of stars) {
      const twinkle = Math.sin(frame * s.speed * 0.05 + s.twinkleOffset) * 0.3;
      const alpha = Math.max(0.05, s.opacity + twinkle);

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240,210,120,${alpha})`;
      ctx.fill();

      // Glow for larger stars
      if (s.r > 1) {
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        grad.addColorStop(0, `rgba(240,200,80,${alpha * 0.3})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* ════════════════════════════════════════════
   11. EXPORT
════════════════════════════════════════════ */

function exportChat() {
  const convo = getActiveConvo();
  if (!convo || convo.messages.length === 0) {
    showToast('No conversation to export');
    return;
  }
  const text = convo.messages.map(m => {
    const role = m.role === 'user' ? 'You' : 'Hermes';
    const time = new Date(m.timestamp).toLocaleString();
    return `[${role} — ${time}]\n${m.content}`;
  }).join('\n\n' + '─'.repeat(40) + '\n\n');

  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hermes-chat-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('✓ Chat exported');
}

/* ════════════════════════════════════════════
   12. EVENT WIRING
════════════════════════════════════════════ */

function wireEvents() {
  // Send button
  document.getElementById('btn-send').addEventListener('click', () => {
    sendMessage(document.getElementById('chat-input').value);
  });

  // Textarea: auto-resize + enter to send
  const input = document.getElementById('chat-input');
  input.addEventListener('input', () => {
    autoResizeTextarea(input);
    updateSendButton();
    updateCharCount();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input.value);
    }
  });

  // New chat
  document.getElementById('btn-new-chat').addEventListener('click', () => {
    state.activeConvoId = null;
    renderSidebarList();
    renderMessages();
    document.getElementById('topbar-title').textContent = 'New Conversation';
    if (window.innerWidth <= 680) {
      document.getElementById('sidebar').classList.add('collapsed');
    } else {
      input.focus();
    }
  });

  // Toggle sidebar
  document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
  });

  // Close sidebar
  document.getElementById('btn-close-sidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('collapsed');
  });

  // Sidebar backdrop click (close sidebar when clicking outside on mobile)
  document.getElementById('sidebar-backdrop').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('collapsed');
  });

  // Clear current chat
  document.getElementById('btn-clear').addEventListener('click', () => {
    const convo = getActiveConvo();
    if (!convo) return;
    convo.messages = [];
    convo.updatedAt = Date.now();
    saveConversations();
    renderMessages();
    renderSidebarList();
    showToast('Conversation cleared');
  });

  // Search
  document.getElementById('search-input').addEventListener('input', renderSidebarList);

  // Settings open/close
  document.getElementById('btn-settings').addEventListener('click', openSettings);
  document.getElementById('btn-close-settings').addEventListener('click', closeSettings);
  document.getElementById('btn-save-settings').addEventListener('click', saveSettings);
  document.getElementById('settings-modal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeSettings();
  });

  // Color swatches
  document.querySelectorAll('.swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      state.settings.accent = btn.dataset.color;
      document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      applySettings();
    });
  });

  // Font size
  document.getElementById('font-sm').addEventListener('click', () => setFontSize('sm'));
  document.getElementById('font-md').addEventListener('click', () => setFontSize('md'));
  document.getElementById('font-lg').addEventListener('click', () => setFontSize('lg'));

  function setFontSize(size) {
    state.settings.fontSize = size;
    document.getElementById('font-sm').classList.toggle('active', size === 'sm');
    document.getElementById('font-md').classList.toggle('active', size === 'md');
    document.getElementById('font-lg').classList.toggle('active', size === 'lg');
    applySettings();
  }

  // Clear all
  document.getElementById('btn-clear-all').addEventListener('click', () => {
    if (confirm('Delete ALL conversations? This cannot be undone.')) {
      state.conversations = [];
      state.activeConvoId = null;
      saveConversations();
      renderSidebarList();
      renderMessages();
      document.getElementById('topbar-title').textContent = 'New Conversation';
      closeSettings();
      showToast('All conversations cleared');
    }
  });

  // Export
  document.getElementById('btn-export').addEventListener('click', exportChat);

  // Suggestion chips
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const text = chip.dataset.text;
      sendMessage(text);
    });
  });

  // Keyboard: Escape closes modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSettings();
  });
}

/* ════════════════════════════════════════════
   13. INIT
════════════════════════════════════════════ */

function init() {
  loadConversations();
  loadSettings();
  applySettings();
  wireEvents();
  initCanvas();

  // Render initial state
  renderSidebarList();
  renderMessages();

  // Collapse sidebar by default on mobile viewports
  if (window.innerWidth <= 680) {
    document.getElementById('sidebar').classList.add('collapsed');
  }

  // Focus input
  if (window.innerWidth > 680) {
    setTimeout(() => document.getElementById('chat-input').focus(), 100);
  }
}

document.addEventListener('DOMContentLoaded', init);
