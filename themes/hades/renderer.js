/**
 * KY-Poni - Hades Underworld Theme Renderer
 * Kontrak tema standar: window.KYPoniTheme = { resolveCaste, renderMessage, onLoad, onSpecialEvent }
 *
 * Ciri khas:
 * - 9-Slice 3-Kolom PNG asli (hades_*.png) + font lokal Caesar Dressing / Alegreya Sans SC / Alegreya Sans.
 * - 5 Kasta Underworld otomatis:
 *     1. Super Chat        -> Elysium Nectar Gift (#FFD859 + pill nominal emas)
 *     2. Owner             -> Son of Hades (#FF6B4A)
 *     3. Moderator         -> Hades Servant (#7CC8FF)
 *     4. Membership        -> Asphodel Souls (#6EE7A8 + pill NEW MEMBER saat join)
 *     5. Penonton Biasa    -> Tartarus Watcher (#C87A52)
 * - Keamanan teks: 100% textContent (zero innerHTML pada data tak tepercaya).
 */

(function () {
  'use strict';

  const DEFAULT_FONT_STACK = "'Alegreya Sans', sans-serif";

  function decodeEntities(text) {
    if (typeof text !== 'string' || text.indexOf('&') === -1) return text;
    const box = document.createElement('textarea');
    box.innerHTML = text;
    return box.value;
  }

  function resolveFontFamily(font) {
    if (!font) return DEFAULT_FONT_STACK;
    const name = String(font).trim();
    if (!name) return DEFAULT_FONT_STACK;
    return "'" + name.replace(/'/g, '') + "', 'Alegreya Sans', sans-serif";
  }

  function hasBadge(item, badgeType) {
    const badges = item && item.author && Array.isArray(item.author.badges) ? item.author.badges : [];
    for (let i = 0; i < badges.length; i += 1) {
      const b = badges[i];
      if (b && String(b.type || '').toLowerCase() === badgeType) return true;
    }
    return false;
  }

  function resolveCaste(item) {
    const it = item || {};
    if (it.type === 'superchat') {
      return { key: 'superchat', title: 'Elysium Nectar Gift' };
    }
    if (hasBadge(it, 'owner')) {
      return { key: 'owner', title: 'Son of Hades' };
    }
    if (hasBadge(it, 'mod') || hasBadge(it, 'moderator')) {
      return { key: 'mod', title: 'Hades Servant' };
    }
    if (it.type === 'membership' || hasBadge(it, 'member')) {
      return { key: 'member', title: 'Asphodel Souls' };
    }
    return { key: 'viewer', title: 'Tartarus Watcher' };
  }

  function createEl(tag, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }

  window.KYPoniTheme = {
    resolveCaste,

    renderMessage(item, context) {
      const ctx = context || {};
      const it = item || {};
      const isSuperChat = it.type === 'superchat';
      const isMembership = it.type === 'membership';
      const caste = resolveCaste(it);

      const chatText = (it.rawText !== undefined && it.rawText !== null)
        ? String(it.rawText)
        : decodeEntities(String(it.message || ''));
      const rawLength = chatText.length;
      const newlineCount = (chatText.match(/\n/g) || []).length;

      const fsize = (ctx && Number(ctx.fsize) > 0) ? Number(ctx.fsize) : 16;
      const fontFactor = Math.max(1, fsize / 16);
      const badgeBonus = (isSuperChat ? 24 : 0) + (isMembership ? 22 : 0);
      const effectiveLength = Math.round(rawLength * fontFactor) + badgeBonus;

      let tierClass = 'tier-1';
      if (effectiveLength > 400 || newlineCount >= 3) {
        tierClass = 'tier-4';
      } else if (effectiveLength > 175 || newlineCount >= 2) {
        tierClass = 'tier-3';
      } else if (effectiveLength > 55 || newlineCount >= 1 || isSuperChat || isMembership) {
        tierClass = 'tier-2';
      }

      const entry = createEl(
        'div',
        'chat-entry ' + tierClass
          + (isSuperChat ? ' is-superchat' : '')
          + (isMembership ? ' is-membership' : '')
      );
      entry.id = 'msg-' + (it.id || Date.now());

      const box = createEl('div', 'hades-dialogue-box');

      // Layer 1: 9-Slice 3-Kolom Skin
      const skin = createEl('div', 'hades-box-skin');
      const cols = [
        ['left', ['tl', 'ml', 'bl']],
        ['mid', ['tm', 'mc', 'bm']],
        ['right', ['tr', 'mr', 'br']]
      ];
      for (let c = 0; c < cols.length; c += 1) {
        const col = createEl('div', 'hades-col hades-col-' + cols[c][0]);
        const slices = cols[c][1];
        for (let s = 0; s < slices.length; s += 1) {
          col.appendChild(createEl('div', 'hades-sl-' + slices[s]));
        }
        skin.appendChild(col);
      }
      box.appendChild(skin);

      // Layer 2: Nameplate (Username + Kasta Underworld)
      const nameplate = createEl('div', 'hades-nameplate');
      const rawAuthor = (it.author && it.author.name) ? String(it.author.name).trim() : 'Anonymous';
      const authorEl = createEl('span', 'hades-author-name');
      if (rawAuthor.length >= 18) {
        authorEl.className += ' is-name-lg';
      } else if (rawAuthor.length >= 15) {
        authorEl.className += ' is-name-md';
      }
      authorEl.textContent = rawAuthor;
      nameplate.appendChild(authorEl);

      const casteEl = createEl('span', 'hades-caste-title caste-' + caste.key);
      casteEl.textContent = caste.title;
      nameplate.appendChild(casteEl);
      box.appendChild(nameplate);

      // Layer 3: State Pill di ruang rim atas kanan
      if (isSuperChat) {
        const pill = createEl('span', 'hades-state-pill hades-pill-superchat');
        const amount = (it.superchat && it.superchat.amount) ? String(it.superchat.amount).trim() : '';
        pill.textContent = amount || 'SUPER CHAT';
        box.appendChild(pill);
      } else if (isMembership) {
        const pill = createEl('span', 'hades-state-pill hades-pill-member');
        pill.textContent = 'NEW MEMBER';
        box.appendChild(pill);
      }

      // Layer 4: Isi Pesan
      const messageBox = createEl('div', 'hades-message-box');
      const messageText = createEl('div', 'hades-message-text');
      messageText.style.fontSize = fsize + 'px';
      messageText.style.fontFamily = resolveFontFamily(ctx.font);
      messageText.style.color = ctx.color ? String(ctx.color) : '#1C1815';
      messageText.textContent = chatText;
      messageBox.appendChild(messageText);
      box.appendChild(messageBox);

      entry.appendChild(box);
      return entry;
    },

    onLoad(context) {
      const ctx = context || {};
      console.log('[Hades Theme] Overlay siap. Layout: ' + (ctx.layout || 'vertical')
        + ', anchor: ' + (ctx.pos || 'bottom-left'));
    },

    onSpecialEvent(item) {
      console.log('[Hades Theme] Special event: ' + (item && item.type), item);
    }
  };
})();
