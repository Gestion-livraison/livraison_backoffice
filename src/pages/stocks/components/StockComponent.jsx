import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { InputText } from "primereact/inputtext"
import { InputNumber } from "primereact/inputnumber"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Panel } from "primereact/panel"
import { useIntl } from "react-intl"
import fetchApi from "../../../helpers/fetchApi"
import { setToastAction } from "../../../store/actions/appActions"

const COLOR = "#0b7580"

const formatMontant = (n) =>
   new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(Number(n) || 0)

export default function ProduitComponent({ visible, setVisible, fetchstock, datadone }) {
   const intl = useIntl()
   const dispatch = useDispatch()

   // Liste des produits disponibles
   const [produits, setProduits] = useState([])
   const [loading, setLoading] = useState(false)

   // Ligne en cours de saisie
   const [produitChoisi, setProduitChoisi] = useState(null)
   const [quantite, setQuantite] = useState(null)
   const [lineError, setLineError] = useState({ produit: "", quantite: "" })

   // Le panier : une ligne par produit
   const [panier, setPanier] = useState([])
   const [isSubmitting, setIsSubmitting] = useState(false)

   // ---- Calculs ----
   const prixUnitaire = produitChoisi?.prix ?? 0
   const totalLigneEnCours = prixUnitaire * (Number(quantite) || 0)
   const totalGeneral = useMemo(() => panier.reduce((somme, l) => somme + l.prixTotal, 0), [panier])
   const totalArticles = useMemo(() => panier.reduce((somme, l) => somme + l.quantite, 0), [panier])

   // ---- Chargement des produits ----
   const fetchProduits = useCallback(async () => {
      try {
         setLoading(true)
         const res = await fetchApi("/admin/produit/")
         setProduits(
            res.result.data.map((st) => ({
               name: st.DESCRIPTION,
               code: st.ID_PRODUITS,
               prix: Number(st.PRIX_UNITAIRE) || 0,
            })),
         )
      } catch (error) {
         console.log(error)
      } finally {
         setLoading(false)
      }
   }, [])

   useEffect(() => {
      fetchProduits()
   }, [fetchProduits])

   // ---- Mode modification : on remplit le panier avec la ligne existante ----
   useEffect(() => {
      if (datadone) {
         const prix = Number(datadone.produit?.PRIX_UNITAIRE ?? datadone.PRIX_UNITAIRE) || 0
         const qte = Number(datadone.QUANTITE) || 0
         setPanier([
            {
               code: datadone.produit?.ID_PRODUITS,
               name: datadone.produit?.DESCRIPTION,
               prix,
               quantite: qte,
               prixTotal: prix * qte,
            },
         ])
      } else {
         setPanier([])
      }
   }, [datadone])

   // ---- Actions du panier ----
   const resetLigne = () => {
      setProduitChoisi(null)
      setQuantite(null)
      setLineError({ produit: "", quantite: "" })
   }

   const ajouterAuPanier = () => {
      const errors = { produit: "", quantite: "" }
      if (!produitChoisi) errors.produit = "Champ obligatoire"
      if (!quantite || quantite <= 0) errors.quantite = "Saisissez une quantité supérieure à 0"
      setLineError(errors)
      if (errors.produit || errors.quantite) return

      setPanier((prev) => {
         const existe = prev.find((l) => l.code === produitChoisi.code)
         if (existe) {
            // Même produit : on cumule la quantité et on recalcule le total
            return prev.map((l) => {
               if (l.code !== produitChoisi.code) return l
               const nouvelleQte = l.quantite + quantite
               return { ...l, quantite: nouvelleQte, prixTotal: l.prix * nouvelleQte }
            })
         }
         return [
            ...prev,
            {
               code: produitChoisi.code,
               name: produitChoisi.name,
               prix: produitChoisi.prix,
               quantite,
               prixTotal: produitChoisi.prix * quantite,
            },
         ]
      })
      resetLigne()
   }

   const changerQuantite = (code, nouvelleQte) => {
      const qte = Math.max(1, Number(nouvelleQte) || 1)
      setPanier((prev) =>
         prev.map((l) => (l.code === code ? { ...l, quantite: qte, prixTotal: l.prix * qte } : l)),
      )
   }

   const retirerDuPanier = (code) => setPanier((prev) => prev.filter((l) => l.code !== code))

   const viderPanier = () => {
      setPanier([])
      resetLigne()
   }

   // ---- Envoi au backend ----
   const handleSubmit = async (e) => {
      e.preventDefault()

      if (panier.length === 0) {
         dispatch(
            setToastAction({
               severity: "warn",
               summary: "Panier vide",
               detail: "Ajoutez au moins un produit avant d'enregistrer",
               life: 3000,
            }),
         )
         return
      }

      try {
         setIsSubmitting(true)

         const payload = {
            PRIX_TOTALE: totalGeneral,
            PRODUITS: panier.map((l) => ({
               ID_PRODUIT: l.code,
               QUANTITE: l.quantite,
               PRIX_UNITAIRE: l.prix,
               PRIX_TOTALE: l.prixTotal,
            })),
         }

         const options = {
            body: JSON.stringify(payload),
            headers: { "Content-Type": "application/json" },
         }

         if (datadone) {
            await fetchApi(`/admin/stock/update/${datadone.ID_STOCK}`, { method: "PUT", ...options })
         } else {
            await fetchApi("/admin/stock/create", { method: "POST", ...options })
         }

         dispatch(
            setToastAction({
               severity: "success",
               summary: "Enregistrement reussi",
               detail: "Enregistrement faite avec success",
               life: 3000,
            }),
         )
         setPanier([])
         resetLigne()
         setVisible(false)
         fetchstock()
      } catch (error) {
         console.log(error)
         const isValidation = error.httpStatus == "UNPROCESSABLE_ENTITY"
         dispatch(
            setToastAction({
               severity: "error",
               summary: intl.formatMessage({
                  id: isValidation ? "toast.problemeValidationdata" : "toast.erreursyteme",
               }),
               detail: intl.formatMessage({
                  id: isValidation ? "toast.corrigerError" : "toast.erreursytemeRessayer",
               }),
               life: 3000,
            }),
         )
      } finally {
         setIsSubmitting(false)
      }
   }

   // ---- Rendu ----
   return (
      <Dialog
         header="Stock - Panier"
         position="top"
         visible={visible}
         style={{ width: "68vw" }}
         breakpoints={{ "960px": "92vw" }}
         onHide={() => {
            if (!visible) return
            setVisible(false)
            viderPanier()
         }}
         draggable={false}
         resizable={false}
         headerClassName="text-white"
         headerStyle={{ background: COLOR }}
         maximizable
      >
         <form className="form w-100 mt-4" onSubmit={handleSubmit}>
            {/* 1. Saisie d'une ligne */}
            <Panel header="Ajouter un produit">
               <div className="row align-items-start">
                  <div className="form-group col-md-4">
                     <label htmlFor="ID_PRODUIT" className="label mb-1">
                        Produit <span className="text-danger">*</span>
                     </label>
                     <Dropdown
                        id="ID_PRODUIT"
                        value={produitChoisi}
                        options={produits}
                        onChange={(e) => {
                           setProduitChoisi(e.value)
                           setLineError((p) => ({ ...p, produit: "" }))
                        }}
                        optionLabel="name"
                        filter
                        filterBy="name"
                        placeholder="Choisir un produit"
                        emptyFilterMessage="aucun element"
                        emptyMessage="aucun element"
                        loading={loading}
                        showClear
                        className={`w-100 ${lineError.produit ? "p-invalid" : ""}`}
                     />
                     <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {lineError.produit}
                     </div>
                  </div>

                  <div className="form-group col-md-2">
                     <label className="label mb-1">Prix unitaire</label>
                     <InputText className="w-100" value={formatMontant(prixUnitaire)} disabled />
                  </div>

                  <div className="form-group col-md-2">
                     <label htmlFor="QUANTITE" className="label mb-1">
                        Quantité <span className="text-danger">*</span>
                     </label>
                     <InputNumber
                        inputId="QUANTITE"
                        value={quantite}
                        onValueChange={(e) => {
                           setQuantite(e.value)
                           setLineError((p) => ({ ...p, quantite: "" }))
                        }}
                        min={1}
                        useGrouping={false}
                        className="w-100"
                        inputClassName={`w-100 ${lineError.quantite ? "p-invalid" : ""}`}
                     />
                     <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {lineError.quantite}
                     </div>
                  </div>

                  <div className="form-group col-md-2">
                     <label className="label mb-1">Total</label>
                     <InputText className="w-100 fw-bold" value={formatMontant(totalLigneEnCours)} disabled />
                  </div>

                  <div className="col-md-2 d-flex align-items-end" style={{ paddingBottom: 21 }}>
                     <Button
                        type="button"
                        label="Ajouter"
                        icon="pi pi-plus"
                        size="small"
                        className="w-100"
                        onClick={ajouterAuPanier}
                        style={{ background: COLOR, borderColor: COLOR }}
                     />
                  </div>
               </div>
            </Panel>

            {/* 2. Le panier */}
            <Panel
               className="mt-3"
               header={`Panier (${panier.length} produit${panier.length > 1 ? "s" : ""}, ${totalArticles} article${totalArticles > 1 ? "s" : ""})`}
            >
               <DataTable
                  value={panier}
                  dataKey="code"
                  emptyMessage="Le panier est vide. Choisissez un produit et une quantité, puis cliquez sur Ajouter."
                  size="small"
                  stripedRows
               >
                  <Column field="name" header="Produit" />
                  <Column
                     field="prix"
                     header="Prix unitaire"
                     body={(l) => formatMontant(l.prix)}
                     style={{ width: "15%" }}
                  />
                  <Column
                     header="Quantité"
                     style={{ width: "18%" }}
                     body={(l) => (
                        <InputNumber
                           value={l.quantite}
                           onValueChange={(e) => changerQuantite(l.code, e.value)}
                           min={1}
                           showButtons
                           buttonLayout="horizontal"
                           useGrouping={false}
                           inputStyle={{ width: "3.5rem", textAlign: "center" }}
                        />
                     )}
                  />
                  <Column
                     header="Total"
                     style={{ width: "15%" }}
                     body={(l) => <strong>{formatMontant(l.prixTotal)}</strong>}
                  />
                  <Column
                     style={{ width: "6%" }}
                     body={(l) => (
                        <Button
                           type="button"
                           icon="pi pi-trash"
                           severity="danger"
                           text
                           rounded
                           aria-label="Retirer du panier"
                           onClick={() => retirerDuPanier(l.code)}
                        />
                     )}
                  />
               </DataTable>

               <div className="d-flex justify-content-end align-items-baseline mt-3 pt-3 border-top">
                  <span className="me-3">Total général</span>
                  <span style={{ fontSize: "1.5rem", fontWeight: 700, color: COLOR }}>
                     {formatMontant(totalGeneral)}
                  </span>
               </div>
            </Panel>

            {/* 3. Actions */}
            <div className="w-100 d-flex justify-content-end pb-3" style={{ marginTop: 30 }}>
               <Button
                  type="button"
                  label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                  outlined
                  className="mt-3"
                  size="small"
                  onClick={viderPanier}
               />
               <Button
                  type="submit"
                  label={datadone ? "Modifier" : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                  className="mt-3 ml-3"
                  size="small"
                  loading={isSubmitting}
                  disabled={isSubmitting || panier.length === 0}
                  style={{ background: COLOR, borderColor: COLOR }}
               />
            </div>
         </form>
      </Dialog>
   )
}