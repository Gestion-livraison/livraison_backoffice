import { RefObject, useEffect, useState } from "react";
import { Button } from "primereact/button";
import { Tooltip } from "primereact/tooltip";
import { classNames } from "primereact/utils";
// import MapboxDirections from "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions";
// import "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions.css";

export default function Directions({ mapRef, TOKEN }) {
  const [directionsEnabled, setDirectionsEnabled] = useState(false);
  const [directionsControl, setDirectionsControl] = useState(null);

  useEffect(() => {
    if (mapRef?.current) {
      const map = mapRef?.current?.getMap();

      if (directionsEnabled) {
        const directions = new MapboxDirections({
          accessToken: TOKEN,
          unit: "metric",
          profile: "mapbox/walking",
          language: "fr",
        });

        map.addControl(directions, "right");
        setDirectionsControl(directions);
      } else if (directionsControl) {
        map.removeControl(directionsControl);
        setDirectionsControl(null);
      }
    }
  }, [directionsEnabled, mapRef, TOKEN]);

  const toggleDirections = () => {
    setDirectionsEnabled(!directionsEnabled);
  };

  return (
    <>
      <div className="absolute right-2 top-250">
        <Button
          id="directions-btn"
          onClick={toggleDirections}
          className={classNames(
            "p-2 border-round shadow-2 transition-all transition-duration-200",
            {
              "bg-primary text-white": directionsEnabled,
              "bg-white text-gray-900": !directionsEnabled
            }
          )}
          style={{
            width: '2.5rem',
            height: '2.5rem',
            minWidth: '2.5rem',
            border: '1px solid var(--surface-border)'
          }}
          aria-label={directionsEnabled ? "Masquer les directions" : "Afficher les directions"}
        >
          <i 
            className={classNames(
              "text-lg",
              directionsEnabled ? "pi pi-directions-alt" : "pi pi-directions"
            )}
          />
        </Button>
      </div>

      <Tooltip 
        target="#directions-btn" 
        content={directionsEnabled ? "Masquer les directions" : "Afficher les directions"}
        position="left"
      />
    </>
  );
}

// Version alternative avec icônes personnalisées si vous préférez garder les icônes Bootstrap
export function DirectionsWithBootstrapIcons({ mapRef, TOKEN }) {
  const [directionsEnabled, setDirectionsEnabled] = useState(false);
  const [directionsControl, setDirectionsControl] = useState(null);

  useEffect(() => {
    if (mapRef?.current) {
      const map = mapRef?.current?.getMap();

      if (directionsEnabled) {
        const directions = new MapboxDirections({
          accessToken: TOKEN,
          unit: "metric",
          profile: "mapbox/walking",
          language: "fr",
        });

        map.addControl(directions, "right");
        setDirectionsControl(directions);
      } else if (directionsControl) {
        map.removeControl(directionsControl);
        setDirectionsControl(null);
      }
    }
  }, [directionsEnabled, mapRef, TOKEN]);

  const toggleDirections = () => {
    setDirectionsEnabled(!directionsEnabled);
  };

  return (
    <>
      <div className="absolute right-2" style={{ top: '250px' }}>
        <div
          id="directions-btn-custom"
          onClick={toggleDirections}
          className={classNames(
            "p-2 border-round border-1 cursor-pointer shadow-2 transition-all transition-duration-200 flex align-items-center justify-content-center",
            {
              "bg-primary text-white hover:bg-primary-600": directionsEnabled,
              "bg-white text-gray-900 hover:bg-gray-50": !directionsEnabled
            }
          )}
          style={{
            width: '2.5rem',
            height: '2.5rem',
            borderColor: 'var(--surface-border)'
          }}
          aria-label={directionsEnabled ? "Masquer les directions" : "Afficher les directions"}
        >
          {directionsEnabled ? (
            <SignTurnRightFill className="text-lg" />
          ) : (
            <SignTurnRight className="text-lg" />
          )}
        </div>
      </div>

      <Tooltip 
        target="#directions-btn-custom" 
        content={directionsEnabled ? "Masquer les directions" : "Afficher les directions"}
        position="left"
      />
    </>
  );
}

// Version avec styling inline pour plus de contrôle
export function DirectionsInlineStyles({ mapRef, TOKEN }) {
  const [directionsEnabled, setDirectionsEnabled] = useState(false);
  const [directionsControl, setDirectionsControl] = useState(null);

  useEffect(() => {
    if (mapRef?.current) {
      const map = mapRef?.current?.getMap();

      if (directionsEnabled) {
        const directions = new MapboxDirections({
          accessToken: TOKEN,
          unit: "metric",
          profile: "mapbox/walking",
          language: "fr",
        });

        map.addControl(directions, "right");
        setDirectionsControl(directions);
      } else if (directionsControl) {
        map.removeControl(directionsControl);
        setDirectionsControl(null);
      }
    }
  }, [directionsEnabled, mapRef, TOKEN]);

  const buttonStyle = {
    position: 'absolute',
    right: '8px',
    top: '250px',
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
    backgroundColor: directionsEnabled ? '#3b82f6' : '#ffffff',
    color: directionsEnabled ? '#ffffff' : '#374151'
  };

  const toggleDirections = () => {
    setDirectionsEnabled(!directionsEnabled);
  };

  return (
    <>
      <div
        id="directions-btn-inline"
        onClick={toggleDirections}
        style={buttonStyle}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = directionsEnabled ? '#2563eb' : '#f9fafb';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = directionsEnabled ? '#3b82f6' : '#ffffff';
        }}
        aria-label={directionsEnabled ? "Masquer les directions" : "Afficher les directions"}
      >
        {directionsEnabled ? (
          <SignTurnRightFill style={{ fontSize: '18px' }} />
        ) : (
          <SignTurnRight style={{ fontSize: '18px' }} />
        )}
      </div>

      <Tooltip 
        target="#directions-btn-inline" 
        content={directionsEnabled ? "Masquer les directions" : "Afficher les directions"}
        position="left"
      />
    </>
  );
}