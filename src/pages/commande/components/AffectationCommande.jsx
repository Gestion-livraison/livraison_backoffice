import { Dialog } from "primereact/dialog"
import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { useIntl } from "react-intl"
import fetchApi from "../../../helpers/fetchApi"
import { setToastAction } from "../../../store/actions/appActions"

export default function AffectationCommande({
    employedatas,
    employeemodal,
    setEmployeemodal,
    onAffectationSuccess,
}) {
    const intl = useIntl()
    const dispatch = useDispatch()

    const [loading, setLoading] = useState(false)
    const [livreurs, setLivreurs] = useState([])
    const [livreur, setLivreur] = useState(null)
    const [error, setError] = useState(null)

    const fetchLivreurs = useCallback(async () => {
        try {
            setLoading(true)
            const res = await fetchApi(`/admin/employe/`)
            setLivreurs(
                res.result.data.map((st) => ({
                    name: `${st.NOM} ${st.PRENOM}`,
                    code: st.ID_EMPLOYE,
                }))
            )
        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchLivreurs()
    }, [fetchLivreurs])

    // Réinitialise la sélection à chaque ouverture du modal
    useEffect(() => {
        if (employeemodal) {
            setLivreur(null)
            setError(null)
        }
    }, [employeemodal])

    const handleSubmit = async () => {
        if (!livreur) {
            setError(intl.formatMessage({ id: "Le livreur est obligatoire" }))
            return
        }

        const payload = {
            ID_EMPLOYE: livreur,
            ID_COMMANDE: employedatas?.ID_COMMANDE,
        }
        console.log("envoyé au backend :", payload)

        try {
            setLoading(true)

            // ⚠️ Si votre fetchApi fait déjà JSON.stringify + Content-Type,
            // remplacez par : body: payload  (et supprimez headers)
            await fetchApi(`/admin/commande/affectation`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            dispatch(
                setToastAction({
                    severity: "success",
                    summary: intl.formatMessage({ id: "Affectation" }),
                    detail: intl.formatMessage({ id: "Commande affectée avec succès" }),
                    life: 3000,
                })
            )
            onAffectationSuccess?.()
            setEmployeemodal(false)
        } catch (err) {
            console.log(err)
            dispatch(
                setToastAction({
                    severity: "error",
                    summary: intl.formatMessage({ id: "Erreur" }),
                    detail: intl.formatMessage({ id: "Une erreur est survenue" }),
                    life: 3000,
                })
            )
        } finally {
            setLoading(false)
        }
    }

    const footer = (
        <div>
            <Button
                label={intl.formatMessage({ id: "Annuler" })}
                icon="pi pi-times"
                className="p-button-text"
                onClick={() => setEmployeemodal(false)}
                disabled={loading}
            />
            <Button
                label={intl.formatMessage({ id: "Affecter" })}
                icon="pi pi-check"
                onClick={handleSubmit}
                loading={loading}
            />
        </div>
    )

    return (
        <Dialog
            header={intl.formatMessage({ id: "Affectation de la commande" })}
            visible={employeemodal}
            onHide={() => setEmployeemodal(false)}
            footer={footer}
            style={{ width: "30vw" }}
            breakpoints={{ "960px": "75vw", "640px": "100vw" }}
        >
            <div className="p-fluid">
                <div className="p-field">
                    <label htmlFor="livreur">{intl.formatMessage({ id: "Livreur" })}</label>
                    <Dropdown
                        id="livreur"
                        value={livreur}
                        options={livreurs}
                        optionLabel="name"
                        optionValue="code"
                        filter
                        onChange={(e) => {
                            console.log("valeur sélectionnée :", e.value)
                            setLivreur(e.value)
                            setError(null)
                        }}
                        placeholder={intl.formatMessage({ id: "Sélectionner un livreur" })}
                        className={error ? "p-invalid" : ""}
                    />
                    {error && <small className="p-error">{error}</small>}
                </div>
            </div>
        </Dialog>
    )
}