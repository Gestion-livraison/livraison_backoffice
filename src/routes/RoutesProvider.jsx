import { Route, Routes } from "react-router-dom"
import RootPage from "../pages/home/RootPage"
import administration_routes from "./admin/administration_routes"
import tracking_routes from "./sig/trackingcarte_route";
import marque_vehicule_routes from "./marque_vehicule/marque_vehicule_routes";
import model_vehicule_routes from "./model_vehicule/model_vehicule_routes";
import shift_vehicule_routes from "./shift_vehicule/shift_vehicule_routes";
import type_propriretaire_routes from "./type_proprietaire/type_proprietaire_routes";
import type_propriretairemoral_routes from "./type_proprietairemoral/type_proprietairemoral_routes";
import proprietaire_routes from "./proprietaire/proprietaire_routes";
import NotFound from "../components/app/NotFound"
import { Suspense } from "react"
import SlimTopLoading from "../components/app/SlimTopLoading"
import vehicules_routes from "./vehicule/vehicule_routes";
import assureur_routes from "./assureur/assureur_routes";
import chauffeur_routes from "./chauffeur/chauffeur_routes";
import centre_situation_routes from "./sig/centre_situation_route";
import profil_routes from "./profil/profil_routes";
import utilisateur_routes from "./users/users_routes";
import sim_management_routes from "./simManagement/simManagement_routes";
import Centre_situation from "../pages/sig/centresituation/Centre_situation"
import gestionaire_routes from "./gestionaire/gestionaire_route";
import tableauBordGeneral_routes from "./tb/tableau_bord_general";
import anomalie_routes from "./anomalie/anomalie_routes";
import Gestion_entreSortie_routes from "./entresortie/entresortie_routes";
import sidebar_routes from "./sidebar/sidebar_routes";
import chat_app_routes from "./chat/chat_routes";
import chauffeurespace_routes from "./chauffeurespacepersonel/chauffespaceperson_routes";
import { useSelector } from "react-redux";
import { userSelector } from "../store/selectors/userSelector";
import ChauffeurDashboardResponsive from "../pages/espacepersonnel/ChauffeurEspaceComponent";
import Gestion_itineraire_routes from "./gestion_itineraire/gestion_itineraire_routes";
import incident_routes from "./incident/incident_routes";
import type_produits_routes from "./typeproduit/typeproduit_routes";
import produit_routes from "./produit/produit_routes";
import client_routes from "./clients/clients_routes";
import stock_routes from "./stock/stock_routes";
import StockChart from "../pages/dashbord/DashbordPrincipal";
import Commande_routes from "./commande/commande_routes";
import employe_routes from "./employe/employe_routes";


export default function RoutesProvider() {
   const user=useSelector(userSelector)
   return (
      <Suspense fallback={<SlimTopLoading />}>
         <Routes>
            {/* <Route path="/" element={<StockChart />}></Route>  */}
            <Route path="/" element={<Centre_situation />}></Route> 
            {sidebar_routes}
            {/* {centre_situation_routes} */}
            {administration_routes}
            {tracking_routes}
            {marque_vehicule_routes}
            {model_vehicule_routes}
            {shift_vehicule_routes}
            {type_propriretaire_routes}
            {type_propriretairemoral_routes}
            {proprietaire_routes}
            {vehicules_routes}
            {assureur_routes}
            {chauffeur_routes}
            {/* {profil_routes} */}
            {utilisateur_routes}
            {sim_management_routes}
            {gestionaire_routes}
            {tableauBordGeneral_routes}
            
            {profil_routes}
            {chat_app_routes}
            {type_produits_routes}
            {produit_routes}
            {client_routes}
            {stock_routes}
            {Commande_routes}
            {employe_routes}
            <Route Component={NotFound} path="*" />
         </Routes>
      </Suspense>
   )
}
