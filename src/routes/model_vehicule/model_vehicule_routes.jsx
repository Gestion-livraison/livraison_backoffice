
import { lazy } from "react";
import { Route } from "react-router-dom";
const Model_list_page = lazy(() => import("../../pages/model_vehicule/Model_vehicule_list"));
export const model_vehicule_routes_items = {
    entreprise: {
        path: "modele_vehicule",
        name: "modele_vehicule",
        component: Model_list_page
    },
} 
var model_vehicule_routes = []
for (let key in model_vehicule_routes_items) {
    const route = model_vehicule_routes_items[key]
    model_vehicule_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default model_vehicule_routes