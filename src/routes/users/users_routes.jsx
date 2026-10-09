
import { lazy } from "react";
import { Route } from "react-router-dom";
const UtilisateursListpage = lazy(() => import("../../pages/users/UtilisateursListpage"));
export const utilisateur_routes_items = {
    utilisateurs: {
        path: "utilisateur",
        name: "utilisateur",
        component: UtilisateursListpage
    },
} 
var utilisateur_routes = []
for (let key in utilisateur_routes_items) {
    const route = utilisateur_routes_items[key]
    utilisateur_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default utilisateur_routes