
import { lazy } from "react";
import { Route } from "react-router-dom";
const Shift_vehicule_list = lazy(() => import("../../pages/shift_vehicule/Shift_vehicule_list"));
export const shift_vehicule_routes_items = {
    entreprise: {
        path: "shift_vehicule",
        name: "shift_vehicule",
        component: Shift_vehicule_list
    },
} 
var shift_vehicule_routes = []
for (let key in shift_vehicule_routes_items) {
    const route = shift_vehicule_routes_items[key]
    shift_vehicule_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default shift_vehicule_routes