using ChessAnalyzer.Models;
using ChessAnalyzer.Services;
using Microsoft.AspNetCore.Mvc;

namespace ChessAnalyzer.Controllers;

[ApiController]
[Route("api/puzzles")]
public class PuzzleController : ControllerBase
{
    private readonly IChessRepository _repository;

    public PuzzleController(IChessRepository repository)
    {
        _repository = repository;
    }

    [HttpGet]
    public ActionResult<IReadOnlyList<TacticalPuzzle>> List()
    {
        return Ok(_repository.GetAllPuzzles());
    }

    [HttpPost]
    public ActionResult<TacticalPuzzle> Create([FromBody] SavePuzzleRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Fen) || string.IsNullOrWhiteSpace(request.BestMoveUci))
        {
            return BadRequest(new { message = "Thiếu FEN hoặc nước đi tốt nhất cho bài tập." });
        }

        var created = _repository.AddPuzzle(request);
        return Created($"/api/puzzles/{created.Id}", created);
    }

    [HttpPost("extract")]
    public ActionResult<List<TacticalPuzzle>> ExtractFromGame([FromBody] BuildReportRequest request)
    {
        var extracted = PuzzleModel.ExtractFromGame(request?.Moves ?? []);
        return Ok(extracted);
    }

    [HttpPost("{id}/solve")]
    public ActionResult<TacticalPuzzle> MarkSolved(string id)
    {
        var updated = _repository.IncrementPuzzleSolved(id);
        if (updated == null) return NotFound(new { message = "Không tìm thấy bài tập." });
        return Ok(updated);
    }
}
