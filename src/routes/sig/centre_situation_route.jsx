
import { Route } from "react-router-dom"
import Centre_situation from "../../pages/sig/centresituation/Centre_situation"
export const centre_situation_routes_items = {
    trajets: {
        path: "centre_situation",
        name: "Centre de situation ",
        component: Centre_situation,
    },
};
const centre_situation_routes = [];
for (let key in centre_situation_routes_items) {
    const route = centre_situation_routes_items[key];
    centre_situation_routes.push(
        <Route path={route.path} Component={route.component} key={route.path} />
    );
}
export default centre_situation_routes;
