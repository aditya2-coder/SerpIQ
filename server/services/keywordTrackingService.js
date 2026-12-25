import { rankTracker } from "./rankTrackerService.js";

export async function keywordTracking(tracking) {
  try {
    tracking.status = "checking";
    await tracking.save();

    let result;
    // Try up to 2 times for reliability
    for (let attempt = 1; attempt <= 2; attempt++) {
      result = await rankTracker(tracking.keyword, tracking.domain);
      if (result?.success && result?.data?.totalResultsScanned > 0) break;
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, result?.success ? 3000 : 5000));
      }
    }

    if (result?.success) {
      const prev = tracking.currentPosition;
      const newPosition = result.data.position ?? null;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Update current & best position
      tracking.currentPosition = newPosition;
      tracking.currentPage = result.data.page ?? null;
      tracking.competitors = result.data.competitors ?? [];
      tracking.lastChecked = new Date();
      tracking.status = "completed";

      // Update stats
      tracking.positionChange = prev && newPosition ? prev - newPosition : 0;
      if (newPosition && (!tracking.bestPosition || newPosition < tracking.bestPosition)) {
        tracking.bestPosition = newPosition;
      }

      // Update today's entry if it already exists, otherwise push a new one
      const historyEntry = {
        position: newPosition,
        date: today,
        page: result.data.page ?? null,
        title: result.data.title || "",
        snippet: result.data.snippet || "",
      };

      const idx = tracking.rankHistory.findIndex(
        (h) => h.date && new Date(h.date).toDateString() === today.toDateString()
      );

      if (idx >= 0) tracking.rankHistory[idx] = historyEntry;
      else tracking.rankHistory.push(historyEntry); // Fixed: rankHistory (capital H)
    } else {
      tracking.status = "failed";
    }

    await tracking.save();
    return result;
  } catch (err) {
    console.error("keywordTracking error:", err.message);
    tracking.status = "failed";
    await tracking.save();
    return { success: false, error: err.message }; // Removed duplicate return
  }
}