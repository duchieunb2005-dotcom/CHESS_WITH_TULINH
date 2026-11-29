using ChessAnalyzer.Models;
using ChessAnalyzer.Services;
using Microsoft.AspNetCore.Mvc;

namespace ChessAnalyzer.Controllers;

[ApiController]
[Route("api/games")]
public class GameController : ControllerBase
{
    private readonly IChessRepository _repository;

    public GameController(IChessRepository repository)
    {
        _repository = repository;
    }

    [HttpGet]
    public ActionResult<IReadOnlyList<SavedGameRecord>> List()
    {
        return Ok(_repository.GetGames());
    }

    [HttpGet("{id}")]
    public ActionResult<SavedGameRecord> GetById(string id)
    {
        var game = _repository.GetGame(id);
        if (game == null) return NotFound(new { message = "Không tìm thấy ván đấu." });
        return Ok(game);
    }

    [HttpPost]
    public ActionResult<SavedGameRecord> Save([FromBody] SaveGameRequest request)
    {
        if (request == null)
        {
            return BadRequest(new { message = "Dữ liệu ván đấu không hợp lệ." });
        }

        var saved = _repository.SaveGame(request);
        return CreatedAtAction(nameof(GetById), new { id = saved.Id }, saved);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(string id)
    {
        var removed = _repository.DeleteGame(id);
        if (!removed) return NotFound(new { message = "Không tìm thấy ván đấu cần xóa." });
        return NoContent();
    }
}
