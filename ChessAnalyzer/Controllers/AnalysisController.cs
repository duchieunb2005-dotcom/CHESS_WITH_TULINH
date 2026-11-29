using ChessAnalyzer.Models;
using Microsoft.AspNetCore.Mvc;

namespace ChessAnalyzer.Controllers;

[ApiController]
[Route("api/analysis")]
public class AnalysisController : ControllerBase
{
    [HttpGet("classifications")]
    public ActionResult<IReadOnlyDictionary<string, ClassificationMeta>> GetClassifications()
    {
        return Ok(MoveClassifications.Meta);
    }

    [HttpGet("time-controls")]
    public ActionResult<IReadOnlyList<TimeControlCategoryInfo>> GetTimeControls()
    {
        return Ok(TimeControlModel.Categories);
    }

    [HttpGet("opening")]
    public IActionResult LookupOpening([FromQuery] string fen)
    {
        var opening = OpeningBookModel.Lookup(fen);
        return Ok(new { opening });
    }

    [HttpPost("classify")]
    public ActionResult<ClassifyMoveResponse> ClassifyMove([FromBody] ClassifyMoveRequest request)
    {
        if (request == null)
        {
            return BadRequest(new { message = "Thiếu dữ liệu phân loại nước đi." });
        }

        var result = MoveClassifierModel.Classify(request);
        return Ok(result);
    }

    [HttpPost("report")]
    public ActionResult<GameSummaryReport> BuildReport([FromBody] BuildReportRequest request)
    {
        var moves = request?.Moves ?? [];
        var report = EvaluationModel.BuildReport(moves);
        return Ok(report);
    }
}
