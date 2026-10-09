
import { lazy } from "react";
import { Route } from "react-router-dom";
const Itineraire_listPage = lazy(() => import("../../pages/gestion_itineraire/Itineraire_listPage"));
const DetailItineraire = lazy(() => import("../../pages/gestion_itineraire/components/DetailItineraire"))

export const Gestion_itineraire_items = {
    entre: {
        path: "itineraire",
        name: "Gestion des Itinéraires",
        component: Itineraire_listPage
    },
    detail:{
        path: "itineraire/detail/:ID_ITINERAIRE",
        name: "Détail Itinéraire",
        component: DetailItineraire
    }
} 
var Gestion_itineraire_routes = []
for (let key in Gestion_itineraire_items) {
    const route = Gestion_itineraire_items[key]
    Gestion_itineraire_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default Gestion_itineraire_routes