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
export default function ProfilModal({ visible, setVisible, fetchmodele, datadone }) {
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
                DESCRIPTION: datadone.DESCRIPTION_PROFIL,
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
                form.append("DESCRIPTION_PROFIL", data.DESCRIPTION);
                if (datadone) {

                     await fetchApi(`/admin/profil/update/${datadone?.PROFIL_ID}`, {
                        method: "PUT",
                        body: form,
                    });
                } else {
                    await fetchApi("/admin/profil/create", {
                        method: "POST",
                        body: form,
                    });
                }
                dispacth(
                    setToastAction({
                        severity: "success",
                        summary: `${intl.formatMessage({ id: "profil.profilEnregistre" })}`,
                        detail: `${intl.formatMessage({
                            id: "profil.profilEnregistreDetail",
                        })}`,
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

    return (
        
            <Dialog
                header="Profil"
                position="top"
                visible={visible}
                style={{ width: "30vw" }}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    setData(initialForm);

                }}
                draggable={false}
                resizable={false}
                headerClassName="text-white"
                headerStyle={{
                    background: "#840410"
                }}
            >
                {loading?<div>
                    chargement.......
                </div>:<form className="form w-100 mt-5" onSubmit={handleSubmit}>
                    <div className="row">
                        <div className="form-group col-md-12">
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
                        />
                    </div>
                </form>}
                
            </Dialog>
       
    );
}
