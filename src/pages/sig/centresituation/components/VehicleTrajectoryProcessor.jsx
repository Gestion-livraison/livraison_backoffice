import React, { forwardRef, useImperativeHandle, useState, useEffect } from "react";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Message } from "primereact/message";
import { useTrajectories } from "../../../../hooks/useTrajectories";
import TrajectoryStats from "./TrajectoryStats";

const VehicleTrajectoryProcessor = forwardRef(({
  vehicles = [],
  mapboxToken = "",
  processingOptions = {},
  onTrajectoriesUpdate = () => {},
  onRawTrajectoriesUpdate = () => {},
  hideButton = false,
  autoLoad = false, // New prop for automatic processing
}, ref) => {
  const {
    processing,
    processedCount,
    totalCount,
    error,
    processTrajectories,
    getTrajectoryStats,
    resetState
  } = useTrajectories(vehicles, mapboxToken, processingOptions, {
    onTrajectoriesUpdate,
    onRawTrajectoriesUpdate
  });

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    processTrajectories,
    resetState,
    getTrajectoryStats
  }));

  // Auto-process when component mounts if autoLoad is true
  useEffect(() => {
    if (autoLoad && vehicles.length > 0 && mapboxToken) {
      processTrajectories();
    }
  }, [autoLoad, vehicles, mapboxToken]);

  if (!mapboxToken || mapboxToken.length < 10) {
    return (
      <div className="card mt-3">
        <div className="card-body">
          <Message 
            severity="error" 
            text="Token Mapbox invalide ou manquant. Veuillez vérifier votre configuration." 
          />
        </div>
      </div>
    );
  }

  const progressValue = totalCount > 0 ? (processedCount / totalCount) * 100 : 0;
  const hasProcessedData = !processing && !error && processedCount > 0;
  const noVehiclesSelected = !processing && !error && vehicles.length === 0;

  return (
    <div className="card mt-3">
      <div className="card-body">
        <h5 className="card-title">Traitement des Trajectoires</h5>
        <p className="card-text">
          {autoLoad ? 
            "Traitement automatique des trajectoires en cours..." : 
            "Cliquez sur le bouton pour traiter les trajectoires des véhicules sélectionnés."
          }
        </p>

        {!hideButton && !autoLoad && (
          <Button
            label={
              processing 
                ? `Traitement en cours... (${processedCount}/${totalCount})` 
                : "Traiter les trajectoires"
            }
            icon={processing ? "pi pi-spin pi-spinner" : "pi pi-play"}
            disabled={processing || vehicles.length === 0 || !mapboxToken}
            onClick={processTrajectories}
            className="p-button-sm mb-3"
            loading={processing}
          />
        )}

        {processing && (
          <div className="mb-3">
            <ProgressBar
              value={progressValue}
              showValue={false}
              className="mb-2"
              style={{ height: '6px' }}
            />
            <small className="text-muted d-block">
              {processedCount} / {totalCount} trajectoires traitées
              {totalCount > 0 && ` (${Math.round(progressValue)}%)`}
            </small>
          </div>
        )}

        {error && (
          <div className="mb-3">
            <Message 
              severity="error" 
              text={`Erreur : ${error.message || error}`}
              className="mb-2"
            />
            <div className="flex gap-2">
              <Button
                label="Réessayer"
                icon="pi pi-refresh"
                className="p-button-sm p-button-outlined"
                onClick={processTrajectories}
                disabled={processing}
              />
              <Button
                label="Réinitialiser"
                icon="pi pi-times"
                className="p-button-sm p-button-outlined p-button-secondary"
                onClick={resetState}
                disabled={processing}
              />
            </div>
          </div>
        )}

        {hasProcessedData && (
          <div className="mt-3">
            <Message 
              severity="success" 
              text={`${processedCount} trajectoires traitées avec succès`}
              className="mb-3"
            />
            <TrajectoryStats 
              stats={getTrajectoryStats()} 
              className="mt-2"
            />
            {!hideButton && (
              <Button
                label="Retraiter"
                icon="pi pi-replay"
                className="p-button-sm p-button-outlined mt-3"
                onClick={processTrajectories}
                disabled={processing}
              />
            )}
          </div>
        )}

        {noVehiclesSelected && (
          <Message 
            severity="info" 
            text="Aucun véhicule sélectionné pour le traitement"
          />
        )}
      </div>
    </div>
  );
});

VehicleTrajectoryProcessor.displayName = 'VehicleTrajectoryProcessor';

export default VehicleTrajectoryProcessor;