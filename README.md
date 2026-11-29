# Chess Analyzer – ASP.NET Core MVC (C#)

Ứng dụng phân tích và đánh giá nước đi cờ vua được xây dựng hoàn toàn theo chuẩn **ASP.NET Core MVC (.NET 10 / C#)**, mở thẳng bằng **Visual Studio** qua file `ChessAnalyzer.sln` và bấm **F5** để chạy — không cần cài Node.js hay gõ lệnh `npm`.

## Cấu trúc thư mục MVC

```text
chess-analyzer-mvc/
├── ChessAnalyzer.sln                 # File Solution chuẩn mở trực tiếp bằng Visual Studio
└── ChessAnalyzer/
    ├── ChessAnalyzer.csproj          # Project ASP.NET Core MVC (.NET 10)
    ├── Program.cs                    # Cấu hình pipeline MVC, JSON API, COOP/COEP headers
    ├── Properties/launchSettings.json
    ├── Models/
    │   ├── ChessTypes.cs             # DTO & kiểu dữ liệu cờ vua, 10 hạng mục phân loại nước đi
    │   ├── EvaluationModel.cs        # Quy đổi Centipawn -> Win%, tính Accuracy & GameSummaryReport
    │   ├── MoveClassifierModel.cs    # Thuật toán phân loại 10 hạng mục (Brilliant -> Blunder/Missed Win)
    │   ├── OpeningBookModel.cs       # Tra cứu tên khai cuộc ECO theo FEN
    │   └── PuzzleModel.cs            # Bộ bài tập chiến thuật mẫu & trích xuất lỗi sai từ ván đấu
    ├── Services/
    │   └── JsonChessRepository.cs    # Lưu trữ lịch sử ván đấu & bài tập (App_Data/chess-analyzer-data.json)
    ├── Controllers/
    │   ├── HomeController.cs         # Render giao diện Razor View chính (/)
    │   ├── AnalysisController.cs     # API phân loại nước đi, tổng hợp báo cáo, tra cứu khai cuộc
    │   ├── GameController.cs         # API lưu / xem / xóa lịch sử ván đấu
    │   └── PuzzleController.cs       # API quản lý bài tập chiến thuật & trích xuất lỗi sai
    ├── Views/
    │   ├── Shared/_Layout.cshtml     # Khung giao diện Dark Mode
    │   └── Home/Index.cshtml         # Giao diện chính (Phân tích, Học tập, Chơi với máy, Lịch sử, Nhập PGN/FEN)
    └── wwwroot/
        ├── css/site.css              # CSS Dark Mode hoàn chỉnh (chạy offline 100%)
        ├── js/chess-engine.js        # Luật cờ chuẩn + Động cơ lai (Stockfish WASM + Alpha-Beta JS tích hợp)
        ├── js/app.js                 # Điều phối giao diện trình duyệt & gọi REST API C#
        └── stockfish/README.txt      # Hướng dẫn tùy chọn gắn thêm Stockfish WASM
```

## Cách chạy dự án

### Cách 1: Chạy trực tiếp bằng Visual Studio (Khuyên dùng)
1. Mở file `ChessAnalyzer.sln` bằng **Visual Studio**.
2. Nhấn **F5** (hoặc nút **Start / https / http** trên thanh công cụ).
3. Trình duyệt sẽ tự động mở tại `http://localhost:5173` (hoặc `https://localhost:7173`).

### Cách 2: Chạy bằng .NET CLI
```powershell
cd ChessAnalyzer
dotnet run
```

## Tính năng chính
- **Phân tích cờ vua**: Bàn cờ tương tác, thanh Eval Bar, đi cờ trực tiếp hoặc nhập PGN/FEN, phím mũi tên `←/→/Home/End` duyệt nước đi, nhận diện khai cuộc ECO, phân tích toàn ván với 10 hạng mục đánh giá nước đi từ C# `MoveClassifierModel`, biểu đồ SVG tương tác & báo cáo độ chính xác Trắng/Đen.
- **Học tập chiến thuật**: Luyện các bài tập mẫu (Scholar's Mate, Back Rank Mate, Tactical Strike) và tự động trích xuất bài tập sửa sai từ các nước `Mistake` / `Blunder` trong ván vừa phân tích.
- **Chơi với máy (AI)**: Tùy chọn quân Trắng/Đen, cấp độ 0–20, nút gợi ý nước đi tốt nhất.
- **Lưu lịch sử ván đấu**: Lưu và mở lại các ván đã phân tích qua API C# (`GameController`).
- **Hỗ trợ Stockfish WASM (tùy chọn)**: Mặc định chạy ngay bằng động cơ Alpha-Beta tích hợp sẵn. Nếu đặt `stockfish.js` và `stockfish.wasm` vào `ChessAnalyzer/wwwroot/stockfish/`, ứng dụng sẽ tự động chuyển sang dùng Stockfish WASM.
