import React from "react"
import { Route } from "react-router-dom"
import ListProfilPage from "../../pages/profil/ListProfilPage"
import NewProfilPage from "../../pages/profil/NewProfilPage"
import EditProfilPage from "../../pages/profil/EditProfilPage"

export const profil_routes_items = {
   profil: {
      path: "profil",
      name: "profil",
      component: ListProfilPage,
   },
   new_profil: {
      path: "profil/add",
      name: "Nouveau profil",
      component: NewProfilPage,
   },
   edit_profil: {
      path: "profil/edit/:ID_PROFIL",
      name: "Modifier le profil",
      component: EditProfilPage,
   },
}

const profil_routes = []

for (let key in profil_routes_items) {
   const route = profil_routes_items[key]
   profil_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}

console.log(typeof profil_routes)
export default profil_routes
