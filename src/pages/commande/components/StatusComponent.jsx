import { Dialog } from "primereact/dialog"
import { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { Button } from "primereact/button"
import { Dropdown } from "primereact/dropdown"
import { useIntl } from "react-intl"
import fetchApi from "../../../helpers/fetchApi"
import { setToastAction } from "../../../store/actions/appActions"

const statusOptions = [
    { label: "En attente", value: "1" },
    { label: "Confirmée", value: "2" },
    { label: "En préparation", value: "3" },
    { label: "En livraison", value: "4" },
    { label: "Livrée", value: "5" },
]

export default function StatusComponent({
    statusdatas,
    statusmodal,
    setStatusModal,
    onAffectationSuccess,
}) {
    const intl = useIntl()
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState(null)
    const [error, setError] = useState(null)

    // Préselectionne le statut actuel de la commande à l'ouverture du modal
    useEffect(() => {
        if (statusmodal) {
            const current = statusdatas?.ID_STATUT ?? statusdatas?.STATUT ?? null
            setStatus(current !== null ? String(current) : null)
            setError(null)
        }
    }, [statusmodal, statusdatas])

    const handleSubmit = async () => {
        if (!status) {
            setError(intl.formatMessage({ id: "Le statut est obligatoire" }))
            return
        }

        const payload = {
    
            ID_STATUT: status,
        }
        console.log("envoyé au backend :", payload)

        try {
            setLoading(true)

            // ⚠️ Si votre fetchApi fait déjà JSON.stringify + Content-Type,
            // remplacez par : body: payload  (et supprimez headers)
            await fetchApi(`/admin/commande/status/${statusdatas?.ID_COMMANDE}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            dispatch(
                setToastAction({
                    severity: "success",
                    summary: intl.formatMessage({ id: "Statut" }),
                    detail: intl.formatMessage({ id: "Statut modifié avec succès" }),
                    life: 3000,
                })
            )
            onAffectationSuccess?.()
            setStatusModal(false)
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
                onClick={() => setStatusModal(false)}
                disabled={loading}
            />
            <Button
                label={intl.formatMessage({ id: "Enregistrer" })}
                icon="pi pi-check"
                onClick={handleSubmit}
                loading={loading}
            />
        </div>
    )

    return (
        <Dialog
            header="Statut de la commande"
            visible={statusmodal}
            onHide={() => setStatusModal(false)}
            footer={footer}
            style={{ width: "30vw" }}
            breakpoints={{ "960px": "75vw", "640px": "100vw" }}
        >
            <div className="p-fluid">
                <div className="p-field">
                    <label htmlFor="status">Statut</label>
                    <Dropdown
                        id="status"
                        value={status}
                        options={statusOptions}
                        optionLabel="label"
                        optionValue="value"
                        onChange={(e) => {
                            setStatus(e.value)
                            setError(null)
                        }}
                        placeholder="Sélectionner un statut"
                        className={error ? "p-invalid" : ""}
                    />
                    {error && <small className="p-error">{error}</small>}
                </div>
            </div>
        </Dialog>
    )
}