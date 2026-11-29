namespace ChessAnalyzer.Models;

public static class EvaluationModel
{
    /// <summary>
    /// Quy đổi điểm Centipawn sang xác suất thắng (0 - 100%) theo đường cong Logistic chuẩn Lichess.
    /// </summary>
    public static double CpToWinPercent(double cp, int? mate = null)
    {
        if (mate.HasValue)
        {
            return mate.Value > 0 ? 100.0 : 0.0;
        }

        var clamped = Math.Clamp(cp, -2000.0, 2000.0);
        return 50.0 + 50.0 * (2.0 / (1.0 + Math.Exp(-0.00368208 * clamped)) - 1.0);
    }

    /// <summary>
    /// Tính độ chính xác của một nước đi dựa trên độ giảm Win%.
    /// </summary>
    public static double WinLossToAccuracy(double winLoss)
    {
        if (winLoss <= 0) return 100.0;
        var raw = 103.1668 * Math.Exp(-0.04354 * winLoss) - 3.1669;
        return Math.Round(Math.Clamp(raw, 0.0, 100.0), 1);
    }

    /// <summary>
    /// Tính độ chính xác của một nước đi kết hợp cả độ giảm Win% lẫn độ giảm Centipawn (CAPS2 / Lichess hybrid),
    /// tránh tình trạng sai lầm lớn khi đã thua/thắng thế vẫn bị chấm điểm cao.
    /// </summary>
    public static double CalculateMoveAccuracy(double winLoss, double cpLoss)
    {
        if (winLoss <= 0 && cpLoss <= 0) return 100.0;
        var winAcc = WinLossToAccuracy(winLoss);
        var cpAcc = 100.0 * Math.Exp(-0.0036 * Math.Max(0.0, cpLoss));
        var combined = Math.Min(winAcc, cpAcc * 0.65 + winAcc * 0.35);
        return Math.Round(Math.Clamp(combined, 0.0, 100.0), 1);
    }

    /// <summary>
    /// Tổng hợp báo cáo toàn ván đấu.
    /// Độ chính xác toàn ván dùng trung bình giữa:
    /// 1. Trung bình có trọng số biến động (Volatility-Weighted Mean) — ưu tiên các thời điểm then chốt.
    /// 2. Trung bình điều hòa (Harmonic Mean) — phản ánh đúng tác động của Mistake/Blunder.
    /// Nước khai cuộc chuẩn (Book) không được cộng độn làm ảo điểm.
    /// </summary>
    public static GameSummaryReport BuildReport(IEnumerable<AnalyzedMove> moves)
    {
        var moveList = moves.ToList();
        var whiteCounts = CreateEmptyCounts();
        var blackCounts = CreateEmptyCounts();
        var turningPoints = new List<int>();
        var missedWins = new List<int>();

        // Tính chuỗi Win% (theo góc nhìn Trắng) để đo độ biến động (volatility) quanh mỗi nước
        var winSeries = new double[moveList.Count + 1];
        winSeries[0] = moveList.Count > 0 && moveList[0].EvalBefore.HasValue
            ? CpToWinPercent(moveList[0].EvalBefore!.Value, moveList[0].MateBefore)
            : 50.0;

        for (var i = 0; i < moveList.Count; i++)
        {
            var m = moveList[i];
            winSeries[i + 1] = m.EvalAfter.HasValue
                ? CpToWinPercent(m.EvalAfter.Value, m.MateAfter)
                : winSeries[i];

            if (!string.IsNullOrWhiteSpace(m.Classification) && whiteCounts.ContainsKey(m.Classification))
            {
                if (m.Color == "w") whiteCounts[m.Classification]++;
                else blackCounts[m.Classification]++;

                if (m.Classification == MoveClassifications.MissedWin)
                {
                    missedWins.Add(m.Ply);
                }
            }

            if (m.EvalBefore.HasValue && m.EvalAfter.HasValue)
            {
                var wBefore = CpToWinPercent(m.EvalBefore.Value, m.MateBefore);
                var wAfter = CpToWinPercent(m.EvalAfter.Value, m.MateAfter);
                if (Math.Abs(wAfter - wBefore) >= 20.0)
                {
                    turningPoints.Add(m.Ply);
                }
            }
        }

        var whiteEntries = new List<(double Acc, double Weight, bool IsBook)>();
        var blackEntries = new List<(double Acc, double Weight, bool IsBook)>();

        for (var i = 0; i < moveList.Count; i++)
        {
            var m = moveList[i];
            if (!m.Accuracy.HasValue) continue;

            var weight = ComputeVolatilityWeight(winSeries, i);
            var isBook = m.Classification == MoveClassifications.Book;

            if (m.Color == "w") whiteEntries.Add((m.Accuracy.Value, weight, isBook));
            else blackEntries.Add((m.Accuracy.Value, weight, isBook));
        }

        return new GameSummaryReport
        {
            TotalMoves = moveList.Count,
            WhiteAccuracy = ComputeGameAccuracy(whiteEntries),
            BlackAccuracy = ComputeGameAccuracy(blackEntries),
            WhiteCounts = whiteCounts,
            BlackCounts = blackCounts,
            TurningPoints = turningPoints,
            MissedWins = missedWins
        };
    }

    private static double ComputeVolatilityWeight(double[] winSeries, int moveIdx)
    {
        var start = Math.Max(0, moveIdx - 2);
        var end = Math.Min(winSeries.Length - 1, moveIdx + 2);
        var count = end - start + 1;
        if (count <= 1) return 1.0;

        double sum = 0;
        for (var k = start; k <= end; k++) sum += winSeries[k];
        var mean = sum / count;

        double varSum = 0;
        for (var k = start; k <= end; k++)
        {
            var d = winSeries[k] - mean;
            varSum += d * d;
        }
        var stdDev = Math.Sqrt(varSum / count);
        return Math.Clamp(stdDev, 1.0, 5.0);
    }

    private static double ComputeGameAccuracy(List<(double Acc, double Weight, bool IsBook)> entries)
    {
        if (entries.Count == 0) return 0.0;

        // Loại bỏ nước khai cuộc Book khỏi phép tính để tránh làm ảo độ chính xác
        var scored = entries.Where(e => !e.IsBook).ToList();
        if (scored.Count == 0) return 100.0;

        // 1. Volatility-Weighted Arithmetic Mean
        double weightedSum = 0;
        double totalWeight = 0;
        foreach (var e in scored)
        {
            weightedSum += e.Acc * e.Weight;
            totalWeight += e.Weight;
        }
        var weightedMean = totalWeight > 0 ? weightedSum / totalWeight : 0.0;

        // 2. Harmonic Mean (sàn 15% để 1 Blunder giảm mạnh hợp lý nhưng không kéo tụt vô lý cả ván dài)
        double reciprocalSum = 0;
        foreach (var e in scored)
        {
            reciprocalSum += 1.0 / Math.Max(15.0, e.Acc);
        }
        var harmonicMean = scored.Count / reciprocalSum;

        var finalAcc = (weightedMean + harmonicMean) / 2.0;
        return Math.Round(Math.Clamp(finalAcc, 0.0, 100.0), 1);
    }

    private static Dictionary<string, int> CreateEmptyCounts()
    {
        var dict = new Dictionary<string, int>();
        foreach (var key in MoveClassifications.All)
        {
            dict[key] = 0;
        }
        return dict;
    }
}
