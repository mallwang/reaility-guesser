const outcomeTypes = new Set(["created", "skipped", "duplicate", "failed"]);

export function createReport() {
  return { outcomes: [] };
}

export function addOutcome(report, outcome) {
  if (!report || !Array.isArray(report.outcomes)) {
    throw new TypeError("A collection report must contain an outcomes array.");
  }

  if (!outcome || !outcomeTypes.has(outcome.status)) {
    throw new TypeError("A collection outcome must have a supported status.");
  }

  report.outcomes.push({
    status: outcome.status,
    issueUrl: outcome.issueUrl ?? null,
    issueDate: outcome.issueDate ?? null,
    reason: outcome.reason ?? null,
    details: outcome.details ?? null,
  });

  return report;
}

export function serializeReport(report) {
  return `${JSON.stringify(report, null, 2)}\n`;
}
