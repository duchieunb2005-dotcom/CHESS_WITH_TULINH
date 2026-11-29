/**
 * ASP.NET Core MVC Frontend View Controller
 * Smooth GPU-animated SVG chess pieces + Drag-and-Drop + Click-to-Move + C# REST APIs.
 */
(function () {
  'use strict';

  // Crisp vector Staunton chess pieces (uniform sizing across all platforms/browsers)
  const PIECE_SVG = {
    wk: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#ffffff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#ffffff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
    wq: `<svg viewBox="0 0 45 45"><g fill="#ffffff" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="14" cy="9" r="2.5"/><circle cx="22.5" cy="8" r="2.5"/><circle cx="31" cy="9" r="2.5"/><circle cx="39" cy="12" r="2.5"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    wr: `<svg viewBox="0 0 45 45"><g fill="#ffffff" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
    wb: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#ffffff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
    wn: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#ffffff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#ffffff"/><circle cx="9.5" cy="25.5" r="0.8" fill="#1e293b"/><circle cx="15" cy="15.5" r="1" fill="#1e293b"/></g></svg>`,
    wp: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#ffffff" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    bk: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#111827" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#111827"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" stroke="#e2e8f0" stroke-width="1.2"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#e2e8f0" stroke-width="1.2"/></g></svg>`,
    bq: `<svg viewBox="0 0 45 45"><g fill="#111827" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="14" cy="9" r="2.5"/><circle cx="22.5" cy="8" r="2.5"/><circle cx="31" cy="9" r="2.5"/><circle cx="39" cy="12" r="2.5"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0M11 37.5c6-1 17-1 23 0" fill="none" stroke="#e2e8f0" stroke-width="1.2"/></g></svg>`,
    br: `<svg viewBox="0 0 45 45"><g fill="#111827" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#e2e8f0" stroke-width="1.1" stroke-linejoin="miter"/></g></svg>`,
    bb: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#111827" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#e2e8f0" stroke-width="1.2" stroke-linejoin="miter"/></g></svg>`,
    bn: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#111827"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#111827"/><circle cx="9.5" cy="25.5" r="0.8" fill="#e2e8f0" stroke="#e2e8f0"/><circle cx="15" cy="15.5" r="1" fill="#e2e8f0" stroke="#e2e8f0"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#e2e8f0" stroke="none" opacity="0.35"/></g></svg>`,
    bp: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#111827" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  };

  const SAMPLE_PGN = `[Event "Ván cờ mẫu – Italian Game"]
[White "Người chơi Trắng"]
[Black "Người chơi Đen"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. Qb3 Nce7 11. O-O O-O 12. Rfe1 c6`;

  const state = {
    activeTab: 'analyze',
    flipped: false,
    initialFen: window.START_FEN,
    moves: [],
    currentPly: 0,
    liveEval: null,
    report: null,
    isAnalyzing: false,
    analysisProgress: 0,
    analysisError: null,
    openingName: null,
    classificationMeta: {},

    // Study mode
    puzzles: [],
    puzzleIndex: 0,
    puzzleFeedback: { status: 'idle', message: '' },
    puzzleHintVisible: false,

    // Competition / Play mode
    aiChess: new window.ChessCore(),
    aiMovesSan: [],
    aiMovesVerbose: [],
    aiColor: 'w',
    aiLevel: 12,
    aiThinking: false,
    aiHint: null,
    aiLastMove: null,
    opponentMode: 'ai', // 'ai' | 'local'
    timeControlCategories: [],
    selectedCategoryKey: 'blitz',
    selectedPreset: {
      id: 'blitz-5-0',
      categoryKey: 'blitz',
      label: '5+0',
      initialSeconds: 300,
      incrementSeconds: 0,
      perMoveMode: false,
      aiThinkMs: 320,
    },
    clockMs: { w: 300000, b: 300000 },
    clockRunning: false,
    clockPaused: false,
    clockLastTick: 0,
    clockTimerId: null,
    clockFlaggedSide: null, // 'w' | 'b' | null
    playOpeningName: null,
    playFocus: false,
    playMatchStarted: false,
    playManualResult: null, // Custom result text on resign or agreed draw
    preferredSide: 'w', // 'w' | 'b' | 'random'

    // Import modal
    importMode: 'pgn',

    // Saved games
    savedGames: [],
  };

  const engine = new window.HybridChessEngine();
  const boardStates = {
    analyze: { selected: null, prevFen: null, prevGrid: null, skipNextAnim: false },
    study: { selected: null, prevFen: null, prevGrid: null, skipNextAnim: false },
    play: { selected: null, prevFen: null, prevGrid: null, skipNextAnim: false },
  };
  let activeDrag = null;
  let evalRequestSeq = 0;

  const $ = (id) => document.getElementById(id);

  function cpToWinPercent(cp, mate) {
    if (mate !== undefined && mate !== null) {
      if (mate === 0) return (cp || 0) >= 0 ? 100 : 0;
      return mate > 0 ? 100 : 0;
    }
    const clamped = Math.max(-2000, Math.min(2000, cp || 0));
    const raw = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
    return Math.max(4, Math.min(96, raw));
  }

  function formatEvalLabel(cp, mate, isCheckmate = false) {
    if (isCheckmate) return '#';
    if (mate !== undefined && mate !== null) {
      return `${mate > 0 ? '+' : '-'}M${Math.abs(Math.round(mate))}`;
    }
    const pawns = (cp || 0) / 100;
    if (Math.abs(pawns) < 0.05) return '0.0';
    return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
  }

  function showToast(msg) {
    const el = $('appToast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function getCurrentFen() {
    if (state.currentPly === 0) return state.initialFen;
    return state.moves[state.currentPly - 1].fenAfter;
  }

  function getCurrentMove() {
    if (state.currentPly === 0) return null;
    return state.moves[state.currentPly - 1];
  }

  function buildPgnString() {
    const parts = [];
    for (let i = 0; i < state.moves.length; i += 2) {
      const moveNum = i / 2 + 1;
      const w = state.moves[i]?.san || '';
      const b = state.moves[i + 1]?.san || '';
      parts.push(b ? `${moveNum}. ${w} ${b}` : `${moveNum}. ${w}`);
    }
    return parts.join(' ');
  }

  async function apiJson(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const err = await res.json();
        if (err?.message) msg = err.message;
      } catch { /* ignore */ }
      throw new Error(msg);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  // ---------- Smooth Animated Chess Board (Uniform 8x8 Grid + GPU Piece Layer + Drag-and-Drop) ----------
  function sqToVisualCoords(r, c, flipped) {
    return {
      vr: flipped ? 7 - r : r,
      vc: flipped ? 7 - c : c,
    };
  }

  function pointToSquare(boardEl, clientX, clientY, flipped) {
    const rect = boardEl.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const vc = Math.min(7, Math.max(0, Math.floor((x / rect.width) * 8)));
    const vr = Math.min(7, Math.max(0, Math.floor((y / rect.height) * 8)));
    const r = flipped ? 7 - vr : vr;
    const c = flipped ? 7 - vc : vc;
    return `${'abcdefgh'[c]}${8 - r}`;
  }

  /**
   * Computes which pieces glided from prevGrid -> nextGrid (handles normal moves, captures, castling, stepping back/forth).
   */
  function diffPieceMovements(prevGrid, nextGrid) {
    if (!prevGrid || !nextGrid) return { glides: new Map(), captured: [] };

    const removed = [];
    const added = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const a = prevGrid[r][c];
        const b = nextGrid[r][c];
        const ka = a ? `${a.color}${a.type}` : null;
        const kb = b ? `${b.color}${b.type}` : null;
        if (ka !== kb) {
          if (a) removed.push({ r, c, color: a.color, type: a.type, key: ka, used: false });
          if (b) added.push({ r, c, color: b.color, type: b.type, key: kb, matched: false });
        }
      }
    }

    // Ignore huge jumps (like loading a brand-new FEN/PGN with >4 changed pieces)
    if (removed.length === 0 || added.length === 0 || removed.length > 4 || added.length > 4) {
      return { glides: new Map(), captured: [] };
    }

    const glides = new Map(); // "toR,toC" -> { fromR, fromC }
    const captured = [];

    // Pass 1: exact piece match (same color + same type)
    for (const add of added) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < removed.length; i++) {
        const rem = removed[i];
        if (rem.used || rem.key !== add.key) continue;
        const d = Math.abs(rem.r - add.r) + Math.abs(rem.c - add.c);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        removed[bestIdx].used = true;
        add.matched = true;
        glides.set(`${add.r},${add.c}`, { fromR: removed[bestIdx].r, fromC: removed[bestIdx].c });
      }
    }

    // Pass 2: pawn promotion (same color pawn disappeared -> promoted piece appeared)
    for (const add of added) {
      if (add.matched) continue;
      const idx = removed.findIndex((rem) => !rem.used && rem.color === add.color && rem.type === 'p');
      if (idx >= 0) {
        removed[idx].used = true;
        add.matched = true;
        glides.set(`${add.r},${add.c}`, { fromR: removed[idx].r, fromC: removed[idx].c });
      }
    }

    // Remaining unmatched removed pieces were captured (fade them out smoothly!)
    for (const rem of removed) {
      if (!rem.used) {
        captured.push(rem);
      }
    }

    return { glides, captured };
  }

  function renderChessBoard(containerId, boardKey, { fen, flipped, lastMove, bestMoveUci, onMove }) {
    const container = $(containerId);
    if (!container) return;

    const bs = boardStates[boardKey];
    const chess = new window.ChessCore(fen);
    const grid = chess.board();
    const selectedSq = bs.selected;
    const legalTargets = new Map();

    if (selectedSq) {
      const moves = chess.legalMoves(selectedSq);
      moves.forEach((m) => legalTargets.set(m.to, !!m.captured));
    }

    // Ensure 2-layer structure (.board-grid + .pieces-layer)
    let gridEl = container.querySelector('.board-grid');
    let piecesLayer = container.querySelector('.pieces-layer');
    if (!gridEl || !piecesLayer) {
      container.innerHTML = '';
      gridEl = document.createElement('div');
      gridEl.className = 'board-grid';
      piecesLayer = document.createElement('div');
      piecesLayer.className = 'pieces-layer';
      container.appendChild(gridEl);
      container.appendChild(piecesLayer);
    }

    // Render 64 uniform squares
    const ranks = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
    const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

    gridEl.innerHTML = '';
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = ranks[vr];
        const c = files[vc];
        const sq = `${'abcdefgh'[c]}${8 - r}`;
        const piece = grid[r][c];
        const isDark = (r + c) % 2 === 1;
        const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
        const isBestHint = bestMoveUci && bestMoveUci.length >= 4 &&
          (bestMoveUci.slice(0, 2) === sq || bestMoveUci.slice(2, 4) === sq);

        const sqBtn = document.createElement('button');
        sqBtn.type = 'button';
        sqBtn.dataset.sq = sq;
        sqBtn.className = `sq ${isDark ? 'dark' : 'light'}`;
        if (selectedSq === sq) sqBtn.classList.add('selected');
        if (isLast) sqBtn.classList.add('last-move');
        if (isBestHint) sqBtn.classList.add('best-hint');
        if (legalTargets.has(sq)) {
          sqBtn.classList.add(legalTargets.get(sq) ? 'legal-capture' : 'legal-dot');
        }

        // Clean edge coordinates only (left column ranks, bottom row files)
        if (vc === 0) {
          const rankLbl = document.createElement('span');
          rankLbl.className = 'coord-rank';
          rankLbl.textContent = String(8 - r);
          sqBtn.appendChild(rankLbl);
        }
        if (vr === 7) {
          const fileLbl = document.createElement('span');
          fileLbl.className = 'coord-file';
          fileLbl.textContent = 'abcdefgh'[c];
          sqBtn.appendChild(fileLbl);
        }

        sqBtn.addEventListener('pointerdown', (ev) => {
          if (ev.button !== 0) return;
          handleSquarePointerDown(ev, {
            container,
            boardKey,
            sq,
            piece,
            chess,
            flipped,
            legalTargets,
            onMove,
          });
        });

        gridEl.appendChild(sqBtn);
      }
    }

    // Decide whether to animate piece movements (only when FEN actually changed and wasn't dragged directly)
    const fenChanged = bs.prevFen !== null && bs.prevFen !== fen;
    const shouldAnimate = fenChanged && !bs.skipNextAnim;
    const { glides, captured } = shouldAnimate
      ? diffPieceMovements(bs.prevGrid, grid)
      : { glides: new Map(), captured: [] };

    bs.skipNextAnim = false;
    bs.prevFen = fen;
    bs.prevGrid = grid.map((row) => row.map((p) => (p ? { ...p } : null)));

    // Render pieces in GPU overlay layer
    piecesLayer.innerHTML = '';
    const animatedEls = [];

    // Captured ghost pieces fade out smoothly
    for (const cap of captured) {
      const { vr, vc } = sqToVisualCoords(cap.r, cap.c, flipped);
      const ghost = document.createElement('div');
      ghost.className = 'piece-el';
      ghost.style.transform = `translate3d(${vc * 100}%, ${vr * 100}%, 0)`;
      ghost.innerHTML = PIECE_SVG[cap.key];
      piecesLayer.appendChild(ghost);
      requestAnimationFrame(() => {
        ghost.classList.add('captured-out');
        setTimeout(() => ghost.remove(), 220);
      });
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = grid[r][c];
        if (!p) continue;

        const sq = `${'abcdefgh'[c]}${8 - r}`;
        const key = `${p.color}${p.type}`;
        const { vr, vc } = sqToVisualCoords(r, c, flipped);
        const glide = glides.get(`${r},${c}`);

        const el = document.createElement('div');
        el.className = 'piece-el';
        el.dataset.sq = sq;
        el.innerHTML = PIECE_SVG[key];

        if (glide) {
          const fromVis = sqToVisualCoords(glide.fromR, glide.fromC, flipped);
          el.classList.add('no-anim');
          el.style.zIndex = '10';
          el.style.transform = `translate3d(${fromVis.vc * 100}%, ${fromVis.vr * 100}%, 0)`;
          animatedEls.push({ el, targetTransform: `translate3d(${vc * 100}%, ${vr * 100}%, 0)` });
        } else {
          el.style.transform = `translate3d(${vc * 100}%, ${vr * 100}%, 0)`;
        }

        piecesLayer.appendChild(el);
      }
    }

    if (animatedEls.length > 0) {
      // Force initial layout before enabling smooth CSS transform glide
      void piecesLayer.offsetWidth;
      requestAnimationFrame(() => {
        animatedEls.forEach(({ el, targetTransform }) => {
          el.classList.remove('no-anim');
          el.style.transform = targetTransform;
        });
      });
    }
  }

  function handleSquarePointerDown(ev, ctx) {
    const { container, boardKey, sq, piece, chess, flipped, legalTargets, onMove } = ctx;
    const bs = boardStates[boardKey];

    // If a piece is already selected and user taps a legal destination -> move immediately with smooth glide
    if (bs.selected && legalTargets.has(sq)) {
      const fromSq = bs.selected;
      bs.selected = null;
      onMove(fromSq, sq);
      return;
    }

    // If user clicks empty square or opponent piece without valid target -> clear selection
    if (!piece || piece.color !== chess.turn) {
      if (bs.selected) {
        bs.selected = null;
        renderAll();
      }
      return;
    }

    // Clicking the same already-selected piece will toggle off if it turns out to be a click (not a drag)
    const wasAlreadySelected = bs.selected === sq;
    if (!wasAlreadySelected) {
      bs.selected = sq;
      renderAll();
    }

    const pieceEl = container.querySelector(`.piece-el[data-sq="${sq}"]`);
    if (!pieceEl) return;

    const rect = container.getBoundingClientRect();
    const sqSize = rect.width / 8;
    const startX = ev.clientX;
    const startY = ev.clientY;
    let isDragging = false;
    let lastHoverSq = null;

    const myLegalSet = new Set(chess.legalMoves(sq).map((m) => m.to));

    function setHoverHighlight(targetSq) {
      if (lastHoverSq === targetSq) return;
      if (lastHoverSq) {
        container.querySelector(`.sq[data-sq="${lastHoverSq}"]`)?.classList.remove('drop-hover');
      }
      lastHoverSq = targetSq;
      if (targetSq && myLegalSet.has(targetSq)) {
        container.querySelector(`.sq[data-sq="${targetSq}"]`)?.classList.add('drop-hover');
      }
    }

    function onPointerMove(moveEv) {
      const dx = moveEv.clientX - startX;
      const dy = moveEv.clientY - startY;
      if (!isDragging && Math.hypot(dx, dy) > 6) {
        isDragging = true;
        pieceEl.classList.add('dragging');
      }
      if (!isDragging) return;

      const x = moveEv.clientX - rect.left - sqSize / 2;
      const y = moveEv.clientY - rect.top - sqSize / 2;
      pieceEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      const hoverSq = pointToSquare(container, moveEv.clientX, moveEv.clientY, flipped);
      setHoverHighlight(hoverSq);
    }

    function onPointerUp(upEv) {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      setHoverHighlight(null);
      activeDrag = null;

      if (!isDragging) {
        if (wasAlreadySelected) {
          bs.selected = null;
          renderAll();
        }
        return;
      }

      pieceEl.classList.remove('dragging');
      const dropSq = pointToSquare(container, upEv.clientX, upEv.clientY, flipped);

      if (dropSq && dropSq !== sq && myLegalSet.has(dropSq)) {
        bs.selected = null;
        bs.skipNextAnim = true; // User already dragged it to the destination
        onMove(sq, dropSq);
      } else {
        // Smooth spring back to origin square using matching px coordinates
        const c = 'abcdefgh'.indexOf(sq[0]);
        const r = 8 - parseInt(sq[1], 10);
        const { vr, vc } = sqToVisualCoords(r, c, flipped);
        const originX = vc * sqSize;
        const originY = vr * sqSize;
        pieceEl.style.transform = `translate3d(${originX}px, ${originY}px, 0)`;
        setTimeout(() => {
          if (pieceEl.isConnected) {
            pieceEl.classList.add('no-anim');
            pieceEl.style.transform = `translate3d(${vc * 100}%, ${vr * 100}%, 0)`;
            requestAnimationFrame(() => pieceEl.classList.remove('no-anim'));
          }
        }, 240);
      }
    }

    activeDrag = { boardKey };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  }

  // ---------- Analyze Tab Rendering ----------
  function renderAnalyzeTab() {
    const fen = getCurrentFen();
    const currentMove = getCurrentMove();

    renderChessBoard('analyzeBoard', 'analyze', {
      fen,
      flipped: state.flipped,
      lastMove: currentMove ? { from: currentMove.from, to: currentMove.to } : null,
      bestMoveUci: currentMove?.bestMoveUci || state.liveEval?.bestMove || null,
      onMove: handleAnalyzeBoardMove,
    });

    // Eval Bar (syncs with flipped orientation and uses +/- White perspective)
    const cp = currentMove?.evalAfter ?? state.liveEval?.cp ?? 0;
    const mate = currentMove?.mateAfter ?? state.liveEval?.mate;
    const whitePct = cpToWinPercent(cp, mate);
    const evalBarEl = $('evalBar');
    evalBarEl.classList.toggle('flipped', state.flipped);
    $('evalBarWhite').style.height = `${whitePct.toFixed(1)}%`;
    const evalLabel = $('evalBarLabel');
    const chessNow = new window.ChessCore(fen);
    evalLabel.textContent = formatEvalLabel(cp, mate, chessNow.isCheckmate());
    const whiteAdvantage = whitePct >= 50;
    const labelAtBottom = state.flipped ? !whiteAdvantage : whiteAdvantage;
    evalLabel.className = `eval-bar-label ${labelAtBottom ? 'bottom' : 'top'}`;
    // Ensure label text contrasts against white/dark bar background
    evalLabel.style.color = whiteAdvantage ? '#0f172a' : '#f8fafc';

    // Status strip
    const chess = new window.ChessCore(fen);
    const drawReason = window.ChessCore.getHistoryDrawReason(state.initialFen, state.moves.slice(0, state.currentPly));
    let statusText = chess.turn === 'w' ? 'Lượt Trắng đi · Kéo thả hoặc nhấp chọn quân cờ' : 'Lượt Đen đi · Kéo thả hoặc nhấp chọn quân cờ';
    if (chess.isCheckmate()) statusText = `Chiếu hết! ${chess.turn === 'w' ? 'Đen' : 'Trắng'} thắng.`;
    else if (drawReason) statusText = drawReason;
    else if (chess.inCheck()) statusText = `${chess.turn === 'w' ? 'Trắng' : 'Đen'} đang bị chiếu!`;
    $('gameStateLabel').textContent = statusText;

    const openingEl = $('openingLabel');
    if (state.openingName) {
      openingEl.textContent = state.openingName;
      openingEl.classList.remove('hidden');
    } else {
      openingEl.classList.add('hidden');
    }

    // Buttons toggle
    $('btnAnalyzeFull').classList.toggle('hidden', state.isAnalyzing);
    $('btnCancelAnalysis').classList.toggle('hidden', !state.isAnalyzing);

    // Progress
    const progBox = $('analysisProgressBox');
    progBox.classList.toggle('hidden', !state.isAnalyzing);
    $('analysisProgressText').textContent = `Đang phân tích toàn ván... ${state.analysisProgress}%`;
    $('analysisProgressFill').style.width = `${state.analysisProgress}%`;

    // Error
    const errBox = $('analysisErrorBox');
    if (state.analysisError) {
      errBox.textContent = state.analysisError;
      errBox.classList.remove('hidden');
    } else {
      errBox.classList.add('hidden');
    }

    // Depth label
    const depth = state.liveEval?.depth || currentMove?.bestLines?.[0]?.depth || 0;
    $('engineDepthLabel').textContent = `Depth ${depth}`;

    // Move classification card
    const moveCard = $('currentMoveCard');
    const meta = currentMove?.classification ? state.classificationMeta[currentMove.classification] : null;
    if (currentMove && meta) {
      moveCard.className = `move-classify-card ${meta.cssClass || ''}`;
      moveCard.innerHTML = `
        <div class="move-classify-top">
          <span>${currentMove.san} — ${meta.labelVi} (${meta.symbol})</span>
          <span>${currentMove.accuracy !== undefined ? `${currentMove.accuracy}%` : ''}</span>
        </div>
        ${(currentMove.explanation || []).map((line) => `<p>• ${line}</p>`).join('')}
      `;
    } else {
      moveCard.className = 'move-classify-card hidden';
      moveCard.innerHTML = '';
    }

    // MultiPV lines
    const lines = state.liveEval?.lines || currentMove?.bestLines || [];
    const linesEl = $('engineLinesList');
    if (lines.length === 0) {
      linesEl.innerHTML = `<div class="muted small">Đi một nước cờ hoặc nhập PGN rồi nhấn <strong>Phân tích toàn ván</strong> để xem các phương án tối ưu.</div>`;
    } else {
      linesEl.innerHTML = lines
        .map((line) => {
          const scoreStr = line.mate !== undefined && line.mate !== null
            ? `M${line.mate}`
            : ((line.cp ?? 0) / 100).toFixed(2);
          return `
            <div class="engine-line">
              <span class="engine-score">${scoreStr}</span>
              <span class="engine-pv">${(line.pv || []).slice(0, 6).join(' ')}</span>
            </div>`;
        })
        .join('');
    }

    renderGameReport();
    renderMoveList();
  }

  function renderGameReport() {
    const container = $('gameReportContainer');
    const statusLabel = $('reportStatusLabel');
    if (!state.report) {
      statusLabel.textContent = 'Chưa phân tích';
      container.innerHTML = `<p class="muted small">Nhấn "Phân tích toàn ván" để xem độ chính xác Trắng/Đen, thống kê 10 hạng mục nước đi và biểu đồ diễn biến.</p>`;
      return;
    }

    statusLabel.textContent = `${state.report.totalMoves} nước đã phân tích`;

    const points = state.moves.map((m, idx) => {
      const val = Math.max(-10, Math.min(10, (m.evalAfter ?? 0) / 100));
      return { ply: m.ply, san: m.san, val, idx };
    });

    const W = 460;
    const H = 140;
    const midY = H / 2;
    let svgContent = `<line x1="0" y1="${midY}" x2="${W}" y2="${midY}" stroke="#334155" stroke-dasharray="4 4" />`;

    if (points.length > 0) {
      const coords = points.map((p, i) => {
        const x = points.length === 1 ? W / 2 : (i / (points.length - 1)) * (W - 20) + 10;
        const y = midY - (p.val / 10) * (H / 2 - 12);
        return { ...p, x, y };
      });
      const polyLine = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
      const areaPath = `M ${coords[0].x.toFixed(1)},${midY} ` +
        coords.map((c) => `L ${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ') +
        ` L ${coords[coords.length - 1].x.toFixed(1)},${midY} Z`;

      svgContent += `<path d="${areaPath}" fill="rgba(8, 145, 178, 0.35)" />`;
      svgContent += `<polyline fill="none" stroke="#22d3ee" stroke-width="2" points="${polyLine}" />`;
      coords.forEach((c) => {
        const active = c.ply === state.currentPly;
        svgContent += `<circle class="chart-pt" data-ply="${c.ply}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${active ? 5 : 3.2}" fill="${active ? '#fcd34d' : '#22d3ee'}" style="cursor:pointer"><title>Nước ${c.ply} (${c.san}): ${c.val.toFixed(2)}</title></circle>`;
      });
    }

    const keysToShow = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'blunder', 'missed_win'];
    const summaryRows = keysToShow
      .map((k) => {
        const m = state.classificationMeta[k];
        if (!m) return '';
        const w = state.report.whiteCounts?.[k] ?? 0;
        const b = state.report.blackCounts?.[k] ?? 0;
        return `<div class="summary-row"><span style="color:${m.color}">${m.symbol} ${m.labelVi}</span><span>${w} / ${b}</span></div>`;
      })
      .join('');

    container.innerHTML = `
      <div class="accuracy-grid">
        <div class="accuracy-box">
          <div class="muted small">Độ chính xác Trắng</div>
          <div class="accuracy-value" style="color:#fff">${state.report.whiteAccuracy}%</div>
        </div>
        <div class="accuracy-box">
          <div class="muted small">Độ chính xác Đen</div>
          <div class="accuracy-value" style="color:#22d3ee">${state.report.blackAccuracy}%</div>
        </div>
      </div>
      <div class="chart-box">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${svgContent}</svg>
      </div>
      <div class="summary-counts">${summaryRows}</div>
    `;

    container.querySelectorAll('.chart-pt').forEach((pt) => {
      pt.addEventListener('click', () => {
        const ply = parseInt(pt.getAttribute('data-ply'), 10);
        if (!Number.isNaN(ply)) jumpToPly(ply);
      });
    });
  }

  function renderMoveList() {
    const body = $('moveListBody');
    $('moveCountLabel').textContent = `${state.moves.length} nước`;

    if (state.moves.length === 0) {
      body.innerHTML = `<div class="muted small">Chưa có nước đi nào.</div>`;
      return;
    }

    const rows = [];
    for (let i = 0; i < state.moves.length; i += 2) {
      rows.push({ num: i / 2 + 1, white: state.moves[i], black: state.moves[i + 1] });
    }

    body.innerHTML = '';
    rows.forEach((row) => {
      const div = document.createElement('div');
      div.className = 'move-row';

      const numSpan = document.createElement('span');
      numSpan.className = 'move-num';
      numSpan.textContent = `${row.num}.`;
      div.appendChild(numSpan);

      [row.white, row.black].forEach((m) => {
        if (!m) {
          div.appendChild(document.createElement('div'));
          return;
        }
        const meta = m.classification ? state.classificationMeta[m.classification] : null;
        const active = state.currentPly === m.ply;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `move-btn ${active ? 'active' : ''}`;
        btn.innerHTML = `<span>${m.san}</span>${meta ? `<span style="font-weight:700;color:${active ? '#fff' : meta.color}">${meta.symbol}</span>` : ''}`;
        btn.addEventListener('click', () => jumpToPly(m.ply));
        div.appendChild(btn);
      });

      body.appendChild(div);
    });
  }

  // ---------- Pawn Promotion Picker (Hậu / Xe / Tượng / Mã) ----------
  const PROMO_CHOICES = [
    { type: 'q', label: 'Hậu' },
    { type: 'r', label: 'Xe' },
    { type: 'b', label: 'Tượng' },
    { type: 'n', label: 'Mã' },
  ];

  function showPromotionPicker(color) {
    return new Promise((resolve) => {
      const existing = document.getElementById('promotionModal');
      if (existing) existing.remove();

      const backdrop = document.createElement('div');
      backdrop.id = 'promotionModal';
      backdrop.className = 'modal-backdrop';

      const card = document.createElement('div');
      card.className = 'promo-card';
      card.innerHTML = `
        <div class="card-header">
          <h3>Chọn quân phong cấp</h3>
          <button type="button" class="btn-icon" id="btnClosePromo" aria-label="Hủy">✕</button>
        </div>
        <div class="promo-grid" id="promoGrid"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-slate" id="btnCancelPromo">Hủy</button>
        </div>
      `;

      const grid = card.querySelector('#promoGrid');
      const cleanup = (choice) => {
        document.removeEventListener('keydown', onKeyDown);
        backdrop.remove();
        resolve(choice);
      };

      const onKeyDown = (e) => {
        if (e.key === 'Escape') cleanup(null);
      };

      PROMO_CHOICES.forEach(({ type, label }) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'promo-option';
        btn.innerHTML = `${PIECE_SVG[`${color}${type}`]}<span>${label}</span>`;
        btn.addEventListener('click', () => cleanup(type));
        grid.appendChild(btn);
      });

      card.querySelector('#btnClosePromo').addEventListener('click', () => cleanup(null));
      card.querySelector('#btnCancelPromo').addEventListener('click', () => cleanup(null));
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) cleanup(null);
      });
      document.addEventListener('keydown', onKeyDown);

      backdrop.appendChild(card);
      document.body.appendChild(backdrop);
    });
  }

  /**
   * Returns:
   * - { valid: false } if move is illegal
   * - { valid: true, promotion: undefined } if normal non-promotion move
   * - { valid: true, promotion: 'q'|'r'|'b'|'n' } if user picked promotion piece
   * - { valid: false, cancelled: true } if user closed picker
   */
  async function resolveMovePromotion(chess, from, to) {
    const matching = chess.legalMoves(from).filter((m) => m.to === to);
    if (matching.length === 0) return { valid: false };
    if (!matching.some((m) => m.promotion)) return { valid: true, promotion: undefined };

    const picked = await showPromotionPicker(chess.turn);
    if (!picked) return { valid: false, cancelled: true };
    return { valid: true, promotion: picked };
  }

  // ---------- Analyze Actions ----------
  async function handleAnalyzeBoardMove(from, to) {
    const existingDraw = window.ChessCore.getHistoryDrawReason(state.initialFen, state.moves.slice(0, state.currentPly));
    const chess = new window.ChessCore(getCurrentFen());
    if (chess.isCheckmate() || existingDraw) {
      showToast(existingDraw || 'Ván cờ đã kết thúc.');
      renderAll();
      return;
    }

    const promoRes = await resolveMovePromotion(chess, from, to);
    if (!promoRes.valid) {
      renderAll();
      return;
    }

    const moved = chess.move({ from, to, promotion: promoRes.promotion || 'q' });
    if (!moved) {
      renderAll();
      return;
    }

    state.moves = state.moves.slice(0, state.currentPly);
    state.moves.push({
      ply: state.moves.length + 1,
      color: moved.color,
      san: moved.san,
      uci: moved.uci,
      from: moved.from,
      to: moved.to,
      fenBefore: moved.fenBefore,
      fenAfter: moved.fenAfter,
    });
    state.currentPly = state.moves.length;
    state.report = null;
    renderAll();

    const newDrawReason = window.ChessCore.getHistoryDrawReason(state.initialFen, state.moves);
    if (newDrawReason) {
      showToast(newDrawReason);
    }

    await lookupOpening(moved.fenAfter);
    await analyzeCurrentPosition();
  }

  async function jumpToPly(ply) {
    state.currentPly = Math.max(0, Math.min(state.moves.length, ply));
    boardStates.analyze.selected = null;
    state.liveEval = null;
    renderAll();
    await lookupOpening(getCurrentFen());
    const cur = getCurrentMove();
    if (!cur || cur.evalAfter === undefined) {
      await analyzeCurrentPosition();
    }
  }

  async function lookupOpening(fen) {
    try {
      const data = await apiJson(`/api/analysis/opening?fen=${encodeURIComponent(fen)}`);
      state.openingName = data?.opening || null;
      renderAnalyzeTab();
    } catch { /* ignore */ }
  }

  async function analyzeCurrentPosition() {
    const reqId = ++evalRequestSeq;
    state.analysisError = null;
    try {
      const fen = getCurrentFen();
      const raw = await engine.evaluate(fen, 10, 3);
      if (reqId !== evalRequestSeq) return; // Discard stale evaluation from previous move
      const turn = fen.split(' ')[1];
      const sign = turn === 'w' ? 1 : -1;
      state.liveEval = {
        ...raw,
        cp: raw.cp * sign,
        mate: raw.mate !== undefined ? raw.mate * sign : undefined,
        lines: raw.lines.map((l) => ({
          ...l,
          cp: l.cp !== undefined ? l.cp * sign : undefined,
          mate: l.mate !== undefined ? l.mate * sign : undefined,
        })),
      };
      renderAnalyzeTab();
    } catch {
      if (reqId !== evalRequestSeq) return;
      state.analysisError = 'Không thể chạy phân tích thế cờ hiện tại.';
      renderAnalyzeTab();
    }
  }

  async function analyzeFullGame() {
    if (state.moves.length === 0) {
      showToast('Hãy đi vài nước cờ hoặc nhập PGN trước khi phân tích!');
      return;
    }

    state.isAnalyzing = true;
    state.analysisProgress = 0;
    state.analysisError = null;
    state.liveEval = null;
    renderAnalyzeTab();

    try {
      for (let i = 0; i < state.moves.length; i++) {
        if (!state.isAnalyzing) break;

        const move = state.moves[i];
        const cmp = await engine.evaluateMoveComparison(move.fenBefore, move.fenAfter, move.uci, 12);

        const isWhite = move.color === 'w';
        const sign = isWhite ? 1 : -1;
        const cpBeforeWhite = cmp.cpBefore * sign;
        const cpAfterWhite = cmp.cpAfter * sign;
        const mateBeforeWhite = cmp.mateBefore !== undefined ? cmp.mateBefore * sign : null;
        const mateAfterWhite = cmp.mateAfter !== undefined ? cmp.mateAfter * sign : null;

        let secondGap = 0;
        if (cmp.lines.length >= 2) {
          const w1 = cpToWinPercent(cmp.lines[0].cp ?? 0, cmp.lines[0].mate);
          const w2 = cpToWinPercent(cmp.lines[1].cp ?? 0, cmp.lines[1].mate);
          secondGap = Math.max(0, w1 - w2);
        }

        const classified = await apiJson('/api/analysis/classify', {
          method: 'POST',
          body: JSON.stringify({
            ply: move.ply,
            fenAfter: move.fenAfter,
            playedUci: move.uci,
            bestMoveUci: cmp.bestMove,
            evalBeforeCp: cpBeforeWhite,
            evalAfterCp: cpAfterWhite,
            mateBefore: mateBeforeWhite,
            mateAfter: mateAfterWhite,
            isWhiteTurn: isWhite,
            secondBestGapWin: secondGap,
            isSacrifice: cmp.isSacrifice,
          }),
        });

        move.evalBefore = cpBeforeWhite;
        move.evalAfter = cpAfterWhite;
        move.mateBefore = mateBeforeWhite ?? undefined;
        move.mateAfter = mateAfterWhite ?? undefined;
        move.bestMoveUci = cmp.bestMove;
        move.bestLines = cmp.lines.map((l) => ({
          ...l,
          cp: l.cp !== undefined ? l.cp * sign : undefined,
          mate: l.mate !== undefined ? l.mate * sign : undefined,
        }));
        move.classification = classified.classification;
        move.accuracy = classified.accuracy;
        move.explanation = classified.explanation;

        state.analysisProgress = Math.round(((i + 1) / state.moves.length) * 100);
        renderAnalyzeTab();
      }

      if (state.isAnalyzing) {
        state.report = await apiJson('/api/analysis/report', {
          method: 'POST',
          body: JSON.stringify({ moves: state.moves }),
        });
        showToast('Đã phân tích xong toàn bộ ván đấu!');
      }
    } catch (err) {
      state.analysisError = `Lỗi khi phân tích: ${err.message}`;
    } finally {
      state.isAnalyzing = false;
      renderAnalyzeTab();
    }
  }

  async function saveCurrentGame() {
    if (state.moves.length === 0) {
      showToast('Chưa có nước đi nào để lưu.');
      return;
    }

    try {
      await apiJson('/api/games', {
        method: 'POST',
        body: JSON.stringify({
          whiteName: 'Trắng',
          blackName: 'Đen',
          pgn: buildPgnString(),
          initialFen: state.initialFen,
          engineDepth: state.moves[0]?.bestLines?.[0]?.depth || 3,
          report: state.report,
          moves: state.moves,
        }),
      });
      showToast('Đã lưu ván đấu vào ASP.NET Core MVC!');
      await loadSavedGames();
    } catch (err) {
      showToast(`Không thể lưu ván đấu: ${err.message}`);
    }
  }

  // ---------- Study Tab ----------
  function renderStudyTab() {
    const puzzle = state.puzzles[state.puzzleIndex];
    if (!puzzle) return;

    renderChessBoard('studyBoard', 'study', {
      fen: puzzle.solvedFen || puzzle.fen,
      flipped: puzzle.fen.split(' ')[1] === 'b',
      lastMove: puzzle.lastMove || null,
      bestMoveUci: state.puzzleHintVisible ? puzzle.bestMoveUci : null,
      onMove: handleStudyMove,
    });

    $('puzzleMotif').textContent = puzzle.motif || 'Tactics';
    $('puzzleTitle').textContent = puzzle.title;
    const turnVi = puzzle.fen.split(' ')[1] === 'w' ? 'Quân Trắng đi trước' : 'Quân Đen đi trước';
    $('puzzleTurnHint').textContent = `${turnVi} — Kéo thả hoặc nhấp chọn nước đi tốt nhất.`;
    $('puzzleProgressInfo').textContent = `Bài ${state.puzzleIndex + 1} / ${state.puzzles.length} · Đã giải đúng ${puzzle.solvedCount || 0} lần`;

    const fb = $('puzzleFeedback');
    if (state.puzzleFeedback.status === 'idle') {
      fb.className = 'feedback-box hidden';
    } else {
      fb.className = `feedback-box ${state.puzzleFeedback.status}`;
      fb.textContent = state.puzzleFeedback.message;
    }
  }

  async function handleStudyMove(from, to) {
    const puzzle = state.puzzles[state.puzzleIndex];
    if (!puzzle || puzzle.solvedFen) return;

    const board = new window.ChessCore(puzzle.fen);
    const promoRes = await resolveMovePromotion(board, from, to);
    if (!promoRes.valid) {
      renderStudyTab();
      return;
    }

    const moved = board.move({ from, to, promotion: promoRes.promotion || 'q' });
    if (!moved) {
      renderStudyTab();
      return;
    }

    const expectedUci = (puzzle.bestMoveUci || '').toLowerCase();
    const isCorrect = expectedUci.length === 5
      ? moved.uci === expectedUci
      : moved.uci.startsWith(expectedUci.slice(0, 4));

    if (isCorrect) {
      puzzle.solvedFen = moved.fenAfter;
      puzzle.lastMove = { from: moved.from, to: moved.to };
      state.puzzleFeedback = {
        status: 'correct',
        message: `Chính xác! (${moved.san}) ${puzzle.explanation}`,
      };
      try {
        const updated = await apiJson(`/api/puzzles/${encodeURIComponent(puzzle.id)}/solve`, { method: 'POST' });
        if (updated) puzzle.solvedCount = updated.solvedCount;
      } catch { /* ignore */ }
    } else {
      state.puzzleFeedback = {
        status: 'wrong',
        message: `Chưa tối ưu (${moved.san}). Hãy thử tìm lại đòn ${puzzle.motif}!`,
      };
    }
    renderStudyTab();
  }

  async function loadPuzzles() {
    try {
      state.puzzles = await apiJson('/api/puzzles');
      $('puzzleCountBadge').textContent = state.puzzles.length;
      renderStudyTab();
    } catch {
      showToast('Không tải được danh sách bài tập từ server.');
    }
  }

  async function extractMistakePuzzles() {
    if (state.moves.length === 0) {
      showToast('Hãy phân tích một ván đấu trước để trích xuất lỗi sai!');
      return;
    }
    try {
      const extracted = await apiJson('/api/puzzles/extract', {
        method: 'POST',
        body: JSON.stringify({ moves: state.moves }),
      });
      if (!extracted || extracted.length === 0) {
        showToast('Ván đấu chưa có nước Mistake/Blunder nào (hoặc chưa phân tích).');
        return;
      }
      state.puzzles = [...extracted, ...state.puzzles];
      state.puzzleIndex = 0;
      state.puzzleFeedback = { status: 'idle', message: '' };
      state.puzzleHintVisible = false;
      boardStates.study.prevFen = null;
      $('puzzleCountBadge').textContent = state.puzzles.length;
      renderStudyTab();
      showToast(`Đã trích xuất ${extracted.length} bài tập sửa sai lầm!`);
    } catch (err) {
      showToast(`Lỗi trích xuất bài tập: ${err.message}`);
    }
  }

  // ---------- Competition / Play Tab & Live Chess Clock ----------
  function getSelectedCategory() {
    return state.timeControlCategories.find((c) => c.key === state.selectedCategoryKey)
      || state.timeControlCategories[0]
      || {
        key: 'blitz',
        nameVi: 'Cờ chớp',
        nameEn: 'Blitz',
        ruleSummary: 'Từ 3 đến dưới 10 phút (3+2, 5+0)',
        description: 'Áp lực thời gian cao, đòi hỏi phản xạ nhanh và trực giác tốt.',
        allowOpeningBook: false,
        presets: [state.selectedPreset],
      };
  }

  function formatClockMs(ms) {
    const safe = Math.max(0, ms);
    const totalSec = Math.floor(safe / 1000);
    if (safe < 10000) {
      const sec = Math.floor(safe / 1000);
      const tenths = Math.floor((safe % 1000) / 100);
      return `0:0${sec}.${tenths}`;
    }
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (days > 0) {
      return `${days}d ${pad(hours)}:${pad(mins)}`;
    }
    if (hours > 0) {
      return `${hours}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  }

  function stopChessClock() {
    if (state.clockTimerId) {
      clearInterval(state.clockTimerId);
      state.clockTimerId = null;
    }
    state.clockRunning = false;
  }

  function startChessClock() {
    if (state.clockRunning || state.clockPaused || isPlayMatchEnded()) return;
    state.clockRunning = true;
    state.clockLastTick = performance.now();
    state.clockTimerId = setInterval(() => {
      if (!state.clockRunning || state.clockPaused || isPlayMatchEnded()) {
        stopChessClock();
        return;
      }
      const now = performance.now();
      const delta = now - state.clockLastTick;
      state.clockLastTick = now;

      const side = state.aiChess.turn;
      state.clockMs[side] = Math.max(0, state.clockMs[side] - delta);
      if (state.clockMs[side] <= 0) {
        state.clockMs[side] = 0;
        state.clockFlaggedSide = side;
        stopChessClock();
        const winner = side === 'w' ? 'Đen' : 'Trắng';
        showToast(`Hết giờ! Quân ${winner} thắng theo đồng hồ.`);
        renderPlayAiTab();
        return;
      }
      updateClockDom();
    }, 100);
  }

  function applyPostMoveClock(movedColor) {
    const preset = state.selectedPreset;
    if (!preset) return;
    if (preset.perMoveMode) {
      state.clockMs[movedColor] = preset.initialSeconds * 1000;
    } else if (preset.incrementSeconds > 0) {
      state.clockMs[movedColor] += preset.incrementSeconds * 1000;
    }
  }

  function isPlayMatchEnded() {
    return state.aiChess.isGameOver() || state.clockFlaggedSide !== null || state.playManualResult !== null;
  }

  function getAiRankInfo(level) {
    const elo = Math.round(550 + level * 76);
    if (level <= 4) return { title: 'Người mới', elo };
    if (level <= 8) return { title: 'Phong trào', elo };
    if (level <= 13) return { title: 'Câu lạc bộ', elo };
    if (level <= 18) return { title: 'Cao thủ', elo };
    if (level <= 22) return { title: 'Kiện tướng (FM/IM)', elo };
    return { title: 'Đại Kiện Tướng (GM)', elo };
  }

  function updateAiLevelUi() {
    const rank = getAiRankInfo(state.aiLevel);
    if ($('aiLevelValue')) $('aiLevelValue').textContent = state.aiLevel;
    if ($('aiLevelSlider')) $('aiLevelSlider').value = state.aiLevel;
    if ($('aiRankBadge')) $('aiRankBadge').textContent = `${rank.title} (~${rank.elo} ELO)`;
    document.querySelectorAll('#aiPresetBtns [data-ai-level]').forEach((btn) => {
      const lv = parseInt(btn.getAttribute('data-ai-level'), 10);
      btn.className = `btn ${lv === state.aiLevel ? 'btn-cyan' : 'btn-slate'}`;
    });
  }

  function updateClockDom() {
    const flipped = state.opponentMode === 'ai' && state.aiColor === 'b';
    const topSide = flipped ? 'w' : 'b';
    const bottomSide = flipped ? 'b' : 'w';
    const activeTurn = state.aiChess.turn;
    const ended = isPlayMatchEnded();

    const applyBar = (barId, dotId, nameId, timeId, side) => {
      const bar = $(barId);
      if (!bar) return;
      const isTurn = !ended && state.clockRunning && !state.clockPaused && activeTurn === side;
      const isFlagged = state.clockFlaggedSide === side;
      const isLow = !state.selectedPreset?.perMoveMode && state.clockMs[side] > 0 && state.clockMs[side] <= 20000;

      bar.className = 'clock-bar';
      if (isFlagged) bar.classList.add('flagged');
      else if (isLow && isTurn) bar.classList.add('low-time');
      else if (isTurn) bar.classList.add('active');

      $(dotId).className = `clock-dot ${side === 'w' ? 'white' : 'black'}`;
      if (state.opponentMode === 'local') {
        $(nameId).textContent = side === 'w' ? 'Người chơi 1 (Trắng)' : 'Người chơi 2 (Đen)';
      } else {
        const isHuman = side === state.aiColor;
        const rank = getAiRankInfo(state.aiLevel);
        $(nameId).textContent = isHuman
          ? `Bạn (${side === 'w' ? 'Trắng' : 'Đen'})`
          : `AI ${rank.title} ~${rank.elo} (${side === 'w' ? 'Trắng' : 'Đen'})`;
      }
      $(timeId).textContent = formatClockMs(state.clockMs[side]);
    };

    applyBar('topClockBar', 'topClockDot', 'topPlayerName', 'topClockTime', topSide);
    applyBar('bottomClockBar', 'bottomClockDot', 'bottomPlayerName', 'bottomClockTime', bottomSide);
  }

  function renderTimeControlSelector() {
    const catGrid = $('tcCategoryGrid');
    const presetList = $('tcPresetList');
    if (!catGrid || !presetList) return;

    const selectedCat = getSelectedCategory();
    $('activeTimeControlBadge').textContent = `${selectedCat.nameVi} · ${state.selectedPreset.label}`;
    $('tcDetailTitle').textContent = `${selectedCat.nameVi} (${selectedCat.nameEn})`;
    $('tcDetailRule').textContent = selectedCat.ruleSummary;
    $('tcDetailDesc').textContent = selectedCat.description;

    catGrid.innerHTML = '';
    state.timeControlCategories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tc-cat-btn ${cat.key === selectedCat.key ? 'active' : ''}`;
      btn.innerHTML = `<span class="tc-cat-name">${cat.nameVi}</span><span class="tc-cat-en">${cat.nameEn}</span>`;
      btn.addEventListener('click', () => {
        state.selectedCategoryKey = cat.key;
        if (cat.presets && cat.presets.length > 0) {
          state.selectedPreset = cat.presets[0];
        }
        renderTimeControlSelector();
      });
      catGrid.appendChild(btn);
    });

    presetList.innerHTML = '';
    (selectedCat.presets || []).forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${preset.id === state.selectedPreset.id ? 'btn-cyan' : 'btn-slate'}`;
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        state.selectedPreset = preset;
        renderTimeControlSelector();
      });
      presetList.appendChild(btn);
    });

    $('btnOppAi').className = `btn ${state.opponentMode === 'ai' ? 'btn-cyan' : 'btn-slate'}`;
    $('btnOppLocal').className = `btn ${state.opponentMode === 'local' ? 'btn-cyan' : 'btn-slate'}`;
    $('aiLevelGroup').classList.toggle('hidden', state.opponentMode !== 'ai');
    $('sideSelectRow')?.classList.toggle('hidden', state.opponentMode !== 'ai');

    if ($('btnSideWhite')) $('btnSideWhite').className = `btn ${state.preferredSide === 'w' ? 'btn-white' : 'btn-slate'}`;
    if ($('btnSideBlack')) $('btnSideBlack').className = `btn ${state.preferredSide === 'b' ? 'btn-cyan' : 'btn-slate'}`;
    if ($('btnSideRandom')) $('btnSideRandom').className = `btn ${state.preferredSide === 'random' ? 'btn-cyan' : 'btn-slate'}`;
    if ($('btnResumeMatch')) {
      $('btnResumeMatch').classList.toggle('hidden', !state.playMatchStarted || isPlayMatchEnded());
    }
  }

  async function refreshPlayOpeningBook() {
    const cat = getSelectedCategory();
    const strip = $('playOpeningStrip');
    if (!cat.allowOpeningBook) {
      strip?.classList.add('hidden');
      return;
    }
    try {
      const data = await apiJson(`/api/analysis/opening?fen=${encodeURIComponent(state.aiChess.fen())}`);
      state.playOpeningName = data?.opening || null;
      if (state.playOpeningName) {
        $('playOpeningName').textContent = `📖 ${state.playOpeningName}`;
        strip.classList.remove('hidden');
      } else {
        strip.classList.add('hidden');
      }
    } catch {
      strip?.classList.add('hidden');
    }
  }

  function setPlayFocus(enabled) {
    state.playFocus = !!enabled && state.activeTab === 'play';
    const appEl = $('chessApp');
    if (appEl) appEl.classList.toggle('play-focus', state.playFocus);
    if (state.playFocus) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function renderPlayAiTab() {
    renderChessBoard('playAiBoard', 'play', {
      fen: state.aiChess.fen(),
      flipped: state.opponentMode === 'ai' && state.aiColor === 'b',
      lastMove: state.aiLastMove,
      bestMoveUci: state.aiHint,
      onMove: handlePlayerAiMove,
    });

    renderTimeControlSelector();
    updateAiLevelUi();
    updateClockDom();

    const status = $('aiStatusText');
    const aiDrawReason = state.aiChess.getDrawReason();
    if (state.playManualResult) {
      status.textContent = state.playManualResult;
    } else if (state.clockFlaggedSide) {
      const winner = state.clockFlaggedSide === 'w' ? 'Đen' : 'Trắng';
      status.textContent = `Hết giờ! Quân ${winner} thắng theo đồng hồ.`;
    } else if (state.aiChess.isCheckmate()) {
      const winner = state.aiChess.turn === 'w' ? 'Đen' : 'Trắng';
      status.textContent = `Chiếu hết! Quân ${winner} giành chiến thắng.`;
    } else if (aiDrawReason) {
      status.textContent = aiDrawReason;
    } else if (state.clockPaused) {
      status.textContent = 'Đồng hồ đang tạm dừng. Nhấn "Tiếp tục" để thi đấu tiếp.';
    } else if (state.aiThinking) {
      status.textContent = 'Máy đang suy nghĩ nước đi...';
    } else if (state.opponentMode === 'local') {
      status.textContent = `Chế độ 2 người chơi · Đến lượt ${state.aiChess.turn === 'w' ? 'Trắng' : 'Đen'}.`;
    } else {
      status.textContent = state.aiChess.turn === state.aiColor
        ? `Đến lượt bạn (${state.aiColor === 'w' ? 'Trắng' : 'Đen'}).`
        : 'Đang chờ máy phản hồi...';
    }

    const hist = [];
    for (let i = 0; i < state.aiMovesSan.length; i += 2) {
      const num = i / 2 + 1;
      hist.push(`${num}. ${state.aiMovesSan[i]} ${state.aiMovesSan[i + 1] || ''}`);
    }
    $('aiMoveHistory').textContent = hist.length ? hist.join('  ') : 'Chưa có nước đi nào.';

    // Sync Focus Mode bar elements
    const selectedCat = getSelectedCategory();
    if ($('playFocusBadge')) $('playFocusBadge').textContent = `${selectedCat.nameVi} · ${state.selectedPreset.label}`;
    if ($('playFocusStatus')) $('playFocusStatus').textContent = status.textContent;
    if ($('btnFocusPauseLabel')) $('btnFocusPauseLabel').textContent = state.clockPaused ? 'Tiếp tục' : 'Tạm dừng';
  }

  async function startAiGame(playerColor, enterFocus = true) {
    stopChessClock();
    state.aiColor = playerColor;
    state.aiChess = new window.ChessCore();
    state.aiMovesSan = [];
    state.aiMovesVerbose = [];
    state.aiHint = null;
    state.aiLastMove = null;
    state.aiThinking = false;
    state.clockFlaggedSide = null;
    state.clockPaused = false;
    state.playOpeningName = null;
    state.playManualResult = null;
    state.playMatchStarted = true;
    const initMs = (state.selectedPreset?.initialSeconds || 300) * 1000;
    state.clockMs = { w: initMs, b: initMs };
    boardStates.play.selected = null;
    boardStates.play.prevFen = null;
    $('playOpeningStrip')?.classList.add('hidden');
    setPlayFocus(enterFocus);
    renderPlayAiTab();

    if (state.opponentMode === 'ai' && playerColor === 'b') {
      startChessClock();
      await triggerAiMove();
    }
  }

  async function handlePlayerAiMove(from, to) {
    if (state.aiThinking || state.clockPaused || isPlayMatchEnded()) return;
    if (state.opponentMode === 'ai' && state.aiChess.turn !== state.aiColor) return;

    const promoRes = await resolveMovePromotion(state.aiChess, from, to);
    if (!promoRes.valid) {
      renderPlayAiTab();
      return;
    }

    const moved = state.aiChess.move({ from, to, promotion: promoRes.promotion || 'q' });
    if (!moved) {
      renderPlayAiTab();
      return;
    }

    state.aiMovesSan.push(moved.san);
    state.aiMovesVerbose.push({
      ply: state.aiMovesVerbose.length + 1,
      color: moved.color,
      san: moved.san,
      uci: moved.uci,
      from: moved.from,
      to: moved.to,
      fenBefore: moved.fenBefore,
      fenAfter: moved.fenAfter,
    });
    state.aiLastMove = { from: moved.from, to: moved.to };
    state.aiHint = null;

    applyPostMoveClock(moved.color);
    if (!state.playFocus) setPlayFocus(true);
    if (!state.clockRunning && !isPlayMatchEnded()) {
      startChessClock();
    }

    renderPlayAiTab();
    refreshPlayOpeningBook();

    if (isPlayMatchEnded()) {
      stopChessClock();
      const reason = state.aiChess.getDrawReason();
      if (reason) showToast(reason);
    } else if (state.opponentMode === 'ai') {
      await triggerAiMove();
    }
  }

  function getNaturalAiDelayMs() {
    const catKey = state.selectedCategoryKey || 'blitz';
    const jitter = Math.floor(Math.random() * 450);
    if (catKey === 'bullet') return 600 + jitter;          // 0.6s - 1.05s
    if (catKey === 'blitz') return 1050 + jitter;          // 1.05s - 1.5s
    if (catKey === 'rapid') return 1450 + jitter;          // 1.45s - 1.9s
    return 1750 + jitter;                                  // 1.75s - 2.2s (Classical / Daily)
  }

  async function triggerAiMove() {
    if (isPlayMatchEnded() || state.clockPaused) return;
    state.aiThinking = true;
    renderPlayAiTab();
    const startTime = performance.now();
    const minDelayMs = getNaturalAiDelayMs();
    try {
      const thinkMs = state.selectedPreset?.aiThinkMs || 450;
      const uci = await engine.getAiMove(state.aiChess.fen(), state.aiLevel, thinkMs, state.aiChess.positionCounts);
      const elapsed = performance.now() - startTime;
      const remaining = minDelayMs - elapsed;
      if (remaining > 0) {
        await new Promise((r) => setTimeout(r, remaining));
      }
      if (isPlayMatchEnded() || state.clockPaused) return;
      if (uci && uci.length >= 4) {
        const res = state.aiChess.move(uci);
        if (res) {
          state.aiMovesSan.push(res.san);
          state.aiMovesVerbose.push({
            ply: state.aiMovesVerbose.length + 1,
            color: res.color,
            san: res.san,
            uci: res.uci,
            from: res.from,
            to: res.to,
            fenBefore: res.fenBefore,
            fenAfter: res.fenAfter,
          });
          state.aiLastMove = { from: res.from, to: res.to };
          applyPostMoveClock(res.color);
          if (isPlayMatchEnded()) {
            stopChessClock();
            const reason = state.aiChess.getDrawReason();
            if (reason) showToast(reason);
          }
          refreshPlayOpeningBook();
        }
      }
    } finally {
      state.aiThinking = false;
      renderPlayAiTab();
    }
  }

  function handleResignMatch() {
    if (isPlayMatchEnded()) {
      showToast('Ván đấu đã kết thúc.');
      return;
    }
    if (!window.confirm('Bạn chắc chắn muốn xin thua ván này?')) return;

    stopChessClock();
    state.aiThinking = false;
    if (state.opponentMode === 'local') {
      const loser = state.aiChess.turn === 'w' ? 'Trắng' : 'Đen';
      const winner = state.aiChess.turn === 'w' ? 'Đen' : 'Trắng';
      state.playManualResult = `Quân ${loser} xin thua. Quân ${winner} giành chiến thắng!`;
    } else {
      const aiSideName = state.aiColor === 'w' ? 'Đen' : 'Trắng';
      state.playManualResult = `Bạn đã xin thua. Máy AI (${aiSideName}) giành chiến thắng!`;
    }
    showToast(state.playManualResult);
    renderPlayAiTab();
  }

  async function handleOfferDraw() {
    if (isPlayMatchEnded()) {
      showToast('Ván đấu đã kết thúc.');
      return;
    }
    if (state.aiThinking) {
      showToast('Đợi máy đi xong nước hiện tại rồi hãy xin hòa.');
      return;
    }

    if (state.opponentMode === 'local') {
      if (!window.confirm('Hai người chơi đồng ý hòa ván cờ này?')) return;
      stopChessClock();
      state.playManualResult = 'Hòa cờ (Hai bên thỏa thuận hòa).';
      showToast(state.playManualResult);
      renderPlayAiTab();
      return;
    }

    // In AI mode: evaluate position from AI's perspective so AI accepts realistically
    if (state.aiMovesSan.length < 6) {
      showToast('Ván đấu mới bắt đầu, máy AI từ chối xin hòa!');
      return;
    }

    try {
      const evalRes = await engine.evaluate(state.aiChess.fen(), 2, 1);
      const sideToMove = state.aiChess.turn;
      const aiSide = state.aiColor === 'w' ? 'b' : 'w';
      const aiCp = sideToMove === aiSide ? evalRes.cp : -evalRes.cp;

      // AI accepts draw if losing, equal, or barely ahead (<= +0.6 pawns)
      if (aiCp <= 60) {
        stopChessClock();
        state.playManualResult = 'Hòa cờ (Máy AI đã đồng ý lời đề nghị hòa).';
        showToast(state.playManualResult);
        renderPlayAiTab();
      } else {
        showToast('Máy AI từ chối xin hòa vì đang có lợi thế hơn!');
      }
    } catch {
      stopChessClock();
      state.playManualResult = 'Hòa cờ (Hai bên thỏa thuận hòa).';
      showToast(state.playManualResult);
      renderPlayAiTab();
    }
  }

  async function requestAiHint() {
    if (state.aiThinking || isPlayMatchEnded()) return;
    state.aiThinking = true;
    renderPlayAiTab();
    try {
      state.aiHint = await engine.getAiMove(state.aiChess.fen(), 25, 900, state.aiChess.positionCounts);
    } finally {
      state.aiThinking = false;
      renderPlayAiTab();
    }
  }

  async function savePlayGame() {
    if (state.aiMovesVerbose.length === 0) {
      showToast('Chưa có nước đi nào để lưu.');
      return;
    }
    const cat = getSelectedCategory();
    const pgnParts = [];
    for (let i = 0; i < state.aiMovesSan.length; i += 2) {
      const num = i / 2 + 1;
      pgnParts.push(state.aiMovesSan[i + 1] ? `${num}. ${state.aiMovesSan[i]} ${state.aiMovesSan[i + 1]}` : `${num}. ${state.aiMovesSan[i]}`);
    }
    const whiteName = state.opponentMode === 'local'
      ? 'Người chơi 1'
      : (state.aiColor === 'w' ? 'Bạn' : `Máy AI (${state.aiLevel})`);
    const blackName = state.opponentMode === 'local'
      ? 'Người chơi 2'
      : (state.aiColor === 'b' ? 'Bạn' : `Máy AI (${state.aiLevel})`);

    try {
      await apiJson('/api/games', {
        method: 'POST',
        body: JSON.stringify({
          whiteName,
          blackName,
          timeControl: `${cat.nameVi} · ${state.selectedPreset.label}`,
          pgn: pgnParts.join(' '),
          initialFen: window.START_FEN,
          engineDepth: 3,
          report: null,
          moves: state.aiMovesVerbose,
        }),
      });
      showToast('Đã lưu ván thi đấu vào Lịch sử!');
      await loadSavedGames();
    } catch (err) {
      showToast(`Không thể lưu ván đấu: ${err.message}`);
    }
  }

  // ---------- Saved Games History Tab ----------
  async function loadSavedGames() {
    try {
      state.savedGames = await apiJson('/api/games');
      $('savedGameCountBadge').textContent = state.savedGames.length;
      renderHistoryTab();
    } catch {
      $('savedGamesList').innerHTML = `<p class="alert-error">Không tải được lịch sử ván đấu.</p>`;
    }
  }

  function renderHistoryTab() {
    const list = $('savedGamesList');
    if (state.savedGames.length === 0) {
      list.innerHTML = `<p class="muted small">Chưa có ván đấu nào được lưu. Hãy nhập hoặc đánh một ván ở tab <strong>Phân tích</strong> rồi nhấn <strong>Lưu ván đấu</strong>.</p>`;
      return;
    }

    list.innerHTML = '';
    state.savedGames.forEach((g) => {
      const item = document.createElement('div');
      item.className = 'history-item';
      const dateStr = new Date(g.createdAt).toLocaleString('vi-VN');
      item.innerHTML = `
        <div>
          <strong>${g.whiteName} vs ${g.blackName}</strong>
          <span class="opening-badge" style="margin-left:8px">${g.timeControl || 'Tự do'}</span>
          <div class="history-meta">
            ${g.moves?.length || 0} nước · Trắng: ${g.whiteAccuracy}% · Đen: ${g.blackAccuracy}% · Lưu lúc ${dateStr}
          </div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-cyan btn-load-game">Mở phân tích</button>
          <button type="button" class="btn btn-red btn-del-game">Xóa</button>
        </div>
      `;

      item.querySelector('.btn-load-game').addEventListener('click', () => {
        state.initialFen = g.initialFen || window.START_FEN;
        state.moves = g.moves || [];
        state.currentPly = state.moves.length;
        state.report = g.report || null;
        state.liveEval = null;
        boardStates.analyze.prevFen = null;
        switchTab('analyze');
        showToast('Đã tải ván đấu đã lưu!');
      });

      item.querySelector('.btn-del-game').addEventListener('click', async () => {
        try {
          await apiJson(`/api/games/${encodeURIComponent(g.id)}`, { method: 'DELETE' });
          showToast('Đã xóa ván đấu.');
          await loadSavedGames();
        } catch (err) {
          showToast(`Lỗi khi xóa: ${err.message}`);
        }
      });

      list.appendChild(item);
    });
  }

  // ---------- Import Modal ----------
  function setImportMode(mode) {
    state.importMode = mode;
    $('btnModePgn').className = `btn ${mode === 'pgn' ? 'btn-cyan' : 'btn-slate'}`;
    $('btnModeFen').className = `btn ${mode === 'fen' ? 'btn-cyan' : 'btn-slate'}`;
    $('importTextarea').placeholder = mode === 'pgn'
      ? 'Dán chuỗi PGN ván đấu...'
      : 'Dán chuỗi FEN thế cờ (ví dụ: rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1)...';
    $('importError').classList.add('hidden');
  }

  function confirmImport() {
    const text = $('importTextarea').value.trim();
    const errEl = $('importError');
    errEl.classList.add('hidden');

    if (state.importMode === 'pgn') {
      const parsed = window.ChessCore.parsePgn(text);
      if (!parsed.ok) {
        errEl.textContent = 'Định dạng PGN không hợp lệ. Hãy kiểm tra lại ký hiệu nước đi.';
        errEl.classList.remove('hidden');
        return;
      }
      state.initialFen = parsed.initialFen;
      state.moves = parsed.moves;
      state.currentPly = parsed.moves.length;
      state.report = null;
      state.liveEval = null;
    } else {
      const test = new window.ChessCore();
      if (!test.loadFen(text)) {
        errEl.textContent = 'Định dạng FEN không hợp lệ.';
        errEl.classList.remove('hidden');
        return;
      }
      state.initialFen = test.fen();
      state.moves = [];
      state.currentPly = 0;
      state.report = null;
      state.liveEval = null;
    }

    boardStates.analyze.prevFen = null;
    $('importModal').classList.add('hidden');
    switchTab('analyze');
    lookupOpening(getCurrentFen());
    showToast(`Đã tải ${state.importMode.toUpperCase()} thành công!`);
  }

  // ---------- Navigation & Init ----------
  function switchTab(tab) {
    state.activeTab = tab;
    if (tab !== 'play') setPlayFocus(false);
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tab}`);
    });
    renderAll();
  }

  function renderAll() {
    if (state.activeTab === 'analyze') renderAnalyzeTab();
    else if (state.activeTab === 'study') renderStudyTab();
    else if (state.activeTab === 'play') renderPlayAiTab();
    else if (state.activeTab === 'history') renderHistoryTab();
  }

  function bindEvents() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('btnFirst').addEventListener('click', () => jumpToPly(0));
    $('btnPrev').addEventListener('click', () => jumpToPly(state.currentPly - 1));
    $('btnNext').addEventListener('click', () => jumpToPly(state.currentPly + 1));
    $('btnLast').addEventListener('click', () => jumpToPly(state.moves.length));
    $('btnFlip').addEventListener('click', () => {
      state.flipped = !state.flipped;
      boardStates.analyze.skipNextAnim = true;
      renderAnalyzeTab();
    });
    $('btnResetBoard').addEventListener('click', () => {
      state.initialFen = window.START_FEN;
      state.moves = [];
      state.currentPly = 0;
      state.liveEval = null;
      state.report = null;
      state.openingName = null;
      boardStates.analyze.selected = null;
      boardStates.analyze.prevFen = null;
      renderAnalyzeTab();
    });

    $('btnAnalyzeFull').addEventListener('click', analyzeFullGame);
    $('btnCancelAnalysis').addEventListener('click', () => {
      state.isAnalyzing = false;
      engine.stop();
      renderAnalyzeTab();
    });
    $('btnSaveGame').addEventListener('click', saveCurrentGame);

    // Study
    $('btnNextPuzzle').addEventListener('click', () => {
      if (!state.puzzles.length) return;
      state.puzzleIndex = (state.puzzleIndex + 1) % state.puzzles.length;
      const nextP = state.puzzles[state.puzzleIndex];
      if (nextP) {
        delete nextP.solvedFen;
        delete nextP.lastMove;
      }
      state.puzzleFeedback = { status: 'idle', message: '' };
      state.puzzleHintVisible = false;
      boardStates.study.selected = null;
      boardStates.study.prevFen = null;
      renderStudyTab();
    });
    $('btnPuzzleHint').addEventListener('click', () => {
      state.puzzleHintVisible = !state.puzzleHintVisible;
      renderStudyTab();
    });
    $('btnLoadMistakes').addEventListener('click', extractMistakePuzzles);

    // Play / Competition Lobby
    $('btnOppAi').addEventListener('click', () => {
      state.opponentMode = 'ai';
      renderTimeControlSelector();
    });
    $('btnOppLocal').addEventListener('click', () => {
      state.opponentMode = 'local';
      renderTimeControlSelector();
    });
    $('btnSideWhite').addEventListener('click', () => {
      state.preferredSide = 'w';
      renderTimeControlSelector();
    });
    $('btnSideBlack').addEventListener('click', () => {
      state.preferredSide = 'b';
      renderTimeControlSelector();
    });
    $('btnSideRandom').addEventListener('click', () => {
      state.preferredSide = 'random';
      renderTimeControlSelector();
    });
    $('aiLevelSlider').addEventListener('input', (e) => {
      state.aiLevel = parseInt(e.target.value, 10);
      updateAiLevelUi();
      updateClockDom();
    });
    document.querySelectorAll('#aiPresetBtns [data-ai-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.aiLevel = parseInt(btn.getAttribute('data-ai-level'), 10);
        updateAiLevelUi();
        updateClockDom();
      });
    });
    const togglePauseClock = () => {
      if (isPlayMatchEnded()) return;
      state.clockPaused = !state.clockPaused;
      if (state.clockPaused) {
        stopChessClock();
      } else if (state.aiMovesSan.length > 0 || (state.opponentMode === 'ai' && state.aiColor === 'b')) {
        startChessClock();
      }
      renderPlayAiTab();
    };

    const launchSelectedMatch = () => {
      const chosenColor = state.opponentMode === 'local'
        ? 'w'
        : (state.preferredSide === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : state.preferredSide);
      startAiGame(chosenColor, true);
    };

    $('btnStartMatch').addEventListener('click', launchSelectedMatch);
    $('btnResumeMatch').addEventListener('click', () => {
      setPlayFocus(true);
      if (state.clockPaused) togglePauseClock();
      else renderPlayAiTab();
    });

    // Focus Mode dock buttons
    const exitToLobby = () => {
      if (state.clockRunning && !state.clockPaused) {
        state.clockPaused = true;
        stopChessClock();
      }
      setPlayFocus(false);
      renderPlayAiTab();
    };
    $('btnExitPlayFocus').addEventListener('click', exitToLobby);
    $('btnFocusSettings').addEventListener('click', exitToLobby);
    $('btnFocusRestart').addEventListener('click', launchSelectedMatch);
    $('btnFocusHint').addEventListener('click', requestAiHint);
    $('btnFocusPause').addEventListener('click', togglePauseClock);
    $('btnFocusDraw').addEventListener('click', handleOfferDraw);
    $('btnFocusResign').addEventListener('click', handleResignMatch);
    $('btnFocusSave').addEventListener('click', savePlayGame);

    // History
    $('btnRefreshHistory').addEventListener('click', loadSavedGames);

    // Import modal
    $('btnOpenImport').addEventListener('click', () => {
      $('importModal').classList.remove('hidden');
      setImportMode(state.importMode);
    });
    $('btnCloseImport').addEventListener('click', () => $('importModal').classList.add('hidden'));
    $('btnCancelImport').addEventListener('click', () => $('importModal').classList.add('hidden'));
    $('btnModePgn').addEventListener('click', () => setImportMode('pgn'));
    $('btnModeFen').addEventListener('click', () => setImportMode('fen'));
    $('btnSamplePgn').addEventListener('click', () => {
      setImportMode('pgn');
      $('importTextarea').value = SAMPLE_PGN;
    });
    $('btnConfirmImport').addEventListener('click', confirmImport);

    // Keyboard shortcuts in Analyze tab
    document.addEventListener('keydown', (e) => {
      if (state.activeTab !== 'analyze') return;
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowLeft') jumpToPly(state.currentPly - 1);
      else if (e.key === 'ArrowRight') jumpToPly(state.currentPly + 1);
      else if (e.key === 'Home') jumpToPly(0);
      else if (e.key === 'End') jumpToPly(state.moves.length);
    });
  }

  async function bootstrap() {
    bindEvents();

    const initialTab = $('chessApp')?.dataset.initialTab || 'analyze';
    state.activeTab = initialTab;

    try {
      const [cls, tc] = await Promise.all([
        apiJson('/api/analysis/classifications'),
        apiJson('/api/analysis/time-controls'),
      ]);
      state.classificationMeta = cls || {};
      state.timeControlCategories = tc || [];
      const defaultCat = state.timeControlCategories.find((c) => c.key === 'blitz') || state.timeControlCategories[0];
      if (defaultCat) {
        state.selectedCategoryKey = defaultCat.key;
        state.selectedPreset = defaultCat.presets?.[0] || state.selectedPreset;
        const initMs = state.selectedPreset.initialSeconds * 1000;
        state.clockMs = { w: initMs, b: initMs };
      }
    } catch {
      state.classificationMeta = {};
    }

    const mode = await engine.init();
    $('engineModeBadge').textContent = mode === 'stockfish'
      ? 'Động cơ: Stockfish WASM'
      : 'Động cơ: Alpha-Beta JS (tích hợp sẵn)';

    await Promise.all([loadPuzzles(), loadSavedGames()]);
    switchTab(initialTab);
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
