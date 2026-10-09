import React, { useState } from "react"
import { Dialog } from "primereact/dialog"
import { Button } from "primereact/button"
import { InputTextarea } from "primereact/inputtextarea"
import fetchApi from "../../helpers/fetchApi.js"
import { useDispatch } from "react-redux"
import { setToastAction } from "../../store/actions/appActions"
import Loading from "../../components/app/Loading"

const TraiterIncidentDialog = ({ visible, setVisible, incident, fetchIncidents, lazyState }) => {
   const [commentaire, setCommentaire] = useState("")
   const [loading, setLoading] = useState(false)
   const dispatch = useDispatch()

   const handleSubmit = async (e) => {
      e.preventDefault()

      if (!commentaire.trim()) {
         dispatch(
            setToastAction({
               severity: "warn",
               summary: "Attention",
               detail: "Veuillez saisir un commentaire de traitement",
               life: 3000,
            }),
         )
         return
      }

      try {
         setLoading(true)
         const form = new FormData()
         form.append("commentaire", commentaire)

         await fetchApi(`/incident/traiter/${incident.INCIDENT_ID}`, {
            method: "PUT",
            body: form,
         })

         dispatch(
            setToastAction({
               severity: "success",
               summary: "Succès",
               detail: "Incident traité avec succès",
               life: 3000,
            }),
         )

         setCommentaire("")
         setVisible(false)
         fetchIncidents(lazyState)
      } catch (error) {
         console.error("Erreur lors du traitement:", error)
         dispatch(
            setToastAction({
               severity: "error",
               summary: "Erreur",
               detail: error.message || "Erreur lors du traitement de l'incident",
               life: 3000,
            }),
         )
      } finally {
         setLoading(false)
      }
   }

   const handleClose = () => {
      setCommentaire("")
      setVisible(false)
   }

   const dialogFooter = (
      <div>
         <Button label="Annuler" icon="pi pi-times" onClick={handleClose} className="p-button-text" />
         <Button
            label="Traiter"
            icon="pi pi-check"
            onClick={handleSubmit}
            autoFocus
            disabled={!commentaire.trim()}
         />
      </div>
   )

   return (
      <>
         {loading && <Loading />}
         <Dialog
            header="Traiter l'incident"
            visible={visible}
            style={{ width: "50vw" }}
            onHide={handleClose}
            footer={dialogFooter}
            modal
            dismissableMask
         >
            <div className="p-fluid">
               <div className="mb-3">
                  <h6 className="mb-2">Informations de l'incident</h6>
                  <div className="text-muted">
                     <p>
                        <strong>ID:</strong> {incident?.INCIDENT_ID}
                     </p>
                     <p>
                        <strong>Description:</strong> {incident?.DESCRIPTION}
                     </p>
                     <p>
                        <strong>Déclarant:</strong> {incident?.declarant?.NOM_DECLARANT}{" "}
                        {incident?.declarant?.PRENOM_DECLARANT}
                     </p>
                  </div>
               </div>

               <div className="field">
                  <label htmlFor="commentaire" className="font-bold">
                     Commentaire de traitement *
                  </label>
                  <InputTextarea
                     id="commentaire"
                     value={commentaire}
                     onChange={(e) => setCommentaire(e.target.value)}
                     rows={5}
                     placeholder="Saisissez le commentaire de traitement..."
                     autoResize
                     className="w-100"
                  />
               </div>
            </div>
         </Dialog>
      </>
   )
}

export default TraiterIncidentDialog