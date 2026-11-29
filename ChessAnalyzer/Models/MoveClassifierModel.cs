namespace ChessAnalyzer.Models;

public record ClassifierThresholds(
    double BestMaxWinLoss = 0.25,
    double BestMaxCpLoss = 5.0,
    double ExcellentMaxWinLoss = 2.5,
    double ExcellentMaxCpLoss = 35.0,
    double GoodMaxWinLoss = 5.5,
    double GoodMaxCpLoss = 80.0,
    double InaccuracyMaxWinLoss = 11.0,
    double InaccuracyMaxCpLoss = 150.0,
    double MistakeMaxWinLoss = 20.0,
    double MistakeMaxCpLoss = 280.0);

public static class MoveClassifierModel
{
    public static readonly ClassifierThresholds DefaultThresholds = new();

    public static ClassifyMoveResponse Classify(ClassifyMoveRequest req, ClassifierThresholds? thresholds = null)
    {
        var t = thresholds ?? DefaultThresholds;

        // 0. Opening Book (chỉ tính trong giai đoạn khai cuộc)
        if (req.Ply <= 16)
        {
            var bookName = OpeningBookModel.Lookup(req.FenAfter);
            if (!string.IsNullOrEmpty(bookName))
            {
                return new ClassifyMoveResponse
                {
                    Classification = MoveClassifications.Book,
                    Accuracy = 100.0,
                    Explanation = [$"Nước đi khai cuộc chuẩn theo lý thuyết ({bookName})."]
                };
            }
        }

        var sign = req.IsWhiteTurn ? 1 : -1;
        var cpBeforeSide = req.EvalBeforeCp * sign;
        var cpAfterSide = req.EvalAfterCp * sign;
        int? mateBeforeSide = req.MateBefore.HasValue ? req.MateBefore.Value * sign : null;
        int? mateAfterSide = req.MateAfter.HasValue ? req.MateAfter.Value * sign : null;

        var winBefore = EvaluationModel.CpToWinPercent(cpBeforeSide, mateBeforeSide);
        var winAfter = EvaluationModel.CpToWinPercent(cpAfterSide, mateAfterSide);

        var winLoss = Math.Max(0.0, winBefore - winAfter);
        var cpLoss = Math.Max(0.0, cpBeforeSide - cpAfterSide);
        var accuracy = EvaluationModel.CalculateMoveAccuracy(winLoss, cpLoss);
        var isBestMove = !string.IsNullOrWhiteSpace(req.BestMoveUci) &&
                         string.Equals(req.PlayedUci, req.BestMoveUci, StringComparison.OrdinalIgnoreCase);

        // 1. Missed Win: bỏ lỡ chiếu hết bắt buộc hoặc tụt từ thắng chắc xuống cân bằng/thua
        var missedForcedMate = mateBeforeSide.HasValue && mateBeforeSide.Value > 0 &&
                               (!mateAfterSide.HasValue || mateAfterSide.Value <= 0) &&
                               winAfter < 75.0;
        var collapsedWinningPos = winBefore >= 82.0 && winAfter <= 58.0 && winLoss >= 18.0;
        if (!isBestMove && (missedForcedMate || collapsedWinningPos))
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.MissedWin,
                Accuracy = accuracy,
                Explanation =
                [
                    missedForcedMate
                        ? "Bỏ lỡ đòn chiếu hết bắt buộc."
                        : $"Bỏ lỡ cơ hội giành chiến thắng rõ ràng (-{winLoss:F1}% Win%).",
                    $"Phương án thắng tối ưu là {req.BestMoveUci}."
                ]
            };
        }

        // 2. Tự bước vào thế bị chiếu hết -> Blunder ngay lập tức
        var blunderedIntoMate = (!mateBeforeSide.HasValue || mateBeforeSide.Value > 0) &&
                                mateAfterSide.HasValue && mateAfterSide.Value < 0;
        if (blunderedIntoMate && !isBestMove)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Blunder,
                Accuracy = 0.0,
                Explanation =
                [
                    "Sai lầm nghiêm trọng, để đối thủ có đòn chiếu hết bắt buộc.",
                    $"Đáng lẽ nên đi {req.BestMoveUci}."
                ]
            };
        }

        // 3. Brilliant (!!): thí quân chiến thuật xuất sắc, khớp/sát nước tốt nhất và giữ thế chủ động
        if ((isBestMove || (winLoss <= 1.5 && cpLoss <= 20.0)) &&
            req.IsSacrifice &&
            winAfter >= 48.0 &&
            winBefore < 88.0 &&
            req.SecondBestGapWin >= 6.0)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Brilliant,
                Accuracy = 100.0,
                Explanation = ["Nước thí quân chiến thuật xuất sắc, duy trì hoặc tăng mạnh lợi thế!"]
            };
        }

        // 4. Great (!): nước đi tối ưu duy nhất cứu thế trận hoặc tạo ưu thế vượt trội so với phương án thứ 2
        if ((isBestMove || (winLoss <= 0.5 && cpLoss <= 10.0)) &&
            req.SecondBestGapWin >= 8.0 &&
            winBefore < 92.0)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Great,
                Accuracy = 99.0,
                Explanation = ["Nước đi duy nhất giữ thế trận hoặc xoay chuyển cục diện."]
            };
        }

        // 5. Best (★): chỉ khi khớp đúng nước #1 của engine hoặc chênh lệch không đáng kể
        if (isBestMove || (winLoss <= t.BestMaxWinLoss && cpLoss <= t.BestMaxCpLoss))
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Best,
                Accuracy = Math.Max(accuracy, 98.0),
                Explanation = ["Khớp với phương án tối ưu nhất của động cơ phân tích."]
            };
        }

        // 6. Excellent (✦)
        if (winLoss <= t.ExcellentMaxWinLoss && cpLoss <= t.ExcellentMaxCpLoss)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Excellent,
                Accuracy = accuracy,
                Explanation =
                [
                    $"Nước đi rất chắc chắn (chỉ kém nước tốt nhất {(cpLoss / 100.0):F2} điểm).",
                    $"Phương án nhỉnh hơn một chút là {req.BestMoveUci}."
                ]
            };
        }

        // 7. Good (✓)
        if (winLoss <= t.GoodMaxWinLoss && cpLoss <= t.GoodMaxCpLoss)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Good,
                Accuracy = accuracy,
                Explanation =
                [
                    $"Nước đi hợp lý (-{winLoss:F1}% Win%), tuy nhiên vẫn có nước sắc bén hơn.",
                    $"Động cơ ưu tiên nước {req.BestMoveUci}."
                ]
            };
        }

        // 8. Inaccuracy (?!)
        if (winLoss <= t.InaccuracyMaxWinLoss && cpLoss <= t.InaccuracyMaxCpLoss)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Inaccuracy,
                Accuracy = accuracy,
                Explanation =
                [
                    $"Chưa thật sự chính xác (-{winLoss:F1}% Win%, mất {(cpLoss / 100.0):F2} điểm).",
                    $"Nên cân nhắc nước {req.BestMoveUci}."
                ]
            };
        }

        // 9. Mistake (?)
        if (winLoss <= t.MistakeMaxWinLoss && cpLoss <= t.MistakeMaxCpLoss)
        {
            return new ClassifyMoveResponse
            {
                Classification = MoveClassifications.Mistake,
                Accuracy = accuracy,
                Explanation =
                [
                    $"Sai lầm chiến thuật làm giảm đáng kể lợi thế (-{winLoss:F1}% Win%, mất {(cpLoss / 100.0):F2} điểm).",
                    $"Phương án tốt nhất là {req.BestMoveUci}."
                ]
            };
        }

        // 10. Blunder (??)
        return new ClassifyMoveResponse
        {
            Classification = MoveClassifications.Blunder,
            Accuracy = accuracy,
            Explanation =
            [
                $"Sai lầm nghiêm trọng (-{winLoss:F1}% Win%, mất {(cpLoss / 100.0):F2} điểm), tạo cơ hội phản công lớn cho đối thủ.",
                $"Đáng lẽ nên đi {req.BestMoveUci}."
            ]
        };
    }
}
