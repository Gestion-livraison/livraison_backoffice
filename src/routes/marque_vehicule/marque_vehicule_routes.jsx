
import { lazy } from "react";
import { Route } from "react-router-dom";
const Marque_list_page = lazy(() => import("../../pages/marque_vehicule/Marque_vehicule_list"));
export const marque_routes_items = {
    entreprise: {
        path: "marque_vehicule",
        name: "marque_vehicule",
        component: Marque_list_page
    },
} 
var marque_vehicule_routes = []
for (let key in marque_routes_items) {
    const route = marque_routes_items[key]
    marque_vehicule_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default marque_vehicule_routes