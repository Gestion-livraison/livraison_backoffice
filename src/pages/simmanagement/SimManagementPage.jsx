import { TabView, TabPanel } from "primereact/tabview"
import { useEffect } from "react"
import { useDispatch } from "react-redux"
import { setBreadCrumbItemsAction } from "../../store/actions/appActions"
import Alldevice from "./components/Alldevice"
import Alldeviceprocheexperir from "./components/Alldeviceprocheexperir"
import Alldeviceexpir from "./components/Alldeviceexpir"
import Alldevicevalide from "./components/Alldevicevalide"
import DeviceDashboard from "./components/Devicedashbord"

export default function SimManagementPage() {
   const dispacth = useDispatch()
   useEffect(() => {
      dispacth(
         setBreadCrumbItemsAction([
            {
               path: "management",
               name: "Sim management",
            },
         ]),
      )
      return () => {
         dispacth(setBreadCrumbItemsAction([]))
      }
   }, [dispacth])
   useEffect(() => {
      document.title = `management`
   }, [])
   return (
      <TabView className="container mt-3">
         <TabPanel header="Total appareils">
            <Alldevice />
         </TabPanel>
         <TabPanel header="Forfaits validés">
            <Alldevicevalide />
         </TabPanel>
         <TabPanel header="Proche de l'expiriration">
            <Alldeviceprocheexperir />
         </TabPanel>
         <TabPanel header="Forfaits expiré">
            <Alldeviceexpir />
         </TabPanel>
         {/* <TabPanel header="Dashbord">
            <DeviceDashboard/>
         </TabPanel> */}
      </TabView>
   )
}
