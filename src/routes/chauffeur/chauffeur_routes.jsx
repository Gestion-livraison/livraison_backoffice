
import { lazy } from "react";
import { Route } from "react-router-dom";
const Chauffeur_list_page = lazy(() => import("../../pages/chauffeur/Chauffeur_list_page"));
const ChauffeurDetail = lazy(() => import("../../pages/chauffeur/components/ChauffeurDetail"));
export const chauffeur_routes_items = {
    chauffeur: {
        path: "chauffeur",
        name: "chauffeur",
        component: Chauffeur_list_page
    },
    detail: {
        path: "chauffeur/detail/:CHAUFFEUR_ID",
        name: "Chauffeur détail",
        component: ChauffeurDetail,
      },
} 
var chauffeur_routes = []
for (let key in chauffeur_routes_items) {
    const route = chauffeur_routes_items[key]
    chauffeur_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default chauffeur_routes