import React from "react";

export default function ClusterMarker({ count, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        width: 40,
        height: 40,
        backgroundColor: "#3b82f6",
        borderRadius: "50%",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "bold",
        cursor: "pointer",
        boxShadow: "0 0 0 2px white",
      }}
      title={`${count} véhicules`}
    >
      {count}
    </div>
  );
}
