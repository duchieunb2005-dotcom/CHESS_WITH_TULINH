namespace ChessAnalyzer.Models;

public static class PuzzleModel
{
    public static IReadOnlyList<TacticalPuzzle> DefaultPuzzles { get; } =
    [
        new TacticalPuzzle
        {
            Id = "p1",
            Title = "Chiếu hết kiểu Học giả (Scholar's Mate)",
            Motif = "Checkmate",
            Fen = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
            BestMoveUci = "h5f7",
            Explanation = "Hậu ăn f7 chiếu hết (Scholar's Mate), tận dụng sự phối hợp giữa Tượng c4 và Hậu h5."
        },
        new TacticalPuzzle
        {
            Id = "p2",
            Title = "Chiếu hết hàng cuối (Back Rank Mate)",
            Motif = "Checkmate",
            Fen = "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
            BestMoveUci = "d1d8",
            Explanation = "Xe tiến xuống d8 chiếu hết vì Vua Đen bị chính hàng tốt f7-g7-h7 chặn lối thoát."
        },
        new TacticalPuzzle
        {
            Id = "p3",
            Title = "Đòn tấn công ô yếu f7 (Tactical Strike)",
            Motif = "Pin / Attack",
            Fen = "r2qk2r/ppp2ppp/2n5/3np3/2B5/5Q2/PPPP1PPP/RNB1K2R w KQkq - 0 8",
            BestMoveUci = "c4d5",
            Explanation = "Tượng ăn d5 khai thác cột mở và gây áp lực lớn lên Mã c6 cùng ô yếu f7."
        }
    ];

    /// <summary>
    /// Tự động tạo bài tập sửa sai lầm từ chính các nước Blunder/Mistake của người chơi.
    /// </summary>
    public static List<TacticalPuzzle> ExtractFromGame(IEnumerable<AnalyzedMove> moves)
    {
        return moves
            .Where(m =>
                (m.Classification == MoveClassifications.Blunder || m.Classification == MoveClassifications.Mistake) &&
                !string.IsNullOrWhiteSpace(m.BestMoveUci))
            .Select(m => new TacticalPuzzle
            {
                Id = $"game-ply-{m.Ply}",
                Title = $"Sửa sai lầm tại nước {(int)Math.Ceiling(m.Ply / 2.0)} ({m.San})",
                Motif = "Blunder Fix",
                Fen = m.FenBefore,
                BestMoveUci = m.BestMoveUci!,
                Explanation = $"Trong ván đấu bạn đã đi {m.San}. Phương án tối ưu là {m.BestMoveUci}."
            })
            .ToList();
    }
}
