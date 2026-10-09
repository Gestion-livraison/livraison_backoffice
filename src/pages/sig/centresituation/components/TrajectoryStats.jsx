import React from "react";

const TrajectoryStats = ({ stats }) => {
  if (!stats) {
    return <div>Aucune statistique disponible</div>;
  }

  return (
    <div style={{ padding: "1rem", border: "1px solid #ddd", borderRadius: 6, backgroundColor: "#fafafa", maxWidth: 400 }}>
      <h3>Statistiques des trajectoires</h3>
      <ul style={{ listStyleType: "none", paddingLeft: 0 }}>
        <li><strong>Total trajectoires :</strong> {stats.totalTrajectories}</li>
        <li><strong>Total arrêts :</strong> {stats.totalStops}</li>
        <li><strong>Points traités :</strong> {stats.totalProcessedPoints}</li>
        <li><strong>Points originaux :</strong> {stats.totalOriginalPoints}</li>
        <li><strong>Taux de compression moyen :</strong> {stats.averageCompressionRatio.toFixed(2)} %</li>
      </ul>
    </div>
  );
};

export default TrajectoryStats;
