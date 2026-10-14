import { Dialog } from "primereact/dialog";
import { useCallback, useEffect,useState } from "react";
import { useDispatch,} from "react-redux";
import { Button } from "primereact/button";
import { useForm } from "../../../hooks/useForm";
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle";
import fetchApi from "../../../helpers/fetchApi";
import { InputText } from "primereact/inputtext";
import wait from "../../../helpers/wait";
import { useIntl } from "react-intl";
import {
    setToastAction,
} from "../../../store/actions/appActions";
import { Dropdown } from "primereact/dropdown";
const initialForm = {
    DESCRIPTION: "",
};
export default function Model_vehiculeComponent({ visible, setVisible, fetchmodele, datadone }) {
    const intl = useIntl();
    const dispacth = useDispatch();
    const [data, handleChange, setData, setValue] = useForm(initialForm);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [marque, setMarque] = useState([]);
    const {
        hasError,
        getError,
        setErrors,
        getErrors,
        checkFieldData,
        isValidate,
        setError,
    } = useFormErrorsHandle(
        data,
        {
            DESCRIPTION: {
                required: true,
            },
        },
        {
            DESCRIPTION: {
                required: "Champ obligatoire",
            },
        }
    );
    useEffect(() => {
        if (datadone) {
            setData({
                ...data,
                DESCRIPTION: datadone.DESC_MODELE,
                ID_MARQUE: {
                    name: datadone?.marque_vehicule?.DESC_MARQUE,
                    code: datadone?.marque_vehicule?.ID_MARQUE,
                },
            });
        } else {
            setData(initialForm);
        }
    }, [datadone]);
    const handleSubmit = async (e) => {
        try {
            e.preventDefault();
            if (isValidate()) {
                setIsSubmitting(true);
                const form = new FormData();
                form.append("DESC_MODELE", data.DESCRIPTION);
                form.append("ID_MARQUE", data.ID_MARQUE.code);
                if (datadone) {

                     await fetchApi(`/admin/model/update/${datadone?.ID_MODELE}`, {
                        method: "PUT",
                        body: form,
                    });
                } else {
                    await fetchApi("/admin/model/create", {
                        method: "POST",
                        body: form,
                    });
                }
                dispacth(
                    setToastAction({
                        severity: "success",
                        summary: "Enregistrement réussi",
                        detail: "Modèle véhicule enregistré avec succès",
                        life: 3000,
                    })
                );
                setVisible(false)
                fetchmodele()
            } else {
                setErrors(getErrors());
                console.log(getErrors());
                await wait(500);
                const header = document.querySelector("header");
                const nav = document.querySelector("nav");
                const firstErrorElement = document.querySelector(".p-invalid");
                if (firstErrorElement) {
                    let headerHeight = 0;
                    if (header) headerHeight += header.offsetHeight;
                    if (nav) headerHeight += nav.offsetHeight;
                    const scrollPosition =
                        firstErrorElement.getBoundingClientRect().top +
                        window.scrollY -
                        headerHeight;
                    window.scrollTo({
                        top: scrollPosition,
                        behavior: "smooth",
                    });
                }
                dispacth(
                    setToastAction({
                        severity: "error",
                        summary: `${intl.formatMessage({ id: "toast.validationError" })}`,
                        detail: `${intl.formatMessage({
                            id: "toast.DetailvalidationError",
                        })}`,
                        life: 3000,
                    })
                );
            }
        } catch (error) {
            console.log(error);
            if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
                setErrors(error.result);

                dispacth(
                    setToastAction({
                        severity: "error",
                        summary: `${intl.formatMessage({
                            id: "toast.problemeValidationdata",
                        })}`,
                        detail: `${intl.formatMessage({ id: "toast.corrigerError" })}`,
                        life: 3000,
                    })
                );
                await wait(500);
                const header = document.querySelector("header");
                const nav = document.querySelector("nav");
                const firstErrorElement = document.querySelector(".p-invalid");
                if (firstErrorElement) {
                    let headerHeight = 0;
                    if (header) headerHeight += header.offsetHeight;
                    if (nav) headerHeight += nav.offsetHeight;
                    const scrollPosition =
                        firstErrorElement.getBoundingClientRect().top +
                        window.scrollY -
                        headerHeight;
                    window.scrollTo({
                        top: scrollPosition,
                        behavior: "smooth",
                    });
                }
            } else {
                dispacth(
                    setToastAction({
                        severity: "error",
                        summary: `${intl.formatMessage({ id: "toast.erreursyteme" })}`,
                        detail: `${intl.formatMessage({
                            id: "toast.erreursytemeRessayer",
                        })}`,
                        life: 3000,
                    })
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const fecthmarque = useCallback(async () => {
        try {
            setLoading(true);
            const baseurl = `/admin/marque/?`;
            let url = baseurl;
            const res = await fetchApi(url);
            setMarque(res.result.data.map((st) => {
                return {
                    name: st?.DESC_MARQUE,
                    code: st.ID_MARQUE,
                };
            }))
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fecthmarque();
    }, []);


    return (
        
            <Dialog
                header="Modèle véhicule"
                position="top"
                visible={visible}
                style={{ width: "50vw" }}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    setData(initialForm);

                }}
                draggable={false}
                resizable={false}
                headerClassName="text-white"
                headerStyle={{
                    background:"#0b7580"
                }}
            >
                {loading?<div>
                    chargement.......
                </div>:<form className="form w-100 mt-5" onSubmit={handleSubmit}>
                    <div className="row">
                        <div className="form-group col-md-6">
                            <div className="row">
                                <div className="col-md-4 mb-2">
                                    <label htmlFor="profile" className="label mb-1">
                                        Description <span className="text-danger">*</span>
                                    </label>
                                </div>
                                <div className="col-sm col-md-12">
                                    <InputText
                                        autoFocus
                                        type="text"
                                        placeholder="description.."
                                        id="DESCRIPTION"
                                        name="DESCRIPTION"
                                        value={data.DESCRIPTION}
                                        onChange={handleChange}
                                        onBlur={checkFieldData}
                                        className={`w-100 is-invalid ${hasError("DESCRIPTION") ? "p-invalid" : ""
                                            }`}
                                    />
                                    <div
                                        className="invalid-feedback"
                                        style={{ minHeight: 21, display: "block" }}
                                    >
                                        {hasError("DESCRIPTION") ? getError("DESCRIPTION") : ""}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="form-group col-md-6">
                            <div className="row">
                                <div className="mb-2">
                                    <label htmlFor="profile" className="label mb-1">
                                        Marque du vehicule <span className="text-danger">*</span>
                                    </label>
                                </div>
                                <div className="col-sm col-md-12">
                                    <Dropdown
                                        value={data.ID_MARQUE}
                                        options={marque}
                                        onChange={(e) => setValue("ID_MARQUE", e.value)}
                                        optionLabel="name"
                                        id="ID_MARQUE"
                                        filter
                                        filterBy="name"
                                        placeholder="type de trajet.."
                                        emptyFilterMessage="aucun element"
                                        emptyMessage="aucun element"
                                        name="ID_MARQUE"
                                        // onHide={() => {
                                        //   checkFieldData({ target: { name: "ID_TARGET_TYPE" } });
                                        // }}
                                        className={`w-100 ${hasError("ID_MARQUE") ? "p-invalid" : ""
                                            }`}
                                        showClear
                                    />
                                    <div
                                        className="invalid-feedback"
                                        style={{ minHeight: 21, display: "block" }}
                                    >
                                        {hasError("ID_MARQUE") ? getError("ID_MARQUE") : ""}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        style={{ marginTop: 30, right: 0 }}
                        className="w-100 d-flex justify-content-end  pb-3  "
                    >
                        <Button
                            label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                            type="reset"
                            outlined
                            className="mt-3"
                            size="small"
                            onClick={(e) => {
                                e.preventDefault();
                                setData(initialForm);
                                setErrors({});
                            }}
                        />
                        <Button
                            label={datadone ? 'Modiier' : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                            type="submit"
                            className="mt-3 ml-3"
                            size="small"
                            disabled={isSubmitting}
                            style={{
                        background:"#0b7580"
                     }}
                        />
                    </div>
                </form>}
                
            </Dialog>
       
    );
}
