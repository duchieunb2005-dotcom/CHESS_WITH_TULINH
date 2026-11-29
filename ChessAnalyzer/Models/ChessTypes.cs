namespace ChessAnalyzer.Models;

public static class MoveClassifications
{
    public const string Brilliant = "brilliant";
    public const string Great = "great";
    public const string Best = "best";
    public const string Excellent = "excellent";
    public const string Good = "good";
    public const string Book = "book";
    public const string Inaccuracy = "inaccuracy";
    public const string Mistake = "mistake";
    public const string Blunder = "blunder";
    public const string MissedWin = "missed_win";

    public static readonly IReadOnlyList<string> All =
    [
        Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Blunder, MissedWin
    ];

    public static readonly IReadOnlyDictionary<string, ClassificationMeta> Meta =
        new Dictionary<string, ClassificationMeta>
        {
            [Brilliant] = new("Brilliant", "Xuất sắc đặc biệt", "!!", "#C084FC", "badge-brilliant"),
            [Great] = new("Great", "Rất tốt", "!", "#34D399", "badge-great"),
            [Best] = new("Best", "Tốt nhất", "★", "#22C55E", "badge-best"),
            [Excellent] = new("Excellent", "Tuyệt vời", "✦", "#86EFAC", "badge-excellent"),
            [Good] = new("Good", "Tốt", "✓", "#38BDF8", "badge-good"),
            [Book] = new("Book", "Khai cuộc chuẩn", "📖", "#60A5FA", "badge-book"),
            [Inaccuracy] = new("Inaccuracy", "Chưa chính xác", "?!", "#FACC15", "badge-inaccuracy"),
            [Mistake] = new("Mistake", "Sai lầm", "?", "#FB923C", "badge-mistake"),
            [Blunder] = new("Blunder", "Sai lầm nghiêm trọng", "??", "#EF4444", "badge-blunder"),
            [MissedWin] = new("Missed Win", "Bỏ lỡ cơ hội thắng", "✕", "#F43F5E", "badge-missed-win"),
        };
}

public record ClassificationMeta(
    string Label,
    string LabelVi,
    string Symbol,
    string Color,
    string CssClass);

public class MultiPvLine
{
    public int Multipv { get; set; } = 1;
    public int Depth { get; set; }
    public double? Cp { get; set; }
    public int? Mate { get; set; }
    public List<string> Pv { get; set; } = [];
}

public class EngineEvalResult
{
    public int Depth { get; set; }
    public double Cp { get; set; }
    public int? Mate { get; set; }
    public string BestMove { get; set; } = string.Empty;
    public List<MultiPvLine> Lines { get; set; } = [];
}

public class AnalyzedMove
{
    public int Ply { get; set; }
    public string Color { get; set; } = "w";
    public string San { get; set; } = string.Empty;
    public string Uci { get; set; } = string.Empty;
    public string From { get; set; } = string.Empty;
    public string To { get; set; } = string.Empty;
    public string FenBefore { get; set; } = string.Empty;
    public string FenAfter { get; set; } = string.Empty;
    public double? EvalBefore { get; set; }
    public double? EvalAfter { get; set; }
    public int? MateBefore { get; set; }
    public int? MateAfter { get; set; }
    public string? BestMoveUci { get; set; }
    public List<MultiPvLine>? BestLines { get; set; }
    public double? Accuracy { get; set; }
    public string? Classification { get; set; }
    public List<string>? Explanation { get; set; }
}

public class GameSummaryReport
{
    public int TotalMoves { get; set; }
    public double WhiteAccuracy { get; set; }
    public double BlackAccuracy { get; set; }
    public Dictionary<string, int> WhiteCounts { get; set; } = new();
    public Dictionary<string, int> BlackCounts { get; set; } = new();
    public List<int> TurningPoints { get; set; } = [];
    public List<int> MissedWins { get; set; } = [];
}

public class TacticalPuzzle
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N")[..8];
    public string Title { get; set; } = string.Empty;
    public string Motif { get; set; } = string.Empty;
    public string Fen { get; set; } = string.Empty;
    public string BestMoveUci { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
    public int SolvedCount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class SavedGameRecord
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N")[..10];
    public string WhiteName { get; set; } = "Trắng";
    public string BlackName { get; set; } = "Đen";
    public string TimeControl { get; set; } = "Tự do";
    public string Pgn { get; set; } = string.Empty;
    public string InitialFen { get; set; } = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    public int EngineDepth { get; set; }
    public double WhiteAccuracy { get; set; }
    public double BlackAccuracy { get; set; }
    public GameSummaryReport? Report { get; set; }
    public List<AnalyzedMove> Moves { get; set; } = [];
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class ClassifyMoveRequest
{
    public int Ply { get; set; }
    public string FenAfter { get; set; } = string.Empty;
    public string PlayedUci { get; set; } = string.Empty;
    public string BestMoveUci { get; set; } = string.Empty;
    public double EvalBeforeCp { get; set; }
    public double EvalAfterCp { get; set; }
    public int? MateBefore { get; set; }
    public int? MateAfter { get; set; }
    public bool IsWhiteTurn { get; set; }
    public double SecondBestGapWin { get; set; }
    public bool IsSacrifice { get; set; }
}

public class ClassifyMoveResponse
{
    public string Classification { get; set; } = MoveClassifications.Good;
    public double Accuracy { get; set; }
    public List<string> Explanation { get; set; } = [];
}

public class BuildReportRequest
{
    public List<AnalyzedMove> Moves { get; set; } = [];
}

public class SaveGameRequest
{
    public string WhiteName { get; set; } = "Trắng";
    public string BlackName { get; set; } = "Đen";
    public string TimeControl { get; set; } = "Tự do";
    public string Pgn { get; set; } = string.Empty;
    public string InitialFen { get; set; } = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    public int EngineDepth { get; set; }
    public GameSummaryReport? Report { get; set; }
    public List<AnalyzedMove> Moves { get; set; } = [];
}

public class SavePuzzleRequest
{
    public string Title { get; set; } = string.Empty;
    public string Motif { get; set; } = "Tactics";
    public string Fen { get; set; } = string.Empty;
    public string BestMoveUci { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
}

public class HomeViewModel
{
    public string ActiveTab { get; set; } = "analyze";
    public int SavedGameCount { get; set; }
    public int PuzzleCount { get; set; }
}
