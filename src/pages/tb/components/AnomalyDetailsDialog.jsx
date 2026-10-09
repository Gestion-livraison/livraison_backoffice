import { useState } from "react"
import AnomalieVehicule from "../../anomalie/components/AnomalieVehicule"
import { Dialog } from "primereact/dialog"

export default function AnomalyDetailsDialog({ visible, setVisible, anomalies, fetchAnomalies }) {
   const [loading, setLoading] = useState(true)

   return (
      <>
         <Dialog
            header="Detail anomalie"
            visible={visible}
            onHide={() => {
               setVisible(false)
            }}
            style={{ width: "70vw" }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
         >
            <div className="mt-5">
               <AnomalieVehicule
                  loading={loading}
                  setLoading={setLoading}
                  setVisible={setVisible}
                  datavehicule={anomalies}
                  fetchanomalie={fetchAnomalies}
               />
            </div>
         </Dialog>
      </>
   )
}
