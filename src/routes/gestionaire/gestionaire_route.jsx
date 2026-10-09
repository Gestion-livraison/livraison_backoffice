
import { lazy } from "react";
import { Route } from "react-router-dom";
const Gestionaire_list_page = lazy(() => import("../../pages/gestionaires/Gestionaire_list_page"));
// const ChauffeurDetail = lazy(() => import("../../pages/chauffeur/components/ChauffeurDetail"));
export const gestionaire_routes_items = {
    chauffeur: {
        path: "gestionaire",
        name: "Gestionaire",
        component: Gestionaire_list_page
    },
    // detail: {
    //     path: "chauffeur/detail/:CHAUFFEUR_ID",
    //     name: "Chauffeur détail",
    //     component: ChauffeurDetail,
    //   },
} 
var gestionaire_routes = []
for (let key in gestionaire_routes_items) {
    const route = gestionaire_routes_items[key]
    gestionaire_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default gestionaire_routes