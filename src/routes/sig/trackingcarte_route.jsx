
import { Route } from "react-router-dom"
import TrackingCourse from "../../pages/sig/TrackingCourse"
export const tracking_routes_items = {
    trajets: {
        path: "trackingmap",
        name: "Carte de tracking",
        component: TrackingCourse,
    },
};
const tracking_routes = [];
for (let key in tracking_routes_items) {
    const route = tracking_routes_items[key];
    tracking_routes.push(
        <Route path={route.path} Component={route.component} key={route.path} />
    );
}
export default tracking_routes;
