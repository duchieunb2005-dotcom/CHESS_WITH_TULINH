using System.Text.Json;
using ChessAnalyzer.Models;

namespace ChessAnalyzer.Services;

public interface IChessRepository
{
    IReadOnlyList<SavedGameRecord> GetGames();
    SavedGameRecord? GetGame(string id);
    SavedGameRecord SaveGame(SaveGameRequest request);
    bool DeleteGame(string id);

    IReadOnlyList<TacticalPuzzle> GetAllPuzzles();
    TacticalPuzzle AddPuzzle(SavePuzzleRequest request);
    TacticalPuzzle? IncrementPuzzleSolved(string id);
}

public class JsonChessRepository : IChessRepository
{
    private readonly string _dataFilePath;
    private readonly object _lock = new();
    private PersistedData _data;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public JsonChessRepository(IWebHostEnvironment env)
    {
        var dataDir = Path.Combine(env.ContentRootPath, "App_Data");
        _dataFilePath = Path.Combine(dataDir, "chess-analyzer-data.json");
        _data = Load();
    }

    public IReadOnlyList<SavedGameRecord> GetGames()
    {
        lock (_lock)
        {
            return _data.Games.OrderByDescending(g => g.CreatedAt).ToList();
        }
    }

    public SavedGameRecord? GetGame(string id)
    {
        lock (_lock)
        {
            return _data.Games.FirstOrDefault(g => g.Id == id);
        }
    }

    public SavedGameRecord SaveGame(SaveGameRequest request)
    {
        lock (_lock)
        {
            var report = request.Report ?? (request.Moves.Count > 0 ? EvaluationModel.BuildReport(request.Moves) : null);
            var record = new SavedGameRecord
            {
                Id = Guid.NewGuid().ToString("N")[..10],
                WhiteName = string.IsNullOrWhiteSpace(request.WhiteName) ? "Trắng" : request.WhiteName.Trim(),
                BlackName = string.IsNullOrWhiteSpace(request.BlackName) ? "Đen" : request.BlackName.Trim(),
                TimeControl = string.IsNullOrWhiteSpace(request.TimeControl) ? "Tự do" : request.TimeControl.Trim(),
                Pgn = request.Pgn ?? string.Empty,
                InitialFen = string.IsNullOrWhiteSpace(request.InitialFen)
                    ? "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
                    : request.InitialFen,
                EngineDepth = request.EngineDepth,
                WhiteAccuracy = report?.WhiteAccuracy ?? 0,
                BlackAccuracy = report?.BlackAccuracy ?? 0,
                Report = report,
                Moves = request.Moves ?? [],
                CreatedAt = DateTime.UtcNow
            };

            _data.Games.Insert(0, record);
            Save();
            return record;
        }
    }

    public bool DeleteGame(string id)
    {
        lock (_lock)
        {
            var removed = _data.Games.RemoveAll(g => g.Id == id) > 0;
            if (removed) Save();
            return removed;
        }
    }

    public IReadOnlyList<TacticalPuzzle> GetAllPuzzles()
    {
        lock (_lock)
        {
            return _data.CustomPuzzles
                .OrderByDescending(p => p.CreatedAt)
                .Concat(PuzzleModel.DefaultPuzzles)
                .ToList();
        }
    }

    public TacticalPuzzle AddPuzzle(SavePuzzleRequest request)
    {
        lock (_lock)
        {
            var puzzle = new TacticalPuzzle
            {
                Id = Guid.NewGuid().ToString("N")[..8],
                Title = string.IsNullOrWhiteSpace(request.Title) ? "Bài tập chiến thuật" : request.Title.Trim(),
                Motif = string.IsNullOrWhiteSpace(request.Motif) ? "Tactics" : request.Motif.Trim(),
                Fen = request.Fen.Trim(),
                BestMoveUci = request.BestMoveUci.Trim().ToLowerInvariant(),
                Explanation = request.Explanation?.Trim() ?? string.Empty,
                SolvedCount = 0,
                CreatedAt = DateTime.UtcNow
            };

            _data.CustomPuzzles.Insert(0, puzzle);
            Save();
            return puzzle;
        }
    }

    public TacticalPuzzle? IncrementPuzzleSolved(string id)
    {
        lock (_lock)
        {
            var custom = _data.CustomPuzzles.FirstOrDefault(p => p.Id == id);
            if (custom != null)
            {
                custom.SolvedCount++;
                Save();
                return custom;
            }

            var preset = PuzzleModel.DefaultPuzzles.FirstOrDefault(p => p.Id == id);
            if (preset != null)
            {
                preset.SolvedCount++;
                return preset;
            }

            return null;
        }
    }

    private PersistedData Load()
    {
        try
        {
            if (File.Exists(_dataFilePath))
            {
                var json = File.ReadAllText(_dataFilePath);
                var parsed = JsonSerializer.Deserialize<PersistedData>(json, JsonOptions);
                if (parsed != null) return parsed;
            }
        }
        catch
        {
            // Fallback to empty data if file is corrupted
        }
        return new PersistedData();
    }

    private void Save()
    {
        var dir = Path.GetDirectoryName(_dataFilePath);
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        var json = JsonSerializer.Serialize(_data, JsonOptions);
        File.WriteAllText(_dataFilePath, json);
    }

    private class PersistedData
    {
        public List<SavedGameRecord> Games { get; set; } = [];
        public List<TacticalPuzzle> CustomPuzzles { get; set; } = [];
    }
}
