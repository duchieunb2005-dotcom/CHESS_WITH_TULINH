namespace ChessAnalyzer.Models;

public static class OpeningBookModel
{
    private static readonly IReadOnlyDictionary<string, string> EcoBook = new Dictionary<string, string>
    {
        ["rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -"] = "B00: King Pawn Opening",
        ["rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -"] = "C20: King Pawn Game",
        ["rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -"] = "C40: King Knight Opening",
        ["r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -"] = "C44: King Pawn Game",
        ["r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -"] = "C60: Ruy Lopez",
        ["r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -"] = "C50: Italian Game",
        ["rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -"] = "B20: Sicilian Defense",
        ["rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -"] = "D00: Queen Pawn Opening",
        ["rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -"] = "D00: Queen Pawn Game",
        ["rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -"] = "D06: Queen's Gambit",

        // Slav Defense (D10 - D15) & Semi-Slav (D43)
        ["rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -"] = "D10: Slav Defense",
        ["rnbqkbnr/pp2pppp/2p5/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq -"] = "D11: Slav Defense (Modern Line)",
        ["rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq -"] = "D11: Slav Defense",
        ["rnbqkbnr/pp2pppp/2p5/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -"] = "D10: Slav Defense",
        ["rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq -"] = "D15: Slav Defense (Three Knights)",
        ["rnbqkb1r/pp2pppp/2p2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq -"] = "D15: Slav Defense Accepted",
        ["rnbqkbnr/pp2pppp/8/3p4/3P4/8/PP2PPPP/RNBQKBNR w KQkq -"] = "D13: Slav Defense (Exchange Variation)",
        ["rnbqkb1r/pp3ppp/2p1pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq -"] = "D43: Semi-Slav Defense",

        // Catalan Opening (E00 - E06)
        ["rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR b KQkq -"] = "E00: Catalan Opening",
        ["rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/6P1/PP2PP1P/RNBQKBNR b KQkq -"] = "E00: Catalan Opening",
        ["rnbqk2r/pppp1ppp/4pn2/8/1bPP4/6P1/PP2PP1P/RNBQKBNR w KQkq -"] = "E00: Catalan Opening (Bb4+)",
        ["rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PP1P/RNBQKBNR w KQkq -"] = "E01: Catalan Opening (Closed)",
        ["rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR b KQkq -"] = "E01: Catalan Opening",
        ["rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq -"] = "E01: Catalan Opening",
        ["rnbqkb1r/ppp2ppp/4pn2/8/2pP4/6P1/PP2PPBP/RNBQK1NR w KQkq -"] = "E02: Open Catalan",
        ["rnbqkb1r/ppp2ppp/4pn2/8/2pP4/5NP1/PP2PPBP/RNBQK2R b KQkq -"] = "E04: Open Catalan (Main Line)",
        ["rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR w KQkq -"] = "E06: Closed Catalan",
        ["rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQK2R b KQkq -"] = "E06: Closed Catalan",

        ["rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -"] = "C00: French Defense",
        ["rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -"] = "B10: Caro-Kann Defense"
    };

    private static string NormalizeFen(string fen)
    {
        if (string.IsNullOrWhiteSpace(fen)) return string.Empty;
        var parts = fen.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length < 4) return fen.Trim();
        // Normalize en-passant square to '-' for robust ECO matching
        return $"{parts[0]} {parts[1]} {parts[2]} -";
    }

    public static string? Lookup(string fen)
    {
        var key = NormalizeFen(fen);
        return EcoBook.TryGetValue(key, out var name) ? name : null;
    }
}
