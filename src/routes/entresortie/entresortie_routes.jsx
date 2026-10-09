
import { lazy } from "react";
import { Route } from "react-router-dom";
const Gestion_entreeSortie = lazy(() => import("../../pages/entresortie/Gestion_entreeSortie"));

export const Gestion_entreSortie_items = {
    entre: {
        path: "gestionenteresortie",
        name: "Gestion des entrées et sorties",
        component: Gestion_entreeSortie
    },
} 
var Gestion_entreSortie_routes = []
for (let key in Gestion_entreSortie_items) {
    const route = Gestion_entreSortie_items[key]
    Gestion_entreSortie_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default Gestion_entreSortie_routes