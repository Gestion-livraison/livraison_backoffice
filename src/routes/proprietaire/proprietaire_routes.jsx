
import { lazy } from "react";
import { Route } from "react-router-dom";
const Proprietaire_list = lazy(() => import("../../pages/proprietaire/Proprietaire_list"));
const ProprietaireDetail = lazy(() => import("../../pages/proprietaire/components/ProprietaireDetail"));
export const proprietaire_routes_items = {
    entreprise: {
        path: "proprietaire",
        name: "Propriétaire",
        component: Proprietaire_list
    },
     detail: {
        path: "proprietaire/detail/:PROPRIETAIRE_ID",
        name: "Propriétaire detail",
        component: ProprietaireDetail
    },
} 
var proprietaire_routes = []
for (let key in proprietaire_routes_items) {
    const route = proprietaire_routes_items[key]
    proprietaire_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default proprietaire_routes