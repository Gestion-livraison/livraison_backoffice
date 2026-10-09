import HighchartsReact from "highcharts-react-official"
import * as Highcharts from "highcharts"
import DashbordvehiculeProprietaire from "./components/DashbordvehiculeProprietaire"
import DashbordVehiculeAssurence from "./components/DashbordVehiculeAssurence"
import Dashbordvehiculechauffeur from "./components/DashbordVehiculechauffeur"
import DashbordVehiculeMarque from "./components/DashbordVehiculeMarque"
import DashbordVehiculeEtat from "./components/DashborVehiculeEtat"
import { Card } from "primereact/card"
import { Calendar } from "primereact/calendar"
import moment from "moment"
import DashborbdAnomalie from "./components/DashbordAnomalie"
import RetourVehiculeDashboard from "./components/RetourVehiculeDashbord"
import DashbordDemande from "./components/DashbordDemande"

export default function Tableau_General() {
   // Obtenir la date d'aujourd'hui formatée
   const today = new Date()
   const formattedDate = moment(today).format("DD/MM/YYYY")

   return (
      <>
         <div className="main_content">
            <div className="flex justify-content-between align-items-center mb-4">
               <div className="text-xl font-bold">
                  {/* <i className="pi pi-calendar mr-2"></i>
                  Aujourd'hui, {formattedDate} */}
               </div>
               <Calendar
                  value={today}
                  showIcon
                  readOnlyInput
                  className="p-calendar-right mt-3 ml-3"
                  style={{ width: "400px" }}
               />
            </div>

            <div className="row mt-3">
               <div className="col-md-6 mb-4">
                  <DashbordVehiculeEtat />
               </div>
               <div className="col-md-6 mb-4">
                  <DashbordvehiculeProprietaire />
               </div>
               <div className="col-md-6 mb-4">
                  <DashbordVehiculeAssurence />
               </div>

               <div className="col-md-6 mb-4">
                  <DashbordVehiculeMarque />
               </div>
               <div className="col-md-6 mb-4">
                  <Dashbordvehiculechauffeur />
               </div>
               <div className="col-md-6 mb-4">
                  <DashborbdAnomalie />
               </div>
               <div className="col-md-6">
                  <RetourVehiculeDashboard />
               </div>
               <div className="col-md-6">
                  <DashbordDemande />
               </div>
            </div>
         </div>
      </>
   )
}
