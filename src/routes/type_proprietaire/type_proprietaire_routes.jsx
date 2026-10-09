import { lazy } from "react";
import { Route } from "react-router-dom";
const Type_proprietaire = lazy(() =>
  import("../../pages/type_proprietaire/Type_proprietaire")
);
export const type_propriretaire_routes_items = {
  typecourrier: {
    path: "typeproprietaire",
    name: "Type proprietaire",
    component: Type_proprietaire,
  },
};
var type_propriretaire_routes = [];
for (let key in type_propriretaire_routes_items) {
  const route = type_propriretaire_routes_items[key];
  type_propriretaire_routes.push(
    <Route path={route.path} Component={route.component} key={route.path} />
  );
}
export default type_propriretaire_routes;
