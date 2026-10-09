
import { lazy } from "react";
import { Route } from "react-router-dom";
const SimManagementPage = lazy(() => import("../../pages/simmanagement/SimManagementPage"));
export const sim_management_routes_items = {
    entreprise: {
        path: "managenent",
        name: "Sim management",
        component: SimManagementPage
    },
} 
var sim_management_routes = []
for (let key in sim_management_routes_items) {
    const route = sim_management_routes_items[key]
    sim_management_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}
export default sim_management_routes