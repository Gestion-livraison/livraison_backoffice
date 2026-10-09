import React, { useState, useEffect } from "react"
import { Dialog } from "primereact/dialog"
import { Button } from "primereact/button"
import fetchApi from "../../helpers/fetchApi.js"
import { useDispatch } from "react-redux"
import { setToastAction } from "../../store/actions/appActions"
import Loading from "../../components/app/Loading"
import { Chip } from "primereact/chip"
import { Divider } from "primereact/divider"

const DetailsIncidentDialog = ({ visible, setVisible, incident }) => {
   const [details, setDetails] = useState(null)
   const [loading, setLoading] = useState(false)
   const dispatch = useDispatch()

   useEffect(() => {
      if (visible && incident) {
         fetchDetails()
      }
   }, [visible, incident])

   const fetchDetails = async () => {
      try {
         setLoading(true)
         const response = await fetchApi(`/incident/incidents/${incident.INCIDENT_ID}`)
         setDetails(response.result)
      } catch (error) {
         console.error("Erreur lors du chargement des détails:", error)
         dispatch(
            setToastAction({
               severity: "error",
               summary: "Erreur",
               detail: "Erreur lors du chargement des détails",
               life: 3000,
            }),
         )
      } finally {
         setLoading(false)
      }
   }

   const handleClose = () => {
      setDetails(null)
      setVisible(false)
   }

   const getStatusConfig = (statut) => {
      switch (statut) {
         case 1:
            return { label: "Non traité", color: "#E9967A", icon: "pi pi-clock" }
         case 2:
            return { label: "Traité", color: "#ff6500", icon: "pi pi-check" }
         case 3:
            return { label: "Fermé", color: "#4CAF50", icon: "pi pi-lock" }
         default:
            return { label: "Inconnu", color: "#999", icon: "pi pi-question" }
      }
   }

   const getTypeLabel = (type) => {
      const types = {
         1: "Incendie",
         2: "Maladie",
         3: "Ravageur",
         4: "Autre",
      }
      return types[type] || `Type ${type}`
   }

   const formatDate = (date) => {
      if (!date) return "-"
      return new Date(date).toLocaleDateString("fr-FR", {
         year: "numeric",
         month: "long",
         day: "numeric",
         hour: "2-digit",
         minute: "2-digit",
      })
   }

   const dialogFooter = (
      <div className="d-flex justify-content-end">
         <Button label="Fermer" icon="pi pi-times" onClick={handleClose} className="p-button-secondary" />
      </div>
   )

   const statusConfig = details ? getStatusConfig(details.STATUT_TRAITEMENT) : null

   return (
   <>
      {loading && <Loading />}
      <Dialog
         header={
            <div className="d-flex align-items-center">
               <i className="pi pi-info-circle mr-2" style={{ fontSize: "1.5rem", color: "#0c2448" }}></i>
               <span>Détails de l'incident</span>
            </div>
         }
         visible={visible}
         style={{ width: "70vw", maxWidth: "900px" }}
         onHide={handleClose}
         footer={dialogFooter}
         modal
         dismissableMask
         breakpoints={{ "960px": "90vw", "640px": "95vw" }}
      >
         {details ? (
            <div className="p-3">
               {/* ... tout ton contenu déjà bien structuré ... */}

               {/* Section: Traitement (si l'incident est traité) */}
               {details.STATUT_TRAITEMENT >= 2 && (
                  <>
                     <Divider />
                     <div className="mb-4">
                        <h5
                           className="mb-3"
                           style={{ color: "#0c2448", borderBottom: "2px solid #ff6500", paddingBottom: "8px" }}
                        >
                           <i className="pi pi-check-circle mr-2"></i>
                           Informations de traitement
                        </h5>
                        <div className="mb-3">
                           <label className="font-bold text-muted d-block mb-1" style={{ fontSize: "0.9rem" }}>
                              Date de traitement
                           </label>
                           <div className="p-2 rounded" style={{ backgroundColor: "#f8f9fa" }}>
                              <i className="pi pi-calendar mr-2" style={{ color: "#ff6500" }}></i>
                              {formatDate(details.DATE_TRAITEMENT)}
                           </div>
                        </div>
                        <div className="mb-3">
                           <label className="font-bold text-muted d-block mb-1" style={{ fontSize: "0.9rem" }}>
                              Commentaire de traitement
                           </label>
                           <div
                              className="p-3 rounded"
                              style={{
                                 backgroundColor: "#fff3e0",
                                 border: "1px solid #ff6500",
                                 borderLeft: "4px solid #ff6500",
                              }}
                           >
                              {details.COMMENTAIRE_TRAITEMENT || "-"}
                           </div>
                        </div>
                     </div>
                  </>
               )}
            </div>
         ) : null}
      </Dialog>
   </>
)
}
export default DetailsIncidentDialog