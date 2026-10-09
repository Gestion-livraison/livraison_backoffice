
import { lazy } from "react";
import { Route } from "react-router-dom";
const tableauBordGeneral = lazy(() => import("../../pages/tb/Tableau_General"));
export const tableauBordGeneral_routes_items = {
    entreprise: {
        path: "tableau_de_bord",
        name: "Dashbord General",
        component: tableauBordGeneral
    },
} 
var tableauBordGeneral_routes = []
for (let key in tableauBordGeneral_routes_items) {
    const route = tableauBordGeneral_routes_items[key]
    tableauBordGeneral_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default tableauBordGeneral_routes