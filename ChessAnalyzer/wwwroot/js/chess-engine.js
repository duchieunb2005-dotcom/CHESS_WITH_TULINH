/**
 * Self-contained Chess Rules Engine + Hybrid Evaluator (Stockfish WASM + Built-in Alpha-Beta Fallback)
 * Works 100% offline in ASP.NET Core MVC without Node.js/npm.
 */
(function (global) {
  'use strict';

  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const FILES = 'abcdefgh';

  const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

  // Piece-square tables from White's perspective (rank 8 at index 0 -> rank 1 at index 7)
  const PST = {
    p: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5, 5, 10, 25, 25, 10, 5, 5],
      [0, 0, 0, 22, 22, 0, 0, 0],
      [5, -5, -10, 0, 0, -10, -5, 5],
      [5, 10, 10, -20, -20, 10, 10, 5],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    n: [
      [-50, -40, -30, -30, -30, -30, -40, -50],
      [-40, -20, 0, 0, 0, 0, -20, -40],
      [-30, 0, 10, 15, 15, 10, 0, -30],
      [-30, 5, 15, 20, 20, 15, 5, -30],
      [-30, 0, 15, 20, 20, 15, 0, -30],
      [-30, 5, 10, 15, 15, 10, 5, -30],
      [-40, -20, 0, 5, 5, 0, -20, -40],
      [-50, -40, -30, -30, -30, -30, -40, -50],
    ],
    b: [
      [-20, -10, -10, -10, -10, -10, -10, -20],
      [-10, 0, 0, 0, 0, 0, 0, -10],
      [-10, 0, 5, 10, 10, 5, 0, -10],
      [-10, 5, 5, 10, 10, 5, 5, -10],
      [-10, 0, 10, 10, 10, 10, 0, -10],
      [-10, 10, 10, 10, 10, 10, 10, -10],
      [-10, 5, 0, 0, 0, 0, 5, -10],
      [-20, -10, -10, -10, -10, -10, -10, -20],
    ],
    r: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [5, 10, 10, 10, 10, 10, 10, 5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [0, 0, 0, 5, 5, 0, 0, 0],
    ],
    q: [
      [-20, -10, -10, -5, -5, -10, -10, -20],
      [-10, 0, 0, 0, 0, 0, 0, -10],
      [-10, 0, 5, 5, 5, 5, 0, -10],
      [-5, 0, 5, 5, 5, 5, 0, -5],
      [0, 0, 5, 5, 5, 5, 0, -5],
      [-10, 5, 5, 5, 5, 5, 0, -10],
      [-10, 0, 5, 0, 0, 0, 0, -10],
      [-20, -10, -10, -5, -5, -10, -10, -20],
    ],
    k: [
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-20, -30, -30, -40, -40, -30, -30, -20],
      [-10, -20, -20, -20, -20, -20, -20, -10],
      [20, 20, 0, 0, 0, 0, 20, 20],
      [20, 30, 10, 0, 0, 10, 30, 20],
    ],
  };

  function toSq(r, c) {
    return FILES[c] + (8 - r);
  }

  function fromSq(sq) {
    if (!sq || sq.length !== 2) return null;
    const c = FILES.indexOf(sq[0]);
    const r = 8 - parseInt(sq[1], 10);
    if (c < 0 || c > 7 || r < 0 || r > 7 || Number.isNaN(r)) return null;
    return [r, c];
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function opp(color) {
    return color === 'w' ? 'b' : 'w';
  }

  class ChessCore {
    static positionKey(fen) {
      if (!fen) return '';
      const parts = fen.trim().split(/\s+/);
      return parts.slice(0, 4).join(' ');
    }

    constructor(fen = START_FEN) {
      this.positionCounts = new Map();
      this.consecutiveChecks = { w: 0, b: 0 };
      this.reset();
      if (fen && fen !== START_FEN) {
        if (!this.loadFen(fen)) {
          throw new Error('Invalid FEN');
        }
      }
    }

    reset() {
      this.loadFen(START_FEN);
    }

    clone() {
      const copy = Object.create(ChessCore.prototype);
      copy.grid = this.grid.map((row) => row.map((p) => (p ? { ...p } : null)));
      copy.turn = this.turn;
      copy.castling = { ...this.castling };
      copy.epSquare = this.epSquare;
      copy.halfmove = this.halfmove;
      copy.fullmove = this.fullmove;
      copy.positionCounts = new Map();
      copy.consecutiveChecks = { w: 0, b: 0 };
      return copy;
    }

    loadFen(fen) {
      if (!fen || typeof fen !== 'string') return false;
      const parts = fen.trim().split(/\s+/);
      if (parts.length < 2) return false;

      const rows = parts[0].split('/');
      if (rows.length !== 8) return false;

      const grid = [];
      let wk = 0;
      let bk = 0;

      for (let r = 0; r < 8; r++) {
        const row = [];
        for (const ch of rows[r]) {
          if (ch >= '1' && ch <= '8') {
            for (let k = 0; k < parseInt(ch, 10); k++) row.push(null);
          } else if ('pnbrqkPNBRQK'.includes(ch)) {
            const color = ch === ch.toUpperCase() ? 'w' : 'b';
            const type = ch.toLowerCase();
            if (type === 'k') {
              if (color === 'w') wk++;
              else bk++;
            }
            row.push({ color, type });
          } else {
            return false;
          }
        }
        if (row.length !== 8) return false;
        grid.push(row);
      }

      if (wk !== 1 || bk !== 1) return false;
      const turn = parts[1];
      if (turn !== 'w' && turn !== 'b') return false;

      const castlingStr = parts[2] || '-';
      const castling = {
        K: castlingStr.includes('K'),
        Q: castlingStr.includes('Q'),
        k: castlingStr.includes('k'),
        q: castlingStr.includes('q'),
      };

      const ep = parts[3] && parts[3] !== '-' && fromSq(parts[3]) ? parts[3] : null;
      const halfmove = parseInt(parts[4] || '0', 10) || 0;
      const fullmove = parseInt(parts[5] || '1', 10) || 1;

      this.grid = grid;
      this.turn = turn;
      this.castling = castling;
      this.epSquare = ep;
      this.halfmove = halfmove;
      this.fullmove = fullmove;
      this.positionCounts = new Map();
      this.positionCounts.set(ChessCore.positionKey(this.fen()), 1);
      this.consecutiveChecks = { w: 0, b: 0 };
      return true;
    }

    fen() {
      const rows = [];
      for (let r = 0; r < 8; r++) {
        let str = '';
        let empty = 0;
        for (let c = 0; c < 8; c++) {
          const p = this.grid[r][c];
          if (!p) {
            empty++;
          } else {
            if (empty > 0) {
              str += empty;
              empty = 0;
            }
            str += p.color === 'w' ? p.type.toUpperCase() : p.type;
          }
        }
        if (empty > 0) str += empty;
        rows.push(str);
      }
      const cStr =
        (this.castling.K ? 'K' : '') +
        (this.castling.Q ? 'Q' : '') +
        (this.castling.k ? 'k' : '') +
        (this.castling.q ? 'q' : '') || '-';
      return `${rows.join('/')} ${this.turn} ${cStr} ${this.epSquare || '-'} ${this.halfmove} ${this.fullmove}`;
    }

    board() {
      return this.grid;
    }

    findKing(color) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.grid[r][c];
          if (p && p.color === color && p.type === 'k') return [r, c];
        }
      }
      return null;
    }

    isSquareAttacked(r, c, byColor) {
      // Pawns
      const pawnDir = byColor === 'w' ? 1 : -1;
      for (const dc of [-1, 1]) {
        const pr = r + pawnDir;
        const pc = c + dc;
        if (inBounds(pr, pc)) {
          const p = this.grid[pr][pc];
          if (p && p.color === byColor && p.type === 'p') return true;
        }
      }

      // Knights
      const knightD = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
      for (const [dr, dc] of knightD) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc)) {
          const p = this.grid[nr][nc];
          if (p && p.color === byColor && p.type === 'n') return true;
        }
      }

      // King
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const kr = r + dr;
          const kc = c + dc;
          if (inBounds(kr, kc)) {
            const p = this.grid[kr][kc];
            if (p && p.color === byColor && p.type === 'k') return true;
          }
        }
      }

      // Orthogonal sliders (R, Q)
      const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of ortho) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = this.grid[nr][nc];
          if (p) {
            if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }

      // Diagonal sliders (B, Q)
      const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (const [dr, dc] of diag) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const p = this.grid[nr][nc];
          if (p) {
            if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
            break;
          }
          nr += dr;
          nc += dc;
        }
      }

      return false;
    }

    inCheck(color = this.turn) {
      const king = this.findKing(color);
      if (!king) return false;
      return this.isSquareAttacked(king[0], king[1], opp(color));
    }

    _generatePseudoMoves(color) {
      const moves = [];
      const enemy = opp(color);

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = this.grid[r][c];
          if (!p || p.color !== color) continue;

          if (p.type === 'p') {
            const dir = color === 'w' ? -1 : 1;
            const startRank = color === 'w' ? 6 : 1;
            const promoRank = color === 'w' ? 0 : 7;

            const r1 = r + dir;
            if (inBounds(r1, c) && !this.grid[r1][c]) {
              if (r1 === promoRank) {
                for (const promo of ['q', 'r', 'b', 'n']) {
                  moves.push({ fr: r, fc: c, tr: r1, tc: c, piece: 'p', promotion: promo });
                }
              } else {
                moves.push({ fr: r, fc: c, tr: r1, tc: c, piece: 'p' });
                const r2 = r + dir * 2;
                if (r === startRank && !this.grid[r2][c]) {
                  moves.push({ fr: r, fc: c, tr: r2, tc: c, piece: 'p', doublePawn: true });
                }
              }
            }

            for (const dc of [-1, 1]) {
              const tc = c + dc;
              if (!inBounds(r1, tc)) continue;
              const target = this.grid[r1][tc];
              if (target && target.color === enemy) {
                if (r1 === promoRank) {
                  for (const promo of ['q', 'r', 'b', 'n']) {
                    moves.push({ fr: r, fc: c, tr: r1, tc, piece: 'p', captured: target.type, promotion: promo });
                  }
                } else {
                  moves.push({ fr: r, fc: c, tr: r1, tc, piece: 'p', captured: target.type });
                }
              } else if (this.epSquare && toSq(r1, tc) === this.epSquare) {
                moves.push({ fr: r, fc: c, tr: r1, tc, piece: 'p', captured: 'p', enPassant: true });
              }
            }
          } else if (p.type === 'n') {
            const deltas = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
            for (const [dr, dc] of deltas) {
              const nr = r + dr;
              const nc = c + dc;
              if (!inBounds(nr, nc)) continue;
              const t = this.grid[nr][nc];
              if (!t || t.color === enemy) {
                moves.push({ fr: r, fc: c, tr: nr, tc: nc, piece: 'n', captured: t?.type });
              }
            }
          } else if (p.type === 'b' || p.type === 'r' || p.type === 'q') {
            const dirs = [];
            if (p.type !== 'r') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
            if (p.type !== 'b') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
            for (const [dr, dc] of dirs) {
              let nr = r + dr;
              let nc = c + dc;
              while (inBounds(nr, nc)) {
                const t = this.grid[nr][nc];
                if (!t) {
                  moves.push({ fr: r, fc: c, tr: nr, tc: nc, piece: p.type });
                } else {
                  if (t.color === enemy) {
                    moves.push({ fr: r, fc: c, tr: nr, tc: nc, piece: p.type, captured: t.type });
                  }
                  break;
                }
                nr += dr;
                nc += dc;
              }
            }
          } else if (p.type === 'k') {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr;
                const nc = c + dc;
                if (!inBounds(nr, nc)) continue;
                const t = this.grid[nr][nc];
                if (!t || t.color === enemy) {
                  moves.push({ fr: r, fc: c, tr: nr, tc: nc, piece: 'k', captured: t?.type });
                }
              }
            }

            // Castling
            const homeRank = color === 'w' ? 7 : 0;
            if (r === homeRank && c === 4 && !this.isSquareAttacked(homeRank, 4, enemy)) {
              const canK = color === 'w' ? this.castling.K : this.castling.k;
              const canQ = color === 'w' ? this.castling.Q : this.castling.q;
              if (
                canK &&
                !this.grid[homeRank][5] &&
                !this.grid[homeRank][6] &&
                this.grid[homeRank][7]?.type === 'r' &&
                this.grid[homeRank][7]?.color === color &&
                !this.isSquareAttacked(homeRank, 5, enemy) &&
                !this.isSquareAttacked(homeRank, 6, enemy)
              ) {
                moves.push({ fr: homeRank, fc: 4, tr: homeRank, tc: 6, piece: 'k', castle: 'K' });
              }
              if (
                canQ &&
                !this.grid[homeRank][3] &&
                !this.grid[homeRank][2] &&
                !this.grid[homeRank][1] &&
                this.grid[homeRank][0]?.type === 'r' &&
                this.grid[homeRank][0]?.color === color &&
                !this.isSquareAttacked(homeRank, 3, enemy) &&
                !this.isSquareAttacked(homeRank, 2, enemy)
              ) {
                moves.push({ fr: homeRank, fc: 4, tr: homeRank, tc: 2, piece: 'k', castle: 'Q' });
              }
            }
          }
        }
      }
      return moves;
    }

    _applyRaw(m) {
      const p = this.grid[m.fr][m.fc];
      const color = p.color;
      this.grid[m.fr][m.fc] = null;

      if (m.enPassant) {
        const capRank = color === 'w' ? m.tr + 1 : m.tr - 1;
        this.grid[capRank][m.tc] = null;
      }

      this.grid[m.tr][m.tc] = { color, type: m.promotion || p.type };

      if (m.castle === 'K') {
        this.grid[m.fr][5] = this.grid[m.fr][7];
        this.grid[m.fr][7] = null;
      } else if (m.castle === 'Q') {
        this.grid[m.fr][3] = this.grid[m.fr][0];
        this.grid[m.fr][0] = null;
      }

      // Castling rights update
      if (p.type === 'k') {
        if (color === 'w') { this.castling.K = false; this.castling.Q = false; }
        else { this.castling.k = false; this.castling.q = false; }
      }
      if (m.fr === 7 && m.fc === 0 || m.tr === 7 && m.tc === 0) this.castling.Q = false;
      if (m.fr === 7 && m.fc === 7 || m.tr === 7 && m.tc === 7) this.castling.K = false;
      if (m.fr === 0 && m.fc === 0 || m.tr === 0 && m.tc === 0) this.castling.q = false;
      if (m.fr === 0 && m.fc === 7 || m.tr === 0 && m.tc === 7) this.castling.k = false;

      // En passant square
      if (m.doublePawn) {
        this.epSquare = toSq((m.fr + m.tr) / 2, m.fc);
      } else {
        this.epSquare = null;
      }

      if (p.type === 'p' || m.captured) this.halfmove = 0;
      else this.halfmove++;

      if (color === 'b') this.fullmove++;
      this.turn = opp(color);
    }

    legalMoves(fromSquare = null) {
      const color = this.turn;
      const pseudo = this._generatePseudoMoves(color);
      const legal = [];

      for (const m of pseudo) {
        if (fromSquare && toSq(m.fr, m.fc) !== fromSquare) continue;
        const sim = this.clone();
        sim._applyRaw(m);
        if (!sim.inCheck(color)) {
          legal.push({
            ...m,
            color,
            from: toSq(m.fr, m.fc),
            to: toSq(m.tr, m.tc),
            uci: toSq(m.fr, m.fc) + toSq(m.tr, m.tc) + (m.promotion || ''),
          });
        }
      }
      return legal;
    }

    _formatSan(chosen, allLegal) {
      let san = '';
      if (chosen.castle === 'K') {
        san = 'O-O';
      } else if (chosen.castle === 'Q') {
        san = 'O-O-O';
      } else {
        if (chosen.piece === 'p') {
          if (chosen.captured) san += FILES[chosen.fc] + 'x';
          san += chosen.to;
          if (chosen.promotion) san += '=' + chosen.promotion.toUpperCase();
        } else {
          san += chosen.piece.toUpperCase();
          const ambiguous = allLegal.filter(
            (o) =>
              o.piece === chosen.piece &&
              o.to === chosen.to &&
              o.from !== chosen.from
          );
          if (ambiguous.length > 0) {
            const sameFile = ambiguous.some((o) => o.fc === chosen.fc);
            const sameRank = ambiguous.some((o) => o.fr === chosen.fr);
            if (!sameFile) san += FILES[chosen.fc];
            else if (!sameRank) san += String(8 - chosen.fr);
            else san += chosen.from;
          }
          if (chosen.captured) san += 'x';
          san += chosen.to;
        }
      }

      const sim = this.clone();
      sim._applyRaw(chosen);
      if (sim.inCheck(sim.turn)) {
        san += sim.legalMoves().length === 0 ? '#' : '+';
      }
      return san;
    }

    move(input) {
      const allLegal = this.legalMoves();
      let chosen = null;

      if (typeof input === 'string') {
        const cleaned = input.trim().replace(/[+#!?]+$/g, '');
        // Try UCI first (e.g., e2e4, e7e8q)
        if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(cleaned)) {
          const uciLower = cleaned.toLowerCase();
          chosen = allLegal.find((m) => m.uci === uciLower) ||
                   allLegal.find((m) => m.from === uciLower.slice(0, 2) && m.to === uciLower.slice(2, 4) && (!m.promotion || m.promotion === 'q'));
        }
        // Try SAN
        if (!chosen) {
          const normalized = cleaned.replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O');
          for (const m of allLegal) {
            const mSan = this._formatSan(m, allLegal).replace(/[+#]+$/g, '');
            if (mSan === normalized) {
              chosen = m;
              break;
            }
          }
        }
      } else if (input && input.from && input.to) {
        const promo = input.promotion || 'q';
        chosen = allLegal.find(
          (m) =>
            m.from === input.from &&
            m.to === input.to &&
            (!m.promotion || m.promotion === promo)
        );
      }

      if (!chosen) return null;

      const fenBefore = this.fen();
      const san = this._formatSan(chosen, allLegal);
      this._applyRaw(chosen);
      const fenAfter = this.fen();

      // Track position repetitions (only repeated identical positions trigger threefold draw)
      const keyAfter = ChessCore.positionKey(fenAfter);
      this.positionCounts.set(keyAfter, (this.positionCounts.get(keyAfter) || 0) + 1);

      return {
        color: chosen.color,
        from: chosen.from,
        to: chosen.to,
        piece: chosen.piece,
        captured: chosen.captured || null,
        promotion: chosen.promotion || null,
        uci: chosen.uci,
        san,
        fenBefore,
        fenAfter,
      };
    }

    isCheckmate() {
      return this.inCheck(this.turn) && this.legalMoves().length === 0;
    }

    isStalemate() {
      return !this.inCheck(this.turn) && this.legalMoves().length === 0;
    }

    isThreefoldRepetition() {
      if (this.isCheckmate()) return false;
      const currentKey = ChessCore.positionKey(this.fen());
      if ((this.positionCounts.get(currentKey) || 0) >= 3) return true;
      for (const count of this.positionCounts.values()) {
        if (count >= 3) return true;
      }
      return false;
    }

    isFiftyMoveDraw() {
      return !this.isCheckmate() && this.halfmove >= 100;
    }

    getDrawReason() {
      if (this.isCheckmate()) return null;
      if (this.isStalemate()) return 'Hòa cờ (Hết nước đi - Stalemate).';
      if (this.isThreefoldRepetition()) {
        return this.inCheck(this.turn)
          ? 'Hòa cờ (Chiếu lặp lại cùng thế cờ 3 lần).'
          : 'Hòa cờ (Lặp lại thế cờ 3 lần).';
      }
      if (this.isFiftyMoveDraw()) return 'Hòa cờ (Luật 50 nước).';
      return null;
    }

    isDraw() {
      return this.getDrawReason() !== null;
    }

    isGameOver() {
      return this.legalMoves().length === 0 || this.isDraw();
    }

    static getHistoryDrawReason(initialFen, moves) {
      const counts = new Map();
      const startKey = ChessCore.positionKey(initialFen);
      counts.set(startKey, 1);

      for (const m of moves) {
        const key = ChessCore.positionKey(m.fenAfter);
        counts.set(key, (counts.get(key) || 0) + 1);
      }

      const lastFen = moves.length ? moves[moves.length - 1].fenAfter : initialFen;
      const chess = new ChessCore(lastFen);
      if (chess.isCheckmate()) return null;
      if (chess.isStalemate()) return 'Hòa cờ (Hết nước đi - Stalemate).';
      for (const c of counts.values()) {
        if (c >= 3) {
          return chess.inCheck(chess.turn)
            ? 'Hòa cờ (Chiếu lặp lại cùng thế cờ 3 lần).'
            : 'Hòa cờ (Lặp lại thế cờ 3 lần).';
        }
      }
      if (chess.halfmove >= 100) return 'Hòa cờ (Luật 50 nước).';
      return null;
    }

    static parsePgn(pgnText) {
      if (!pgnText || typeof pgnText !== 'string') return { ok: false };
      const headers = {};
      const headerRegex = /\[(\w+)\s+"([^"]*)"\]/g;
      let match;
      while ((match = headerRegex.exec(pgnText)) !== null) {
        headers[match[1]] = match[2];
      }

      const initialFen = headers.FEN || START_FEN;
      let game;
      try {
        game = new ChessCore(initialFen);
      } catch {
        return { ok: false };
      }

      // Strip headers, comments, variations
      let body = pgnText
        .replace(/\[[^\]]*\]/g, ' ')
        .replace(/\{[^}]*\}/g, ' ')
        .replace(/;[^\n]*/g, ' ');

      // Strip nested parenthetical variations
      let prev;
      do {
        prev = body;
        body = body.replace(/\([^()]*\)/g, ' ');
      } while (body !== prev);

      const tokens = body
        .replace(/\$\d+/g, ' ')
        .replace(/\d+\.(\.\.)?/g, ' ')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t && !['1-0', '0-1', '1/2-1/2', '*'].includes(t));

      if (tokens.length === 0) return { ok: false };

      const moves = [];
      for (let i = 0; i < tokens.length; i++) {
        const res = game.move(tokens[i]);
        if (!res) return { ok: false };
        moves.push({
          ply: i + 1,
          color: res.color,
          san: res.san,
          uci: res.uci,
          from: res.from,
          to: res.to,
          fenBefore: res.fenBefore,
          fenAfter: res.fenAfter,
        });
      }

      return { ok: true, initialFen, headers, moves };
    }
  }

  const PST_KING_EG = [
    [-50, -30, -20, -15, -15, -20, -30, -50],
    [-30, -15, 0, 5, 5, 0, -15, -30],
    [-20, 0, 18, 25, 25, 18, 0, -20],
    [-15, 5, 25, 35, 35, 25, 5, -15],
    [-15, 5, 25, 35, 35, 25, 5, -15],
    [-20, 0, 18, 25, 25, 18, 0, -20],
    [-30, -15, 0, 5, 5, 0, -15, -30],
    [-50, -30, -20, -15, -15, -20, -30, -50],
  ];

  const PASSED_PAWN_MG = [0, 10, 16, 26, 44, 72, 110, 0];
  const PASSED_PAWN_EG = [0, 18, 30, 52, 85, 135, 195, 0];

  // Grandmaster Opening Book (normalized 4-field FEN -> strong book moves)
  const AI_OPENING_BOOK = {
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
    // Replies to 1. e4
    'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -': ['c7c5', 'e7e5', 'e7e6', 'c7c6'],
    'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['g1f3', 'f1c4', 'b1c3'],
    'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['b8c6', 'g8f6'],
    'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['f1b5', 'f1c4', 'd2d4'],
    // Ruy Lopez & Italian
    'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['a7a6', 'g8f6'],
    'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['b5a4', 'b5c6'],
    'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['f8c5', 'g8f6'],
    'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['c2c3', 'd2d3', 'e1g1'],
    'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': ['d2d3', 'f3g5', 'e1g1'],
    // Sicilian Defense
    'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['g1f3', 'b1c3'],
    'rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['d7d6', 'b8c6', 'e7e6'],
    'rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['d2d4', 'f1b5'],
    'rnbqkbnr/pp2pppp/3p4/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq -': ['c5d4'],
    'rnbqkbnr/pp2pppp/3p4/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq -': ['f3d4'],
    'rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': ['g8f6'],
    'rnbqkb1r/pp2pppp/3p1n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq -': ['b1c3'],
    'rnbqkb1r/pp2pppp/3p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R b KQkq -': ['a7a6', 'b8c6', 'g7g6'],
    // French & Caro-Kann
    'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4'],
    'rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq -': ['d7d5'],
    'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['d2d4'],
    'rnbqkbnr/pp1ppppp/2p5/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq -': ['d7d5'],
    // Replies to 1. d4 (QGD, Slav, Catalan, King's Indian)
    'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -': ['g8f6', 'd7d5'],
    'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': ['c2c4', 'g1f3'],
    'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': ['c2c4', 'g1f3'],
    'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -': ['e7e6', 'c7c6'],
    'rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -': ['e7e6', 'g7g6'],
    // Slav & Semi-Slav
    'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['g1f3', 'b1c3'],
    'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq -': ['g8f6'],
    'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq -': ['b1c3', 'e2e3'],
    'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq -': ['d5c4', 'e7e6'],
    // Catalan
    'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['g1f3', 'g2g3', 'b1c3'],
    'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR b KQkq -': ['d7d5', 'f8b4'],
    'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PP1P/RNBQKBNR w KQkq -': ['f1g2', 'g1f3'],
    'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR b KQkq -': ['f8e7', 'd5c4'],
    'rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR w KQkq -': ['g1f3'],
    // King's Indian
    'rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': ['b1c3', 'g1f3'],
    'rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': ['f8g7', 'd7d5'],
    // English Opening
    'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq -': ['e7e5', 'g8f6', 'c7c5'],
  };

  const TT_EXACT = 0;
  const TT_LOWER = 1;
  const TT_UPPER = 2;

  /**
   * Upgraded Master-grade JavaScript Chess Engine:
   * - Grandmaster Opening Book (35+ main lines incl. Slav & Catalan)
   * - Tapered Midgame / Endgame Evaluation (Passed pawns, Rook files, King activity, Mop-up)
   * - Iterative Deepening + Transposition Table + Null-Move Pruning + LMR + Killer Moves
   * - 8-ply Quiescence Search + Check Extensions
   */
  class JsAlphaBetaEngine {
    static lookupBook(fen) {
      const key = ChessCore.positionKey(fen).replace(/\s+[a-h][36]$/, ' -');
      return AI_OPENING_BOOK[key] || null;
    }

    static evaluateStatic(chess) {
      const g = chess.grid;
      let mgWhite = 0;
      let egWhite = 0;
      let phase = 0;
      let whiteBishops = 0;
      let blackBishops = 0;
      let whiteUndeveloped = 0;
      let blackUndeveloped = 0;
      let whiteQueenMoved = true;
      let blackQueenMoved = true;
      const whitePawnFiles = [0, 0, 0, 0, 0, 0, 0, 0];
      const blackPawnFiles = [0, 0, 0, 0, 0, 0, 0, 0];
      const whitePawns = [];
      const blackPawns = [];
      const whiteRooks = [];
      const blackRooks = [];
      let wkPos = null;
      let bkPos = null;

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = g[r][c];
          if (!p) continue;
          const base = PIECE_VALUES[p.type] || 0;
          const table = PST[p.type];
          const pstMg = p.color === 'w' ? table[r][c] : table[7 - r][c];
          const pstEg = p.type === 'k'
            ? (p.color === 'w' ? PST_KING_EG[r][c] : PST_KING_EG[7 - r][c])
            : pstMg;

          if (p.type === 'n' || p.type === 'b') phase += 1;
          else if (p.type === 'r') phase += 2;
          else if (p.type === 'q') phase += 4;

          if (p.color === 'w') {
            mgWhite += base + pstMg;
            egWhite += base + pstEg;
            if (p.type === 'b') whiteBishops++;
            if (p.type === 'p') { whitePawnFiles[c]++; whitePawns.push([r, c]); }
            if (p.type === 'r') whiteRooks.push([r, c]);
            if (p.type === 'k') wkPos = [r, c];
            if (r === 7 && (p.type === 'n' || p.type === 'b')) whiteUndeveloped++;
            if (r === 7 && c === 3 && p.type === 'q') whiteQueenMoved = false;
          } else {
            mgWhite -= base + pstMg;
            egWhite -= base + pstEg;
            if (p.type === 'b') blackBishops++;
            if (p.type === 'p') { blackPawnFiles[c]++; blackPawns.push([r, c]); }
            if (p.type === 'r') blackRooks.push([r, c]);
            if (p.type === 'k') bkPos = [r, c];
            if (r === 0 && (p.type === 'n' || p.type === 'b')) blackUndeveloped++;
            if (r === 0 && c === 3 && p.type === 'q') blackQueenMoved = false;
          }
        }
      }

      const clampedPhase = Math.min(24, phase);

      // 1. Bishop pair bonus
      if (whiteBishops >= 2) { mgWhite += 32; egWhite += 45; }
      if (blackBishops >= 2) { mgWhite -= 32; egWhite -= 45; }

      // 2. Pawn structure: doubled, isolated, passed & connected pawns
      for (let f = 0; f < 8; f++) {
        if (whitePawnFiles[f] > 1) {
          const pen = 14 * (whitePawnFiles[f] - 1);
          mgWhite -= pen; egWhite -= pen + 4;
        }
        if (blackPawnFiles[f] > 1) {
          const pen = 14 * (blackPawnFiles[f] - 1);
          mgWhite += pen; egWhite += pen + 4;
        }

        const wAdj = (f > 0 ? whitePawnFiles[f - 1] : 0) + (f < 7 ? whitePawnFiles[f + 1] : 0);
        if (whitePawnFiles[f] > 0 && wAdj === 0) { mgWhite -= 11; egWhite -= 15; }

        const bAdj = (f > 0 ? blackPawnFiles[f - 1] : 0) + (f < 7 ? blackPawnFiles[f + 1] : 0);
        if (blackPawnFiles[f] > 0 && bAdj === 0) { mgWhite += 11; egWhite += 15; }
      }

      // Passed pawns (huge factor in middlegame/endgame strength)
      for (const [r, c] of whitePawns) {
        let passed = true;
        for (const [br, bc] of blackPawns) {
          if (Math.abs(bc - c) <= 1 && br < r) { passed = false; break; }
        }
        if (passed) {
          const rankIdx = 7 - r;
          mgWhite += PASSED_PAWN_MG[rankIdx];
          egWhite += PASSED_PAWN_EG[rankIdx];
        }
        // Defended pawn chain bonus
        if (r < 7 && ((c > 0 && g[r + 1][c - 1]?.color === 'w' && g[r + 1][c - 1]?.type === 'p') ||
            (c < 7 && g[r + 1][c + 1]?.color === 'w' && g[r + 1][c + 1]?.type === 'p'))) {
          mgWhite += 7; egWhite += 9;
        }
      }

      for (const [r, c] of blackPawns) {
        let passed = true;
        for (const [wr, wc] of whitePawns) {
          if (Math.abs(wc - c) <= 1 && wr > r) { passed = false; break; }
        }
        if (passed) {
          const rankIdx = r;
          mgWhite -= PASSED_PAWN_MG[rankIdx];
          egWhite -= PASSED_PAWN_EG[rankIdx];
        }
        if (r > 0 && ((c > 0 && g[r - 1][c - 1]?.color === 'b' && g[r - 1][c - 1]?.type === 'p') ||
            (c < 7 && g[r - 1][c + 1]?.color === 'b' && g[r - 1][c + 1]?.type === 'p'))) {
          mgWhite -= 7; egWhite -= 9;
        }
      }

      // 3. Rooks on open / semi-open files & 7th rank
      for (const [r, c] of whiteRooks) {
        if (whitePawnFiles[c] === 0) {
          const bonus = blackPawnFiles[c] === 0 ? 24 : 12;
          mgWhite += bonus; egWhite += bonus;
        }
        if (r === 1) { mgWhite += 22; egWhite += 32; }
      }
      for (const [r, c] of blackRooks) {
        if (blackPawnFiles[c] === 0) {
          const bonus = whitePawnFiles[c] === 0 ? 24 : 12;
          mgWhite -= bonus; egWhite -= bonus;
        }
        if (r === 6) { mgWhite -= 22; egWhite -= 32; }
      }

      // 4. King safety & opening discipline
      if (clampedPhase >= 12) {
        if (wkPos && wkPos[0] === 7 && (wkPos[1] >= 6 || wkPos[1] <= 2)) {
          const shieldCols = wkPos[1] >= 6 ? [5, 6, 7] : [0, 1, 2];
          for (const sc of shieldCols) {
            if (g[6][sc]?.color === 'w' && g[6][sc]?.type === 'p') mgWhite += 14;
          }
        }
        if (bkPos && bkPos[0] === 0 && (bkPos[1] >= 6 || bkPos[1] <= 2)) {
          const shieldCols = bkPos[1] >= 6 ? [5, 6, 7] : [0, 1, 2];
          for (const sc of shieldCols) {
            if (g[1][sc]?.color === 'b' && g[1][sc]?.type === 'p') mgWhite -= 14;
          }
        }
        // Discourage early Queen wandering before minor pieces develop
        if (whiteQueenMoved && whiteUndeveloped >= 3) mgWhite -= 24;
        if (blackQueenMoved && blackUndeveloped >= 3) mgWhite += 24;
      }

      // 5. Tapered blend of midgame & endgame score
      let scoreWhite = Math.round((mgWhite * clampedPhase + egWhite * (24 - clampedPhase)) / 24);

      // 6. Endgame Mop-Up evaluation (drive losing king to corner & bring winning king close)
      if (clampedPhase <= 6 && wkPos && bkPos && Math.abs(scoreWhite) >= 350) {
        const kingDist = Math.abs(wkPos[0] - bkPos[0]) + Math.abs(wkPos[1] - bkPos[1]);
        if (scoreWhite > 0) {
          const bkCenter = Math.abs(3.5 - bkPos[0]) + Math.abs(3.5 - bkPos[1]);
          scoreWhite += Math.round(bkCenter * 12 + (14 - kingDist) * 5);
        } else {
          const wkCenter = Math.abs(3.5 - wkPos[0]) + Math.abs(3.5 - wkPos[1]);
          scoreWhite -= Math.round(wkCenter * 12 + (14 - kingDist) * 5);
        }
      }

      return chess.turn === 'w' ? scoreWhite : -scoreWhite;
    }

    static scoreMove(m, ttMoveUci, killers, ply, history) {
      if (ttMoveUci && m.uci === ttMoveUci) return 1000000;
      let score = 0;
      if (m.captured) {
        score += 100000 + PIECE_VALUES[m.captured] * 10 - PIECE_VALUES[m.piece];
      }
      if (m.promotion) {
        score += 90000 + (PIECE_VALUES[m.promotion] || 0);
      }
      if (!m.captured && !m.promotion) {
        const k = killers[ply];
        if (k) {
          if (k[0] === m.uci) score += 50000;
          else if (k[1] === m.uci) score += 45000;
        }
        if (m.castle) score += 4000;
        const hKey = `${m.color}${m.uci}`;
        score += history.get(hKey) || 0;
      }
      return score;
    }

    static orderMoves(moves, ttMoveUci = null, killers = [], ply = 0, history = new Map()) {
      for (let i = 0; i < moves.length; i++) {
        moves[i]._order = this.scoreMove(moves[i], ttMoveUci, killers, ply, history);
      }
      moves.sort((a, b) => b._order - a._order);
      return moves;
    }

    static hasNonPawnMaterial(chess, color) {
      const g = chess.grid;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = g[r][c];
          if (p && p.color === color && p.type !== 'p' && p.type !== 'k') return true;
        }
      }
      return false;
    }

    static quiesce(chess, alpha, beta, qDepth, ctx) {
      ctx.nodes++;
      if ((ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) {
        ctx.aborted = true;
        return 0;
      }

      const standPat = this.evaluateStatic(chess);
      if (qDepth <= 0) return standPat;

      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;

      const tacticalMoves = chess.legalMoves().filter((m) => m.captured || m.promotion);
      if (tacticalMoves.length === 0) return standPat;

      this.orderMoves(tacticalMoves);

      for (const m of tacticalMoves) {
        const gain = (m.captured ? PIECE_VALUES[m.captured] : 0) + (m.promotion ? 800 : 0);
        if (standPat + gain + 180 < alpha) continue;

        const next = chess.clone();
        next._applyRaw(m);
        const score = -this.quiesce(next, -beta, -alpha, qDepth - 1, ctx);
        if (ctx.aborted) return 0;
        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
      }

      return alpha;
    }

    static negamax(chess, depth, alpha, beta, ply, ctx, allowNull = true) {
      ctx.nodes++;
      if ((ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) {
        ctx.aborted = true;
        return { score: 0, pv: [] };
      }

      const inCheck = chess.inCheck(chess.turn);
      if (inCheck && ply < 10) {
        depth += 1; // Check extension
      }

      if (depth <= 0) {
        return { score: this.quiesce(chess, alpha, beta, 8, ctx), pv: [] };
      }

      const alphaOrig = alpha;
      const ttKey = ChessCore.positionKey(chess.fen());
      const ttEntry = ctx.tt.get(ttKey);
      let ttMove = null;
      if (ttEntry) {
        ttMove = ttEntry.bestMove;
        if (ttEntry.depth >= depth && ply > 0) {
          let ttScore = ttEntry.score;
          if (ttScore > 90000) ttScore -= ply;
          else if (ttScore < -90000) ttScore += ply;

          if (ttEntry.flag === TT_EXACT) return { score: ttScore, pv: ttMove ? [ttMove] : [] };
          if (ttEntry.flag === TT_LOWER && ttScore > alpha) alpha = ttScore;
          else if (ttEntry.flag === TT_UPPER && ttScore < beta) beta = ttScore;
          if (alpha >= beta) return { score: ttScore, pv: ttMove ? [ttMove] : [] };
        }
      }

      // Null-Move Pruning (major speedup for high-level AI depth 4-6)
      if (allowNull && depth >= 3 && !inCheck && ply > 0 && beta < 90000 && this.hasNonPawnMaterial(chess, chess.turn)) {
        const nullBoard = chess.clone();
        nullBoard.turn = opp(nullBoard.turn);
        nullBoard.epSquare = null;
        const R = depth >= 6 ? 3 : 2;
        const nullRes = this.negamax(nullBoard, depth - 1 - R, -beta, -beta + 1, ply + 1, ctx, false);
        if (ctx.aborted) return { score: 0, pv: [] };
        if (-nullRes.score >= beta) {
          return { score: beta, pv: [] };
        }
      }

      const moves = chess.legalMoves();
      if (moves.length === 0) {
        if (inCheck) return { score: -100000 + ply, pv: [] };
        return { score: 0, pv: [] };
      }

      this.orderMoves(moves, ttMove, ctx.killers, ply, ctx.history);

      let bestScore = -Infinity;
      let bestMoveUci = moves[0].uci;
      let bestPv = [];

      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const next = chess.clone();
        next._applyRaw(m);
        const isQuiet = !m.captured && !m.promotion;

        let res;
        // Late Move Reductions (LMR) for quiet late moves
        if (i >= 4 && depth >= 3 && isQuiet && !inCheck && !next.inCheck(next.turn)) {
          res = this.negamax(next, depth - 2, -alpha - 1, -alpha, ply + 1, ctx, true);
          if (!ctx.aborted && -res.score > alpha) {
            res = this.negamax(next, depth - 1, -beta, -alpha, ply + 1, ctx, true);
          }
        } else {
          res = this.negamax(next, depth - 1, -beta, -alpha, ply + 1, ctx, true);
        }

        if (ctx.aborted) return { score: 0, pv: [] };

        const score = -res.score;
        if (score > bestScore) {
          bestScore = score;
          bestMoveUci = m.uci;
          bestPv = [m.uci, ...res.pv];
        }
        if (score > alpha) {
          alpha = score;
        }
        if (alpha >= beta) {
          if (isQuiet) {
            if (!ctx.killers[ply]) ctx.killers[ply] = [null, null];
            if (ctx.killers[ply][0] !== m.uci) {
              ctx.killers[ply][1] = ctx.killers[ply][0];
              ctx.killers[ply][0] = m.uci;
            }
            const hKey = `${m.color}${m.uci}`;
            ctx.history.set(hKey, Math.min(30000, (ctx.history.get(hKey) || 0) + depth * depth * 10));
          }
          break;
        }
      }

      // Store in Transposition Table
      if (ctx.tt.size < 60000) {
        let storeScore = bestScore;
        if (storeScore > 90000) storeScore += ply;
        else if (storeScore < -90000) storeScore -= ply;

        let flag = TT_EXACT;
        if (bestScore <= alphaOrig) flag = TT_UPPER;
        else if (bestScore >= beta) flag = TT_LOWER;

        ctx.tt.set(ttKey, { depth, flag, score: storeScore, bestMove: bestMoveUci });
      }

      return { score: bestScore, pv: bestPv };
    }

    static createContext(timeBudgetMs) {
      return {
        nodes: 0,
        deadline: performance.now() + timeBudgetMs,
        aborted: false,
        tt: new Map(),
        killers: [],
        history: new Map(),
      };
    }

    /**
     * Stable, fast evaluation for Eval Bar & Full Game Analysis (even depth + 8-ply quiescence)
     */
    static async evaluate(fen, depth = 2, multiPV = 3) {
      await new Promise((r) => setTimeout(r, 0));
      const chess = new ChessCore(fen);
      const rootMoves = this.orderMoves(chess.legalMoves());
      const effectiveDepth = depth <= 1 ? 1 : 2;

      if (rootMoves.length === 0) {
        const isMate = chess.inCheck(chess.turn);
        return {
          depth: effectiveDepth,
          cp: isMate ? -10000 : 0,
          mate: isMate ? -1 : undefined,
          isCheckmate: isMate,
          bestMove: '',
          lines: [],
        };
      }

      const ctx = this.createContext(4000);
      const targetLines = Math.min(multiPV, rootMoves.length);
      const scored = [];

      for (const m of rootMoves) {
        const next = chess.clone();
        next._applyRaw(m);
        let rootAlpha = -Infinity;
        if (scored.length >= targetLines) {
          rootAlpha = scored[targetLines - 1].score - 1;
        }
        const res = this.negamax(next, effectiveDepth - 1, -Infinity, -rootAlpha, 1, ctx, false);
        const score = -res.score;
        scored.push({ move: m, score, pv: [m.uci, ...res.pv] });
        scored.sort((a, b) => b.score - a.score);
      }

      const topLines = scored.slice(0, targetLines).map((item, idx) => {
        let mate;
        if (Math.abs(item.score) > 90000) {
          const plies = 100000 - Math.abs(item.score);
          const movesToMate = Math.max(1, Math.ceil(plies / 2));
          mate = item.score > 0 ? movesToMate : -movesToMate;
        }
        return {
          multipv: idx + 1,
          depth: effectiveDepth,
          cp: mate !== undefined ? (mate > 0 ? 10000 : -10000) : Math.round(item.score),
          mate,
          pv: item.pv,
        };
      });

      const best = topLines[0];
      return {
        depth: effectiveDepth,
        cp: best.cp ?? 0,
        mate: best.mate,
        bestMove: scored[0].move.uci,
        lines: topLines,
      };
    }

    /**
     * Evaluates fenBefore at a single consistent depth (depth 3 + 8-ply quiescence)
     * and returns exact apples-to-apples scores for:
     * - bestMove (#1), secondBest (#2), AND the actual playedMove!
     * Also detects genuine tactical sacrifices for Brilliant (!!) classification.
     */
    static async evaluateMoveComparison(fenBefore, playedUci, depth = 3) {
      await new Promise((r) => setTimeout(r, 0));
      const chess = new ChessCore(fenBefore);
      const rootMoves = this.orderMoves(chess.legalMoves());
      const effectiveDepth = Math.max(2, Math.min(3, depth));

      if (rootMoves.length === 0) {
        return {
          depth: effectiveDepth,
          cpBefore: 0,
          cpAfter: 0,
          mateBefore: undefined,
          mateAfter: undefined,
          bestMove: '',
          lines: [],
          isSacrifice: false,
        };
      }

      const ctx = this.createContext(4500);
      const scored = [];
      let playedEntry = null;

      for (const m of rootMoves) {
        const next = chess.clone();
        next._applyRaw(m);
        const isPlayed = m.uci === playedUci;

        // Always evaluate top 3 candidates AND the played move with an exact full window
        let rootAlpha = -Infinity;
        if (!isPlayed && scored.length >= 3) {
          rootAlpha = scored[2].score - 1;
        }

        const res = this.negamax(next, effectiveDepth - 1, -Infinity, -rootAlpha, 1, ctx, false);
        const score = -res.score;
        const entry = { move: m, score, pv: [m.uci, ...res.pv] };
        if (isPlayed) playedEntry = entry;
        scored.push(entry);
        scored.sort((a, b) => b.score - a.score);
      }

      const toMate = (score) => {
        if (Math.abs(score) <= 90000) return undefined;
        const plies = 100000 - Math.abs(score);
        const movesToMate = Math.max(1, Math.ceil(plies / 2));
        return score > 0 ? movesToMate : -movesToMate;
      };

      const topLines = scored.slice(0, Math.min(3, scored.length)).map((item, idx) => {
        const mate = toMate(item.score);
        return {
          multipv: idx + 1,
          depth: effectiveDepth,
          cp: mate !== undefined ? (mate > 0 ? 10000 : -10000) : Math.round(item.score),
          mate,
          pv: item.pv,
        };
      });

      const best = scored[0];
      const played = playedEntry || best;
      const mateBefore = toMate(best.score);
      const mateAfter = toMate(played.score);

      // Detect genuine tactical sacrifice: mover puts a piece (>= Knight) en prise
      // and immediate material balance drops by >= 200 cp after opponent's capture
      let isSacrifice = false;
      if (played.move) {
        const pieceVal = PIECE_VALUES[played.move.piece] || 0;
        const capVal = played.move.captured ? (PIECE_VALUES[played.move.captured] || 0) : 0;
        if (pieceVal >= 300 && pieceVal - capVal >= 200) {
          const afterPlayed = chess.clone();
          afterPlayed._applyRaw(played.move);
          const enemyColor = afterPlayed.turn;
          if (afterPlayed.isSquareAttacked(played.move.tr, played.move.tc, enemyColor)) {
            isSacrifice = true;
          }
        }
      }

      return {
        depth: effectiveDepth,
        cpBefore: mateBefore !== undefined ? (mateBefore > 0 ? 10000 : -10000) : Math.round(best.score),
        cpAfter: mateAfter !== undefined ? (mateAfter > 0 ? 10000 : -10000) : Math.round(played.score),
        mateBefore,
        mateAfter,
        bestMove: best.move.uci,
        lines: topLines,
        isSacrifice,
      };
    }

    /**
     * Master-grade Iterative Deepening AI move generator (supports Skill Level 1..25)
     */
    static async getAiMove(fen, skillLevel = 12, moveTimeMs = 600, positionCounts = null) {
      const chess = new ChessCore(fen);
      const legal = chess.legalMoves();
      if (legal.length === 0) return '';
      if (legal.length === 1) {
        await new Promise((r) => setTimeout(r, 120));
        return legal[0].uci;
      }

      // 1. Grandmaster Opening Book lookup for stronger levels (Level >= 8)
      if (skillLevel >= 8) {
        const bookMoves = this.lookupBook(fen);
        if (bookMoves && bookMoves.length > 0) {
          const validBook = bookMoves.filter((uci) => legal.some((m) => m.uci === uci));
          if (validBook.length > 0) {
            await new Promise((r) => setTimeout(r, Math.min(280, Math.max(110, moveTimeMs * 0.4))));
            // Higher levels strongly prefer top main lines
            const pool = skillLevel >= 18 ? validBook.slice(0, 2) : validBook;
            return pool[Math.floor(Math.random() * pool.length)];
          }
        }
      }

      // 2. Scale maxDepth & thinking budget by skillLevel (1..25) and time control
      let maxDepth;
      let budgetMs;
      if (skillLevel <= 3) { maxDepth = 1; budgetMs = 120; }
      else if (skillLevel <= 7) { maxDepth = 2; budgetMs = Math.min(220, moveTimeMs); }
      else if (skillLevel <= 11) { maxDepth = 3; budgetMs = Math.max(250, Math.min(450, moveTimeMs)); }
      else if (skillLevel <= 15) { maxDepth = 4; budgetMs = Math.max(400, Math.min(750, moveTimeMs * 1.2)); }
      else if (skillLevel <= 20) { maxDepth = 5; budgetMs = Math.max(650, Math.min(1150, moveTimeMs * 1.8)); }
      else { maxDepth = 6; budgetMs = Math.max(950, Math.min(1650, moveTimeMs * 2.4)); }

      // In low-piece endgames, allow searching even deeper automatically!
      let pieceCount = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (chess.grid[r][c]) pieceCount++;
        }
      }
      if (pieceCount <= 10 && skillLevel >= 14) maxDepth += 2;
      else if (pieceCount <= 16 && skillLevel >= 18) maxDepth += 1;

      const ctx = this.createContext(budgetMs);
      let orderedRoot = this.orderMoves(legal);
      let completedRanking = orderedRoot.map((m) => ({ move: m, score: 0 }));

      // 3. Iterative Deepening (depth 1 -> maxDepth) yielding cleanly between depths
      for (let d = 1; d <= maxDepth; d++) {
        await new Promise((r) => setTimeout(r, 0));
        if (performance.now() > ctx.deadline && d > 1) break;

        const iterScores = [];
        let alpha = -Infinity;
        let depthCompleted = true;

        for (let i = 0; i < orderedRoot.length; i++) {
          const m = orderedRoot[i];
          const next = chess.clone();
          next._applyRaw(m);

          // For lower levels (<= 7) keep wider root window so we have top 4 candidates to sample
          const useAlpha = skillLevel <= 7 ? -Infinity : (i === 0 ? -Infinity : alpha - 40);
          const res = this.negamax(next, d - 1, -Infinity, -useAlpha, 1, ctx, true);

          if (ctx.aborted) {
            depthCompleted = false;
            break;
          }

          let score = -res.score;

          // Repetition awareness at root: avoid repeating when ahead, accept draw when losing badly
          if (positionCounts) {
            const seen = positionCounts.get(ChessCore.positionKey(next.fen())) || 0;
            if (seen >= 2) {
              if (score > 40) score -= 240;
              else if (score < -220) score += 120;
            } else if (seen >= 1 && score > 80) {
              score -= 65;
            }
          }

          iterScores.push({ move: m, score });
          if (score > alpha) alpha = score;
        }

        if (depthCompleted && iterScores.length === orderedRoot.length) {
          iterScores.sort((a, b) => b.score - a.score);
          completedRanking = iterScores;
          orderedRoot = iterScores.map((x) => x.move);

          // Stop immediately if a forced checkmate is already found!
          if (completedRanking[0].score > 90000) break;
        } else {
          break;
        }
      }

      // 4. Select move according to skill level (lower levels make human-like inaccuracies; level 16+ plays pure best!)
      if (skillLevel <= 3) {
        const pool = completedRanking.slice(0, Math.min(5, completedRanking.length));
        return pool[Math.floor(Math.random() * pool.length)].move.uci;
      }
      if (skillLevel <= 7) {
        const pool = completedRanking.slice(0, Math.min(3, completedRanking.length));
        const r = Math.random();
        return (r < 0.55 ? pool[0] : r < 0.85 ? pool[Math.min(1, pool.length - 1)] : pool[pool.length - 1]).move.uci;
      }
      if (skillLevel <= 11 && completedRanking.length >= 2 && Math.random() < 0.22) {
        const diff = completedRanking[0].score - completedRanking[1].score;
        if (diff < 120) return completedRanking[1].move.uci;
      }

      return completedRanking[0].move.uci;
    }
  }

  /**
   * Hybrid Engine: Auto-detects Stockfish WASM in /stockfish/stockfish.js, otherwise uses JsAlphaBetaEngine.
   */
  class HybridChessEngine {
    constructor() {
      this.worker = null;
      this.isStockfishReady = false;
      this.mode = 'js';
      this.currentResolve = null;
      this.linesMap = new Map();
      this.latestDepth = 0;
      this._initPromise = null;
    }

    async init() {
      if (this._initPromise) return this._initPromise;
      this._initPromise = this._detectAndInit();
      return this._initPromise;
    }

    async _detectAndInit() {
      try {
        const res = await fetch('/stockfish/stockfish.js', { method: 'HEAD' });
        if (!res.ok) {
          this.mode = 'js';
          return 'js';
        }
        await this._initStockfishWorker('/stockfish/stockfish.js');
        this.mode = 'stockfish';
        return 'stockfish';
      } catch {
        this.mode = 'js';
        return 'js';
      }
    }

    _initStockfishWorker(workerUrl) {
      return new Promise((resolve, reject) => {
        try {
          this.worker = new Worker(workerUrl);
          const timeout = setTimeout(() => reject(new Error('Stockfish init timeout')), 3000);
          this.worker.onmessage = (e) => {
            const msg = String(e.data || '');
            if (msg === 'uciok') {
              this.worker.postMessage('isready');
            } else if (msg === 'readyok' && !this.isStockfishReady) {
              clearTimeout(timeout);
              this.isStockfishReady = true;
              resolve();
            } else {
              this._handleUciMessage(msg);
            }
          };
          this.worker.onerror = (err) => {
            clearTimeout(timeout);
            reject(err);
          };
          this.worker.postMessage('uci');
        } catch (err) {
          reject(err);
        }
      });
    }

    _handleUciMessage(line) {
      if (line.startsWith('info') && line.includes(' pv ')) {
        const depthMatch = line.match(/depth\s+(\d+)/);
        const multipvMatch = line.match(/multipv\s+(\d+)/);
        const cpMatch = line.match(/score\s+cp\s+(-?\d+)/);
        const mateMatch = line.match(/score\s+mate\s+(-?\d+)/);
        const pvMatch = line.match(/\spv\s+(.+)$/);
        if (depthMatch && pvMatch) {
          const depth = parseInt(depthMatch[1], 10);
          const multipv = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
          this.latestDepth = Math.max(this.latestDepth, depth);
          this.linesMap.set(multipv, {
            multipv,
            depth,
            cp: cpMatch ? parseInt(cpMatch[1], 10) : undefined,
            mate: mateMatch ? parseInt(mateMatch[1], 10) : undefined,
            pv: pvMatch[1].trim().split(/\s+/),
          });
        }
        return;
      }

      if (line.startsWith('bestmove') && this.currentResolve) {
        const parts = line.split(/\s+/);
        const bestMove = parts[1] && parts[1] !== '(none)' ? parts[1] : '';
        const lines = Array.from(this.linesMap.values()).sort((a, b) => a.multipv - b.multipv);
        const top = lines[0];
        const resolve = this.currentResolve;
        this.currentResolve = null;
        resolve({
          depth: this.latestDepth,
          cp: top?.cp ?? 0,
          mate: top?.mate,
          bestMove,
          lines,
        });
      }
    }

    async evaluate(fen, depth = 12, multiPV = 3) {
      await this.init();
      if (this.mode === 'stockfish' && this.worker && this.isStockfishReady) {
        this.stop();
        this.linesMap.clear();
        this.latestDepth = 0;
        return new Promise((resolve) => {
          this.currentResolve = resolve;
          this.worker.postMessage(`setoption name MultiPV value ${multiPV}`);
          this.worker.postMessage(`position fen ${fen}`);
          this.worker.postMessage(`go depth ${depth}`);
        });
      }
      return JsAlphaBetaEngine.evaluate(fen, Math.min(3, depth), multiPV);
    }

    async evaluateMoveComparison(fenBefore, fenAfter, playedUci, depth = 12) {
      await this.init();
      if (this.mode === 'stockfish' && this.worker && this.isStockfishReady) {
        const before = await this.evaluate(fenBefore, depth, 2);
        const after = await this.evaluate(fenAfter, depth, 1);
        return {
          depth: before.depth,
          cpBefore: before.cp,
          cpAfter: -after.cp,
          mateBefore: before.mate,
          mateAfter: after.mate !== undefined ? -after.mate : undefined,
          bestMove: before.bestMove,
          lines: before.lines,
          isSacrifice: false,
        };
      }
      return JsAlphaBetaEngine.evaluateMoveComparison(fenBefore, playedUci, 3);
    }

    async getAiMove(fen, skillLevel = 12, moveTimeMs = 600, positionCounts = null) {
      await this.init();
      if (this.mode === 'stockfish' && this.worker && this.isStockfishReady) {
        this.stop();
        this.linesMap.clear();
        const sfSkill = Math.min(20, Math.max(0, Math.round((skillLevel / 25) * 20)));
        return new Promise((resolve) => {
          this.currentResolve = (res) => resolve(res.bestMove);
          this.worker.postMessage('setoption name MultiPV value 1');
          this.worker.postMessage(`setoption name Skill Level value ${sfSkill}`);
          this.worker.postMessage(`position fen ${fen}`);
          this.worker.postMessage(`go movetime ${moveTimeMs}`);
        });
      }
      return JsAlphaBetaEngine.getAiMove(fen, skillLevel, moveTimeMs, positionCounts);
    }

    stop() {
      if (this.worker) {
        this.worker.postMessage('stop');
      }
      this.currentResolve = null;
    }
  }

  global.ChessCore = ChessCore;
  global.HybridChessEngine = HybridChessEngine;
  global.START_FEN = START_FEN;
})(window);
