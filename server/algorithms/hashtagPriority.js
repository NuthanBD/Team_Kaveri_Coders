function calculateRecencyScore(latestTimestamp, newestTimestamp, oldestTimestamp) {
  const latest = Date.parse(latestTimestamp);
  const newest = Date.parse(newestTimestamp);
  const oldest = Date.parse(oldestTimestamp);

  if (![latest, newest, oldest].every(Number.isFinite) || newest === oldest) {
    return 100;
  }

  return Math.round(((latest - oldest) / (newest - oldest)) * 100);
}

function calculateHashtagPriority(incidents) {
  const grouped = new Map();

  incidents
    .filter((incident) => incident.hashtag)
    .forEach((incident) => {
      if (!grouped.has(incident.hashtag)) {
        grouped.set(incident.hashtag, []);
      }
      grouped.get(incident.hashtag).push(incident);
    });

  if (grouped.size === 0) {
    return [];
  }

  const groups = Array.from(grouped.entries()).map(([hashtag, reports]) => ({
    hashtag,
    reports,
    reportCount: reports.length,
    uniqueReporterCount: new Set(reports.map((report) => report.reporterId)).size,
    latestTimestamp: reports.reduce((latest, report) => {
      return Date.parse(report.timestamp) > Date.parse(latest) ? report.timestamp : latest;
    }, reports[0].timestamp)
  }));

  const maxReportCount = Math.max(...groups.map((group) => group.reportCount), 1);
  const maxUniqueReporterCount = Math.max(...groups.map((group) => group.uniqueReporterCount), 1);
  const newestTimestamp = groups.reduce((newest, group) => {
    return Date.parse(group.latestTimestamp) > Date.parse(newest) ? group.latestTimestamp : newest;
  }, groups[0].latestTimestamp);
  const oldestTimestamp = groups.reduce((oldest, group) => {
    return Date.parse(group.latestTimestamp) < Date.parse(oldest) ? group.latestTimestamp : oldest;
  }, groups[0].latestTimestamp);

  return groups
    .map((group) => {
      const uniqueReporterScore = (group.uniqueReporterCount / maxUniqueReporterCount) * 100;
      const reportCountScore = (group.reportCount / maxReportCount) * 100;
      const recencyScore = calculateRecencyScore(group.latestTimestamp, newestTimestamp, oldestTimestamp);
      const priorityScore = Math.round(
        0.5 * uniqueReporterScore + 0.3 * reportCountScore + 0.2 * recencyScore
      );

      return {
        hashtag: group.hashtag,
        reportCount: group.reportCount,
        uniqueReporterCount: group.uniqueReporterCount,
        priorityScore
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

module.exports = {
  calculateHashtagPriority
};
