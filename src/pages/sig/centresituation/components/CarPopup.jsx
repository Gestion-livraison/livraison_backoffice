import React, { useEffect, useState } from 'react';
import { 
  Car, 
  Gauge, 
  Satellite, 
  Power, 
  MapPin, 
  User, 
  Smartphone, 
  ChevronRight,
  Signal,
  BatteryCharging,
  Clock
} from 'lucide-react';
import fetchApi from '../../../../helpers/fetchApi';
import { Image } from 'primereact/image';

const CarPopup = ({ selectedMapCar, handleCarDetailsClick }) => {
   const [vehicules, setVehicules] = useState([]);
      const [chauffeurinf, setChauffeur] = useState(null);
    console.log("CarMarker car", vehicules);
      useEffect(() => {
        const fetchAll = async () => {
          const res = await fetchApi(`/admin/vehicule/bycode/${selectedMapCar?.device_uid}`);
          setVehicules(res.result.data);
          setChauffeur(res?.result?.chauffeurs);
        };
        if (selectedMapCar?.device_uid) fetchAll();
      }, [selectedMapCar?.device_uid]);
  if (!selectedMapCar) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-xl w-full overflow-hidden">
      {/* Header with status indicator */}
      <div className={`p-3 ${selectedMapCar.status === "online" ? "bg-green-50" : "bg-gray-100"} border-b flex items-center`}>
        <div className={`w-3 h-3 rounded-full mr-2 ${selectedMapCar.status === "online" ? "bg-green-500" : "bg-gray-400"}`}>
           <Image
            src={vehicules?.[0]?.PHOTO}
            className="rounded-5 ml-1 object-fit-cover mb-2 mt-1"
            imageClassName="rounded-5 object-fit-cover"
            imageStyle={{ width: "50px", height: "50px" }}
            style={{ width: "50px", height: "50px" }}
            preview
            />
        </div>
        <h3 className="font-bold text-gray-800 truncate">{vehicules?.[0]?.modele.DESC_MODELE} {vehicules?.[0]?.marques.DESC_MARQUE}</h3>
      </div>
      
      <div className="p-2">
        {/* Driver and location */}
        <div className="flex flex-col items-start mb-2 text-sm">
          <div className="flex items-center">
            <User className="text-gray-500 " />
           <span className="text-gray-700 mr-3" style={{width:'200px'}}>
            {chauffeurinf?.rows?.[0]?.chauffeur?.NOM && chauffeurinf?.rows?.[0]?.chauffeur?.PRENOM 
              ? `${chauffeurinf.rows[0].chauffeur.NOM} ${chauffeurinf.rows[0].chauffeur.PRENOM}` 
              : "Unassigned"}
          </span>
          </div>
          <div className="flex items-center">
            <MapPin className="w-4 h-4 text-gray-500 mr-1" />
            <span className="text-gray-700">{selectedMapCar.location || "Unknown"}</span>
          </div>
        </div>
        
        {/* Status grid */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div className="flex items-center bg-gray-50 p-2 rounded">
            <Gauge className="w-4 h-4 text-blue-500 mr-1" />
            <div>
              <p className="text-xs text-gray-500">Speed</p>
              <p className="font-medium">{selectedMapCar.speed} km/h</p>
            </div>
          </div>
          
          <div className="flex items-center bg-gray-50 p-2 rounded">
            <Signal className="w-4 h-4 text-blue-500 mr-1" />
            <div>
              <p className="text-xs text-gray-500">Signal</p>
              <p className={`font-medium ${selectedMapCar.gnss_status === 1 ? "text-green-600" : "text-red-600"}`}>
                {selectedMapCar.gnss_status === 1 ? "Strong" : "Weak"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center bg-gray-50 p-2 rounded">
            <Power className="w-4 h-4 text-blue-500 mr-1" />
            <div>
              <p className="text-xs text-gray-500">Ignition</p>
              <p className={`font-medium ${selectedMapCar.ignition === 1 ? "text-green-600" : "text-red-600"}`}>
                {selectedMapCar.ignition === 1 ? "On" : "Off"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center bg-gray-50 p-2 rounded">
            <BatteryCharging className="w-4 h-4 text-blue-500 mr-1" />
            <div>
              <p className="text-xs text-gray-500">Battery</p>
              <p className="font-medium">85%</p>
            </div>
          </div>
        </div>
        
        {/* Device info */}
        <div className="flex items-center justify-between bg-gray-50 p-2 rounded mb-2">
          <div className="flex items-center">
            <Smartphone className="w-4 h-4 text-gray-500 mr-2" />
            <span className="text-xs text-gray-600">IMEI:</span>
          </div>
          <span className="text-xs font-mono bg-gray-200 px-1.5 py-0.5 rounded">
            {selectedMapCar.device_uid}
          </span>
        </div>
        
        {/* View details button */}
        <button
          onClick={() => handleCarDetailsClick(selectedMapCar)}
          className="w-full flex items-center justify-center bg-primary hover:bg-primary/80 text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium"
        >
          Voir Details
          <ChevronRight className="w-4 h-4 ml-1" />
        </button>
      </div>
      
      {/* Footer with last update */}
      <div className="bg-gray-50 px-3 py-2 text-xs text-gray-500 border-t flex items-center">
        <Clock className="w-3 h-3 mr-1" />
        {selectedMapCar.lastUpdate || "Just now"}
      </div>
    </div>
  );
};

export default CarPopup;