import React, { useState, useEffect, useRef } from "react";
import Map, {
  FullscreenControl,
  GeolocateControl,
  Layer,
  Marker,
  NavigationControl,
  Source,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Badge } from 'primereact/badge';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import { Tooltip } from 'primereact/tooltip';
import { CSSTransition } from 'react-transition-group';
import {
  Car,
  Clock,
  Route,
  X,
  MapPin,
  Calendar,
  Loader2,
  Undo2,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Trash2,
} from "lucide-react";
import axios from "axios";
import * as turf from "@turf/turf";
import { formatDateTime } from "../../../../lib/dates";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';

const TOKEN =
  "pk.eyJ1IjoibWFydGlubWJ4IiwiYSI6ImNrMDc0dnBzNzA3c3gzZmx2bnpqb2NwNXgifQ.D6Fm6UO9bWViernvxZFW_A";

const API_BASE_URL = "http://31.97.54.87:8000";

const convertPath = (originalPath) => {
  const prefixToReplace = "/var/www/html/api_teltonika/IMEI/";
  if (originalPath.startsWith(prefixToReplace)) {
    const imeiAndFile = originalPath.replace(prefixToReplace, "");
    return `/media/${imeiAndFile}`;
  }
  return originalPath;
};

const reverseGeocode = async (lng, lat) => {
  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${TOKEN}`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      return data.features[0].place_name;
    }
  } catch (error) {
    console.error("Geocoding error:", error);
  }
  return "";
};

// Status Badge Component
function StatusBadge({ isCorrect, className = "" }) {
  return (
    <Badge
      value={
        <div className="d-flex align-items-center gap-1">
          {isCorrect ? (
            <CheckCircle size={12} />
          ) : (
            <AlertCircle size={12} />
          )}
          <span>{isCorrect ? "Corrigé" : "Original"}</span>
        </div>
      }
      severity={isCorrect ? "success" : "info"}
      className={className}
    />
  );
}

function CourseCard({ course, onClick, isSelected, isLoading, trajectoryStatus }) {
  const [locationName, setLocationName] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);

  useEffect(() => {
    const fetchLocation = async () => {
      setLoadingLocation(true);
      const loc = await reverseGeocode(course.LONGITUDE, course.LATITUDE);
      setLocationName(loc);
      setLoadingLocation(false);
    };

    if (course.LONGITUDE && course.LATITUDE) fetchLocation();
  }, [course.LONGITUDE, course.LATITUDE]);

  const getDuration = (start, end) => {
    const startTime = new Date(start);
    const endTime = new Date(end);
    const durationMs = endTime - startTime;
    const totalSeconds = Math.floor(durationMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let result = "";
    if (hours > 0) result += `${hours}h `;
    if (minutes > 0 || hours > 0) result += `${minutes}m `;
    result += `${seconds}s`;
    return result.trim();
  };

  const isCorrect = trajectoryStatus?.is_corrected || course.IS_CORRECTED === 1;

  const cardHeader = (
    <div className="d-flex justify-content-between align-items-start">
      <div className="d-flex align-items-center gap-2">
        <Calendar size={20} className="text-primary" />
        <span className="small text-capitalize">
          {formatDateTime(course.TRIP_START)}
        </span>
      </div>
      <div className="d-flex align-items-center gap-2">
        <StatusBadge isCorrect={isCorrect} />
        {isSelected && isLoading && (
          <ProgressSpinner style={{ width: '16px', height: '16px' }} />
        )}
        <div
          className={`rounded-circle ${
            isSelected ? "bg-primary" : "bg-secondary"
          }`}
          style={{ width: '8px', height: '8px' }}
        />
      </div>
    </div>
  );

  const cardContent = (
    <div className="mt-3">
      <div className="d-flex align-items-center gap-3 mb-2">
        <div className="p-2 bg-light rounded">
          <Clock size={16} className="text-primary" />
        </div>
        <div>
          <p className="text-muted small mb-0">Durée</p>
          <p className="fw-medium mb-0">
            {getDuration(course.TRIP_START, course.TRIP_END)}
          </p>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        <div className="p-2 bg-light rounded">
          <MapPin size={16} className="text-success" />
        </div>
        <div className="flex-grow-1 text-truncate">
          {loadingLocation ? (
            <div className="d-flex align-items-center">
              <ProgressSpinner style={{ width: '12px', height: '12px' }} className="me-2" />
              <span className="small text-muted">Localisation...</span>
            </div>
          ) : locationName ? (
            <p className="fw-medium mb-0 text-truncate">{locationName}</p>
          ) : (
            <p className="fw-medium mb-0">
              {parseFloat(course.LATITUDE).toFixed(4)},{" "}
              {parseFloat(course.LONGITUDE).toFixed(4)}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <Card
      header={cardHeader}
      className={`mb-3 cursor-pointer transition-all ${
        isSelected
          ? "border-primary shadow-sm"
          : "border-secondary-subtle"
      }`}
      style={{
        cursor: 'pointer',
        transform: isSelected ? 'scale(1.02)' : 'scale(1)',
        transition: 'all 0.2s ease'
      }}
      onClick={() => onClick(course)}
    >
      {cardContent}
    </Card>
  );
}

export default function CarDetailsModal({ car, isOpen, onClose }) {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingCourse, setLoadingCourse] = useState(false);
  const [courses, setCourses] = useState([]);
  const [courseData, setCourseData] = useState(null);
  const [loadingCorrection, setLoadingCorrection] = useState(false);
  const [loadingUndo, setLoadingUndo] = useState(false);
  const [loadingUndoAll, setLoadingUndoAll] = useState(false);
  const [trajectoryStatuses, setTrajectoryStatuses] = useState({});
  const [correctedTrajectories, setCorrectedTrajectories] = useState([]);

  const mapRef = useRef(null);
  const toast = useRef(null);
  const [currentMapStyle] = useState("mapbox://styles/mapbox/streets-v12");

  // Show notification
  const showNotification = (message, type = "success") => {
    toast.current.show({
      severity: type,
      summary: type === "success" ? "Succès" : type === "warn" ? "Attention" : "Erreur",
      detail: message,
      life: 4000
    });
  };

  // Fetch trajectory status
  const fetchTrajectoryStatus = async (deviceUid, tripId) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/trajectory-status/${deviceUid}/${tripId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching trajectory status:", error);
      return null;
    }
  };

  // Fetch corrected trajectories
  const fetchCorrectedTrajectories = async (deviceUid) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/corrected-trajectories/${deviceUid}`
      );
      setCorrectedTrajectories(response.data.trajectories || []);
    } catch (error) {
      console.error("Error fetching corrected trajectories:", error);
      setCorrectedTrajectories([]);
    }
  };

  // Load courses and their statuses
  useEffect(() => {
    if (car?.device_uid && isOpen) {
      setLoadingCourses(true);
      Promise.all([
        axios.get(
          `${API_BASE_URL}/api/get_historiques_trajets/?device_uid=${car.device_uid}`
        ),
        fetchCorrectedTrajectories(car.device_uid),
      ])
        .then(async ([coursesRes]) => {
          const coursesData = coursesRes.data || [];
          setCourses(coursesData);

          // Fetch status for each trajectory
          const statuses = {};
          await Promise.all(
            coursesData.map(async (course) => {
              const status = await fetchTrajectoryStatus(
                car.device_uid,
                course.ID
              );
              if (status) {
                statuses[course.ID] = status;
              }
            })
          );
          setTrajectoryStatuses(statuses);
        })
        .catch((err) => {
          console.error(err);
          setCourses([]);
          setCorrectedTrajectories([]);
        })
        .finally(() => setLoadingCourses(false));
    } else {
      setCourses([]);
      setCorrectedTrajectories([]);
      setSelectedCourse(null);
      setCourseData(null);
      setTrajectoryStatuses({});
    }
  }, [car?.device_uid, isOpen]);

  // Load selected course data
  useEffect(() => {
    if (!selectedCourse) {
      setCourseData(null);
      return;
    }
    const fetchGeoJSON = async () => {
      setLoadingCourse(true);
      try {
        const path = convertPath(selectedCourse.PATH_FILE);
        const res = await fetch(`${API_BASE_URL}${path}`);
        const geojson = await res.json();

        if (geojson && typeof geojson === "object") {
          if (!geojson.features) {
            geojson.features = [];
          }
          if (!Array.isArray(geojson.features)) {
            geojson.features = [];
          }
          setCourseData(geojson);
        } else {
          console.error("Invalid GeoJSON format received");
          setCourseData({ features: [] });
        }
      } catch (err) {
        console.error("Error fetching GeoJSON:", err);
        setCourseData({ features: [] });
      } finally {
        setLoadingCourse(false);
      }
    };
    fetchGeoJSON();
  }, [selectedCourse]);

  // Fit map to trajectory bounds
  useEffect(() => {
    if (
      courseData?.features &&
      Array.isArray(courseData.features) &&
      mapRef.current
    ) {
      const coords = courseData.features
        .filter((f) => f?.geometry?.coordinates)
        .map((f) => f.geometry.coordinates);

      const map = mapRef.current.getMap();

      if (!map.isStyleLoaded()) {
        map.once("styledata", () => {
          if (coords.length > 1) {
            try {
              const line = turf.lineString(coords);
              map.fitBounds(turf.bbox(line), { padding: 40 });
            } catch (error) {
              console.error("Error fitting bounds:", error);
            }
          } else if (coords.length === 1) {
            map.flyTo({ center: coords[0], zoom: 15 });
          }
        });
      } else {
        if (coords.length > 1) {
          try {
            const line = turf.lineString(coords);
            map.fitBounds(turf.bbox(line), { padding: 40 });
          } catch (error) {
            console.error("Error fitting bounds:", error);
          }
        } else if (coords.length === 1) {
          map.flyTo({ center: coords[0], zoom: 15 });
        }
      }
    }
  }, [courseData]);

  // Handle trajectory correction
  const handleCorrectTrajectory = async () => {
    if (!selectedCourse) return;
    setLoadingCorrection(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/correct-trajectory/${selectedCourse.DEVICE_UID}/${selectedCourse.ID}`
      );

      if (response.data && response.data.corrected_file) {
        const path = convertPath(response.data.corrected_file);
        const res = await fetch(`${API_BASE_URL}${path}`);
        const geojson = await res.json();

        if (geojson && typeof geojson === "object") {
          if (!geojson.features) {
            geojson.features = [];
          }
          if (!Array.isArray(geojson.features)) {
            geojson.features = [];
          }
          setCourseData(geojson);

          // Update trajectory status
          const newStatus = await fetchTrajectoryStatus(
            selectedCourse.DEVICE_UID,
            selectedCourse.ID
          );
          if (newStatus) {
            setTrajectoryStatuses((prev) => ({
              ...prev,
              [selectedCourse.ID]: newStatus,
            }));
          }

          // Refresh corrected trajectories list
          await fetchCorrectedTrajectories(car.device_uid);

          showNotification("Trajectoire corrigée avec succès!", "success");
        }
      } else {
        showNotification("Aucun fichier corrigé reçu", "warn");
      }
    } catch (error) {
      console.error("Erreur lors de la correction :", error);
      showNotification("Erreur lors de la correction", "error");
    } finally {
      setLoadingCorrection(false);
    }
  };

  // Handle undo trajectory correction
  const handleUndoCorrection = async () => {
    if (!selectedCourse) return;
    setLoadingUndo(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/undo-correction/${selectedCourse.DEVICE_UID}/${selectedCourse.ID}`
      );

      if (response.data && response.data.trajectory?.original_geojson) {
        setCourseData(response.data.trajectory.original_geojson);
      } else {
        // Reload the original trajectory
        const path = convertPath(selectedCourse.PATH_FILE);
        const res = await fetch(`${API_BASE_URL}${path}`);
        const geojson = await res.json();
        setCourseData(geojson);
      }

      // Update trajectory status
      const newStatus = await fetchTrajectoryStatus(
        selectedCourse.DEVICE_UID,
        selectedCourse.ID
      );
      if (newStatus) {
        setTrajectoryStatuses((prev) => ({
          ...prev,
          [selectedCourse.ID]: newStatus,
        }));
      }

      // Refresh corrected trajectories list
      await fetchCorrectedTrajectories(car.device_uid);

      showNotification("Correction annulée avec succès!", "success");
    } catch (error) {
      console.error("Erreur lors de l'annulation :", error);
      showNotification("Erreur lors de l'annulation", "error");
    } finally {
      setLoadingUndo(false);
    }
  };

  // Handle undo all corrections
  const handleUndoAllCorrections = async () => {
    if (!car?.device_uid) return;
    setLoadingUndoAll(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/undo-all-corrections/${car.device_uid}`
      );

      if (response.data) {
        const { undone, failed, total_processed } = response.data;
        
        // Refresh all trajectory statuses
        const statuses = {};
        await Promise.all(
          courses.map(async (course) => {
            const status = await fetchTrajectoryStatus(
              car.device_uid,
              course.ID
            );
            if (status) {
              statuses[course.ID] = status;
            }
          })
        );
        setTrajectoryStatuses(statuses);

        // Refresh corrected trajectories list
        await fetchCorrectedTrajectories(car.device_uid);

        // If currently selected course was corrected, reload it
        if (selectedCourse && trajectoryStatuses[selectedCourse.ID]?.is_corrected) {
          const path = convertPath(selectedCourse.PATH_FILE);
          const res = await fetch(`${API_BASE_URL}${path}`);
          const geojson = await res.json();
          setCourseData(geojson);
        }

        showNotification(
          `${undone} corrections annulées sur ${total_processed} trajectoires${
            failed > 0 ? `, ${failed} échecs` : ""
          }`,
          failed > 0 ? "warn" : "success"
        );
      }
    } catch (error) {
      console.error("Erreur lors de l'annulation globale :", error);
      showNotification("Erreur lors de l'annulation globale", "error");
    } finally {
      setLoadingUndoAll(false);
    }
  };

  const getLineString = () => {
    if (
      !courseData ||
      !courseData.features ||
      !Array.isArray(courseData.features) ||
      courseData.features.length < 2
    ) {
      return null;
    }

    const coords = courseData.features
      .filter((f) => f?.geometry?.coordinates)
      .map((f) => f.geometry.coordinates);

    if (coords.length < 2) {
      return null;
    }

    return {
      type: "Feature",
      geometry: { type: "LineString", coordinates: coords },
    };
  };

  const selectedTrajectoryStatus = selectedCourse
    ? trajectoryStatuses[selectedCourse.ID]
    : null;
  const canCorrect = selectedCourse && !selectedTrajectoryStatus?.is_corrected;
  const canUndo = selectedCourse && selectedTrajectoryStatus?.is_corrected;
  const hasCorrections = correctedTrajectories.length > 0;

  const dialogHeader = (
    <div className="d-flex justify-content-between align-items-center w-100">
      <div>
        <h5 className="mb-0">{car?.name}</h5>
        {correctedTrajectories.length > 0 && (
          <small className="text-muted">
            {correctedTrajectories.length} trajectoire(s) corrigée(s)
          </small>
        )}
      </div>
    </div>
  );

  if (!car) return null;

  return (
    <>
      <Toast ref={toast} />
      
      <Dialog
        visible={isOpen}
        style={{ width: '95vw', height: '90vh' }}
        maximizable
        modal
        header={dialogHeader}
        onHide={() => {
          onClose();
          setSelectedCourse(null);
          setCourses([]);
          setTrajectoryStatuses({});
          setCorrectedTrajectories([]);
        }}
        className="car-details-modal"
      >
        <div className="row h-100 g-0">
          {/* Map */}
          <div className="col-md-8 position-relative">
            <Map
              ref={mapRef}
              initialViewState={{
                longitude: car.longitude,
                latitude: car.latitude,
                zoom: 14,
              }}
              style={{ width: "100%", height: "100%" }}
              mapStyle={currentMapStyle}
              mapboxAccessToken={TOKEN}
              fog={{}}
              attributionControl={false}
              onLoad={() => {
                const map = mapRef.current?.getMap();
                if (map) {
                  map.on("error", (e) => {
                    console.warn("Mapbox error:", e);
                  });
                }
              }}
            >
              <NavigationControl position="top-right" />
              <GeolocateControl position="top-right" />
              <FullscreenControl position="top-right" />

              <Marker
                longitude={car.longitude}
                latitude={car.latitude}
                anchor="center"
              >
                <div
                  className={`rounded-circle d-flex align-items-center justify-content-center ${
                    car.status === "online"
                      ? "bg-success shadow"
                      : "bg-secondary shadow"
                  }`}
                  style={{ width: '40px', height: '40px' }}
                >
                  <Car size={20} className="text-white" />
                </div>
              </Marker>

              {getLineString() && (
                <Source id="route" type="geojson" data={getLineString()}>
                  <Layer
                    id="route"
                    type="line"
                    layout={{ "line-join": "round", "line-cap": "round" }}
                    paint={{
                      "line-color": selectedTrajectoryStatus?.is_corrected
                        ? "#10b981"
                        : "#3b82f6",
                      "line-width": 8,
                      "line-opacity": 0.8,
                    }}
                  />
                </Source>
              )}
            </Map>
          </div>

          {/* Sidebar */}
          <div className="col-md-4 bg-light border-start">
            <div className="h-100 d-flex flex-column">
              {/* Action Buttons */}
              <div className="p-3 border-bottom bg-white">
                <div className="d-grid gap-2">
                  <Button
                    icon={loadingCorrection ? null : <Route size={16} />}
                    label={loadingCorrection ? "Correction..." : "Corriger la trajectoire"}
                    disabled={!canCorrect || loadingCorrection}
                    loading={loadingCorrection}
                    onClick={handleCorrectTrajectory}
                    severity="info"
                    className="w-100"
                  />

                  <Button
                    icon={loadingUndo ? null : <Undo2 size={16} />}
                    label={loadingUndo ? "Annulation..." : "Annuler la correction"}
                    disabled={!canUndo || loadingUndo}
                    loading={loadingUndo}
                    onClick={handleUndoCorrection}
                    severity="warning"
                    className="w-100"
                  />

                  <Button
                    icon={loadingUndoAll ? null : <RotateCcw size={16} />}
                    label={loadingUndoAll ? "Annulation globale..." : "Annuler toutes les corrections"}
                    disabled={!hasCorrections || loadingUndoAll}
                    loading={loadingUndoAll}
                    onClick={handleUndoAllCorrections}
                    severity="danger"
                    className="w-100"
                  />
                </div>
              </div>

              {/* Courses List */}
              <div className="flex-grow-1 overflow-auto p-3">
                {loadingCourses ? (
                  <div className="d-flex justify-content-center align-items-center h-100">
                    <ProgressSpinner style={{ width: '50px', height: '50px' }} />
                  </div>
                ) : (
                  <div>
                    {courses.map((course, idx) => (
                      <CourseCard
                        key={`${course.DEVICE_UID}-${idx}`}
                        course={course}
                        onClick={setSelectedCourse}
                        isSelected={selectedCourse === course}
                        isLoading={selectedCourse === course && loadingCourse}
                        trajectoryStatus={trajectoryStatuses[course.ID]}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Dialog>

      <style jsx global>{`
        .car-details-modal .p-dialog-content {
          height: calc(90vh - 120px);
          padding: 0;
        }
        
        .car-details-modal .p-dialog-header {
          padding: 1rem;
        }
        
        .cursor-pointer {
          cursor: pointer;
        }
        
        .transition-all {
          transition: all 0.2s ease;
        }
      `}</style>
    </>
  );
}