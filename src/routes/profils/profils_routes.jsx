
import { lazy } from "react";
import { Route } from "react-router-dom";
const ProfilListpage = lazy(() => import("../../pages/profils/ProfilListpage"));
export const profil_routes_items = {
    entreprise: {
        path: "profil",
        name: "Profil",
        component: ProfilListpage
    },
} 
var profil_routes = []
for (let key in profil_routes_items) {
    const route = profil_routes_items[key]
    profil_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default profil_routes