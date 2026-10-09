import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Navigation,
  Circle,
  ChevronUp,
  ChevronDown,
  Eye,
  MapPin,
  Clock,
  Fuel,
  Gauge,
  Route,
  X,
  Activity,
} from "lucide-react";
import { Marker } from "react-map-gl/mapbox";
import fetchApi from "../../../../helpers/fetchApi";
import { Image } from "primereact/image";

export default function CarMarker({ car, onClick }) {
  const isOnline = car.status === "online";
    const [vehicules, setVehicules] = useState([]);
    const [chauffeurinf, setChauffeur] = useState(null);
 
    useEffect(() => {
      const fetchAll = async () => {
        const res = await fetchApi(`/admin/vehicule/bycode/${car?.device_uid}`);
        setVehicules(res.result.data);
        setChauffeur(res?.result?.chauffeurs);
      };
      if (car?.device_uid) fetchAll();
    }, [car?.device_uid]);

  return (
    <Marker
      longitude={car.longitude}
      latitude={car.latitude}
      anchor="center"
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick(car);
      }}
    >
      <motion.div
        // animate={{
        //   scale: isOnline ? [1, 1.2, 1] : 1,
        // }}
        // transition={{
        //   duration: 2,
        //   repeat: isOnline ? Infinity : 0,
        //   ease: "easeInOut",
        // }}
        className={`
           rounded-5 flex items-center justify-center cursor-pointer
          ${
            isOnline
              ? "bg-green-500 shadow-lg shadow-green-500/50"
              : "bg-gray-500 shadow-lg shadow-gray-500/50"
          }
        `}
        style={{
          width: "45px",
          height: "45px",
          alignItems: "center",
        }}
      >
        {/* <Car className="w-6 h-6 text-white" />
         */}
        <Image
        src={vehicules?.[0]?.PHOTO}
         className="rounded-5 ml-1 object-fit-cover"
         imageClassName="rounded-5 object-fit-cover"
         imageStyle={{ width: "35px", height: "35px" }}
         style={{ width: "35px", height: "35px" }}
         preview
        />
      </motion.div>
    </Marker>
  );
}
