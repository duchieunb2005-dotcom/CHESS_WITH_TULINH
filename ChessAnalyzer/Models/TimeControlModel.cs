namespace ChessAnalyzer.Models;

public record TimeControlCategoryInfo(
    string Key,
    string NameVi,
    string NameEn,
    string RuleSummary,
    string Description,
    bool AllowOpeningBook,
    IReadOnlyList<TimeControlPreset> Presets);

public record TimeControlPreset(
    string Id,
    string CategoryKey,
    string Label,
    int InitialSeconds,
    int IncrementSeconds,
    bool PerMoveMode,
    int AiThinkMs);

public static class TimeControlModel
{
    public static IReadOnlyList<TimeControlCategoryInfo> Categories { get; } =
    [
        new TimeControlCategoryInfo(
            Key: "classical",
            NameVi: "Cờ tiêu chuẩn",
            NameEn: "Classical / Standard",
            RuleSummary: "≥ 60 phút (thường 90+30)",
            Description: "Đòi hỏi tính toán sâu, chiến lược dài hạn; dùng trong các giải vô địch thế giới.",
            AllowOpeningBook: false,
            Presets:
            [
                new("classical-90-30", "classical", "90+30", 90 * 60, 30, false, 650),
                new("classical-60-0", "classical", "60+0", 60 * 60, 0, false, 600)
            ]),
        new TimeControlCategoryInfo(
            Key: "rapid",
            NameVi: "Cờ nhanh",
            NameEn: "Rapid",
            RuleSummary: "Từ 10 đến dưới 60 phút",
            Description: "Cân bằng giữa tốc độ và chiều sâu chiến thuật; phổ biến ở các giải đấu lớn.",
            AllowOpeningBook: false,
            Presets:
            [
                new("rapid-10-0", "rapid", "10+0", 10 * 60, 0, false, 450),
                new("rapid-15-10", "rapid", "15+10", 15 * 60, 10, false, 500),
                new("rapid-30-0", "rapid", "30+0", 30 * 60, 0, false, 550)
            ]),
        new TimeControlCategoryInfo(
            Key: "blitz",
            NameVi: "Cờ chớp",
            NameEn: "Blitz",
            RuleSummary: "Từ 3 đến dưới 10 phút (3+2, 5+0)",
            Description: "Áp lực thời gian cao, đòi hỏi phản xạ nhanh và trực giác tốt.",
            AllowOpeningBook: false,
            Presets:
            [
                new("blitz-3-2", "blitz", "3+2", 3 * 60, 2, false, 280),
                new("blitz-5-0", "blitz", "5+0", 5 * 60, 0, false, 320),
                new("blitz-5-3", "blitz", "5+3", 5 * 60, 3, false, 350)
            ]),
        new TimeControlCategoryInfo(
            Key: "bullet",
            NameVi: "Cờ siêu chớp",
            NameEn: "Bullet",
            RuleSummary: "Dưới 3 phút (1+0, 2+1)",
            Description: "Chủ yếu chơi online; đề cao tốc độ thao tác, bẫy khai cuộc và quản lý đồng hồ.",
            AllowOpeningBook: false,
            Presets:
            [
                new("bullet-1-0", "bullet", "1+0", 60, 0, false, 150),
                new("bullet-2-1", "bullet", "2+1", 2 * 60, 1, false, 200)
            ]),
        new TimeControlCategoryInfo(
            Key: "correspondence",
            NameVi: "Cờ qua thư / Daily",
            NameEn: "Correspondence",
            RuleSummary: "Từ 1 đến nhiều ngày / nước đi",
            Description: "Cho phép phân tích rất kỹ, hỗ trợ tra cứu sách khai cuộc (tùy luật giải).",
            AllowOpeningBook: true,
            Presets:
            [
                new("daily-1d", "correspondence", "1 ngày/nước", 24 * 3600, 0, true, 650),
                new("daily-3d", "correspondence", "3 ngày/nước", 3 * 24 * 3600, 0, true, 700)
            ])
    ];
}
