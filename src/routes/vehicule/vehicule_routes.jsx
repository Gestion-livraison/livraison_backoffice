import { lazy } from "react";
import { Route } from "react-router-dom";
import Affectation_chauffeur_list_page from "../../pages/vehicule/Affectation_chauffeur_list_page";

const Vehicule_list_page = lazy(() =>
  import("../../pages/vehicule/Vehicule_list_page")
);
const Detail_voiture = lazy(() =>
  import("../../pages/vehicule/Detail_voiture")
);
export const vehicule_routes_items = {
  vehicule: {
    path: "vehicule",
    name: "vehicules",
    component: Vehicule_list_page,
  },
  detail: {
    path: "verifications/detail/:VEHICULE_ID",
    name: "vehicule detail",
    component: Detail_voiture,
  },
  vehicule_affectation: {
    path: "vehicule_affectations",
    name: "Affectation vehicule au chauffeur",
    component: Affectation_chauffeur_list_page,
  },
};
var vehicules_routes = [];
for (let key in vehicule_routes_items) {
  const route = vehicule_routes_items[key];
  vehicules_routes.push(
    <Route path={route.path} Component={route.component} key={route.path} />
  );
}
export default vehicules_routes;
