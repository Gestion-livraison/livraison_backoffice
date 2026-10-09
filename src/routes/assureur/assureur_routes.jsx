
import { lazy } from "react";
import { Route } from "react-router-dom";
const Assureur_list_page = lazy(() => import("../../pages/assureur/Assureur_list_page"));
const AssureurDetail = lazy(() => import("../../pages/assureur/components/AssureurDetail"));
export const assureur_routes_items = {
    entreprise: {
        path: "assureur",
        name: "Assureur",
        component: Assureur_list_page
    },
    detailAssureur:{
        path: "assureur/detail/:ID_ASSUREUR",
        name: "Assureur",
        component: AssureurDetail
    }
} 
var assureur_routes = []
for (let key in assureur_routes_items) {
    const route = assureur_routes_items[key]
    assureur_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default assureur_routes