import { lazy } from "react";
import { Route } from "react-router-dom";
const Type_proprietaireMoral = lazy(() =>
  import("../../pages/type_proprietaireMoral/Type_proprietaireMoral")
);
export const type_proprietairemoral_routes_items = {
  typecourrier: {
    path: "typeproprietairemoral",
    name: "Type proprietaire moral",
    component: Type_proprietaireMoral,
  },
};
var type_propriretairemoral_routes = [];
for (let key in type_proprietairemoral_routes_items) {
  const route = type_proprietairemoral_routes_items[key];
  type_propriretairemoral_routes.push(
    <Route path={route.path} Component={route.component} key={route.path} />
  );
}
export default type_propriretairemoral_routes;
