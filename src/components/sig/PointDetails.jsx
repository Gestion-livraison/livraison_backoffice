import React from "react";
import { X } from "lucide-react";

const PointDetails = ({ point, onClose }) => {
  if (!point) return null;

  const { speed, altitude, satellites, timestamp } = point.properties || {};
  const [lng, lat] = point.geometry?.coordinates || [];

  return (
    <div className="absolute top-4 left-4 z-50 bg-white rounded-lg shadow-lg border p-4 w-64">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-base font-semibold text-gray-800">
          Détails du point
        </h3>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-200 transition"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <div className="space-y-2 text-sm text-gray-700">
        <div>
          <strong>Latitude:</strong> {lat?.toFixed(6)}
        </div>
        <div>
          <strong>Longitude:</strong> {lng?.toFixed(6)}
        </div>
        <div>
          <strong>Vitesse:</strong> {speed} km/h
        </div>
        <div>
          <strong>Altitude:</strong> {altitude} m
        </div>
        <div>
          <strong>Satellites:</strong> {satellites}
        </div>
        {timestamp && (
          <div>
            <strong>Date/Heure:</strong>{" "}
            {new Date(timestamp).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
};

export default PointDetails;
