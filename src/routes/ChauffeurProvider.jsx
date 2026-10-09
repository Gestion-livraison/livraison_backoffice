import { Suspense } from "react"
import { Route, Routes } from "react-router-dom"
import SlimTopLoading from "../components/app/SlimTopLoading"
import NotFound from "../components/app/NotFound"
import chauffeurespace_routes from "./chauffeurespacepersonel/chauffespaceperson_routes"
import ChauffeurEspaceComponent from "../pages/espacepersonnel/ChauffeurEspaceComponent"

export default function ChauffeurProvider() {
   return (
      <Suspense fallback={<SlimTopLoading />}>
         <Routes>
            <Route path="/" element={<ChauffeurEspaceComponent />} />
            {chauffeurespace_routes}
            <Route Component={NotFound} path="*" />
         </Routes>
      </Suspense>
   )
}
