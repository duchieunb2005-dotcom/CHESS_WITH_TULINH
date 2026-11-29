using ChessAnalyzer.Models;
using ChessAnalyzer.Services;
using Microsoft.AspNetCore.Mvc;

namespace ChessAnalyzer.Controllers;

public class HomeController : Controller
{
    private readonly IChessRepository _repository;

    public HomeController(IChessRepository repository)
    {
        _repository = repository;
    }

    public IActionResult Index(string tab = "analyze")
    {
        var validTabs = new[] { "analyze", "study", "play", "history" };
        var activeTab = validTabs.Contains(tab) ? tab : "analyze";

        var vm = new HomeViewModel
        {
            ActiveTab = activeTab,
            SavedGameCount = _repository.GetGames().Count,
            PuzzleCount = _repository.GetAllPuzzles().Count
        };

        return View(vm);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return Problem("Đã xảy ra lỗi khi xử lý yêu cầu.");
    }
}
