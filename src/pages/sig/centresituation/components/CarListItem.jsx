import React, { useEffect, useState } from "react"
import { MapPin, Clock, Gauge } from "lucide-react"
import { Button } from "primereact/button"
import { Image } from "primereact/image"
import fetchApi from "../../../../helpers/fetchApi"

const TOKEN = "pk.eyJ1IjoibWFydGlubWJ4IiwiYSI6ImNrMDc0dnBzNzA3c3gzZmx2bnpqb2NwNXgifQ.D6Fm6UO9bWViernvxZFW_A"

// Géolocalisation
const reverseGeocode = async (lng, lat) => {
   try {
      const response = await fetch(
         `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${TOKEN}`,
      )
      const data = await response.json()
      return data.features?.[0]?.place_name || "Localisation inconnue"
   } catch {
      return "Erreur géolocalisation"
   }
}

export default function CarListItem({ car, onDetailsClick }) {
   const [locationName, setLocationName] = useState("")
   const [vehicules, setVehicules] = useState([])
   const [chauffeurinf, setChauffeur] = useState(null)

   useEffect(() => {
      const fetchAll = async () => {
         const res = await fetchApi(`/admin/vehicule/bycode/${car?.device_uid}`)
         setVehicules(res.result.data)
         setChauffeur(res?.result?.chauffeurs)
      }
      if (car?.device_uid) fetchAll()
   }, [car?.device_uid])

   useEffect(() => {
      const fetchLocation = async () => {
         const name = await reverseGeocode(car.longitude, car.latitude)
         setLocationName(name)
      }
      if (car.longitude && car.latitude) fetchLocation()
   }, [car.longitude, car.latitude])

   const isOnline = car.status === "online"

   return (
      <div className="p-3 mb-3 border-1 surface-border border-round bg-white flex flex-column gap-2 shadow-1">
         {/* Ligne 1 : Infos véhicule + bouton œil */}
         <div className="flex justify-content-between align-items-center">
            {/* Statut + image + IMEI */}
            <div className="flex align-items-center gap-3">
               <i className={`pi pi-circle-fill text-sm ${isOnline ? "text-green-500" : "text-gray-400"}`} />
               <Image
                  src={vehicules?.[0]?.PHOTO}
                  alt="Voiture"
                  imageStyle={{ width: "40px", height: "40px", objectFit: "cover" }}
                  preview
               />
               <div>
                  <div className="text-md font-bold">
                     {vehicules?.[0]?.marques?.DESC_MARQUE} {vehicules?.[0]?.modele?.DESC_MODELE}
                  </div>
                   <div className="text-sm text-500">
                     {vehicules?.[0]?.CODE} 
                  </div>
                  <div className="text-sm text-500">
                     {chauffeurinf?.rows?.[0]?.chauffeur?.NOM} {chauffeurinf?.rows?.[0]?.chauffeur?.PRENOM}
                  </div>
               </div>
            </div>

            {/* Bouton détail */}
            <Button
               icon="pi pi-eye"
               className="p-button-text p-button-rounded p-button-secondary"
               onClick={() => onDetailsClick(car)}
               tooltip="Voir détails"
            />
         </div>

         {/* Ligne 2 : Position + Temps + Vitesse */}
         <div className="flex justify-content-between align-items-center mt-2 flex-wrap gap-3">
            {/* Localisation */}
            <div className="flex align-items-center gap-2 text-sm text-700">
               <MapPin size={16} className="text-orange-500" />
               <span>{locationName}</span>
            </div>

            {/* Heure */}
            <div className="flex align-items-center gap-2 text-sm text-700">
               <Clock size={16} className="text-blue-500" />
               <span>{car.lastUpdate || "N/A"}</span>
            </div>

            {/* Vitesse */}
            {isOnline && (
               <div className="flex align-items-center gap-2 text-sm text-green-700 border-1 border-green-200 px-2 py-1 border-round bg-green-50">
                  <Gauge size={16} className="text-green-600" />
                  <span>{car.speed} km/h</span>
               </div>
            )}
         </div>
      </div>
   )
}
