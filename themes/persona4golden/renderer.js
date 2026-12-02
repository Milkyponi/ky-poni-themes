/**
 * KY-Poni - Persona 4 Golden Theme Renderer
 * Kontrak tema standar: window.KYPoniTheme = { renderMessage, onLoad, onSpecialEvent }
 *
 * Ciri khas:
 * - 13 irisan PNG asli dari PhotoCraft: pita kuning+oranye miring utuh,
 *   9-slice 3-kolom kotak zaitun-coklat, ekor kanan-bawah flush, ikon advance 1:1.
 * - First-Name Rule: potong nama penonton di pemisah apa pun (spasi, _, -, ., |, /)
 *   sehingga tampilan nameplate tetap otentik ala dialog Persona 4 Golden ("Chie", "Andika").
 * - 4-Tier Dynamic Width sadar fsize (460 / 540 / 620 / 680 px + ruang ornamen).
 * - Seluruh transisi masuk/keluar dikelola core (overlay_transitions.css).
 *
 * Keamanan teks: seluruh teks dipasang lewat `textContent`, bukan `innerHTML`.
 * `item.rawText` dipakai lebih dulu agar `&` dan `<` tampil apa adanya tanpa double-escape.
 */

(function () {
  'use strict';

  const DEFAULT_FONT_STACK = "'Noto Serif', Georgia, serif";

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
    return "'" + name.replace(/'/g, '') + "', 'Noto Serif', Georgia, serif";
  }

  /**
   * Ekstrak nama depan ala Persona 4 Golden:
   * - Hapus awalan handle '@' dan simbol pemisah di tepi
   * - Pecah pada pemisah apa pun (spasi, underscore, strip, titik, pipe, slash, dll.)
   * - Ambil token pertama; fallback aman 'Viewer' bila kosong.
   * Kata tunggal panjang tetap dibatasi rapi oleh CSS max-width + text-overflow: ellipsis.
   */
  function extractFirstName(rawName) {
    const raw = (rawName === undefined || rawName === null) ? '' : String(rawName).trim();
    if (!raw) return 'Viewer';
    const cleaned = raw.replace(/^[@\s_\-.|/\\•·:;,\[\]()]+/, '');
    if (!cleaned) return raw;
    const parts = cleaned.split(/[\s_\-.|/\\•·:;,\[\]()]+/).filter(Boolean);
    return parts.length > 0 ? parts[0] : cleaned;
  }

  function createEl(tag, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }

  window.KYPoniTheme = {
    extractFirstName,

    renderMessage(item, context) {
      const ctx = context || {};
      const isSuperChat = item.type === 'superchat';
      const isMembership = item.type === 'membership';

      // Sumber teks: rawText (mentah) lebih dulu, fallback message (di-decode sekali).
      const chatText = (item.rawText !== undefined && item.rawText !== null)
        ? String(item.rawText)
        : decodeEntities(String(item.message || ''));
      const rawLength = chatText.length;
      const newlineCount = (chatText.match(/\n/g) || []).length;

      const fsize = (ctx && Number(ctx.fsize) > 0) ? Number(ctx.fsize) : 16;
      const fontFactor = Math.max(1, fsize / 16);
      const badgeBonus = (isSuperChat ? 24 : 0) + (isMembership ? 22 : 0);
      const effectiveLength = Math.round(rawLength * fontFactor) + badgeBonus;

      // 4-Tier Dynamic Width sadar fsize (460 / 540 / 620 / 680 px badan kotak)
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
      entry.id = 'msg-' + item.id;

      const box = createEl('div', 'p4g-dialogue-box');

      // Layer 1 (Belakang): Pita kuning-oranye atas + ekor kanan + ekor kanan-bawah flush
      box.appendChild(createEl('div', 'p4g-top-bars'));
      box.appendChild(createEl('div', 'p4g-right-ornament'));
      box.appendChild(createEl('div', 'p4g-br-ornament'));

      // Layer 2 (Tengah): 9-Slice 3-Kolom kotak zaitun-coklat
      const skin = createEl('div', 'p4g-box-skin');

      const colL = createEl('div', 'p4g-col p4g-col-left');
      colL.appendChild(createEl('div', 'p4g-sl-tl'));
      colL.appendChild(createEl('div', 'p4g-sl-ml'));
      colL.appendChild(createEl('div', 'p4g-sl-bl'));

      const colM = createEl('div', 'p4g-col p4g-col-mid');
      colM.appendChild(createEl('div', 'p4g-sl-tm'));
      colM.appendChild(createEl('div', 'p4g-sl-mc'));
      colM.appendChild(createEl('div', 'p4g-sl-bm'));

      const colR = createEl('div', 'p4g-col p4g-col-right');
      colR.appendChild(createEl('div', 'p4g-sl-tr'));
      colR.appendChild(createEl('div', 'p4g-sl-mr'));
      colR.appendChild(createEl('div', 'p4g-sl-br'));

      skin.appendChild(colL);
      skin.appendChild(colM);
      skin.appendChild(colR);
      box.appendChild(skin);

      // Garis aksen emas tipis khusus Super Chat
      if (isSuperChat) {
        box.appendChild(createEl('div', 'p4g-sc-accent'));
      }

      // Layer 3a: Nameplate First-Name di pita oranye kiri
      const nameplate = createEl('div', 'p4g-nameplate');
      const authorName = createEl('span', 'p4g-author-name');
      const rawAuthor = (item.author && item.author.name) ? String(item.author.name) : '';
      authorName.textContent = extractFirstName(rawAuthor);
      nameplate.appendChild(authorName);
      box.appendChild(nameplate);

      // Layer 3b: State Badge (SUPER CHAT / NEW MEMBER)
      if (isSuperChat) {
        const badge = createEl('span', 'p4g-badge p4g-badge-superchat');
        const amount = (item.superchat && item.superchat.amount) ? String(item.superchat.amount).trim() : '';
        badge.textContent = amount ? ('SUPER CHAT \u2022 ' + amount) : 'SUPER CHAT';
        box.appendChild(badge);
      } else if (isMembership) {
        const badge = createEl('span', 'p4g-badge p4g-badge-member');
        badge.textContent = 'NEW MEMBER';
        box.appendChild(badge);
      }

      // Layer 3c: Isi Pesan (textContent murni, zero XSS)
      const messageBox = createEl('div', 'p4g-message-box');
      const messageText = createEl('div', 'p4g-message-text');
      messageText.style.fontSize = fsize + 'px';
      messageText.style.fontFamily = resolveFontFamily(ctx.font);
      if (ctx.color) {
        messageText.style.color = String(ctx.color);
      }
      messageText.textContent = chatText;
      messageBox.appendChild(messageText);
      box.appendChild(messageBox);

      // Layer 3d: Ikon Advance Bulat Oranye Pojok Kanan Bawah (terkunci 1:1)
      box.appendChild(createEl('div', 'p4g-advance-icon'));

      entry.appendChild(box);
      return entry;
    },

    onLoad(context) {
      const ctx = context || {};
      console.log('[Persona 4 Golden Theme] Overlay siap. Layout: ' + (ctx.layout || 'vertical')
        + ', anchor: ' + (ctx.pos || 'bottom-left'));
    },

    onSpecialEvent(item, context) {
      console.log('[Persona 4 Golden Theme] Special event: ' + (item && item.type), item);
    }
  };
})();
