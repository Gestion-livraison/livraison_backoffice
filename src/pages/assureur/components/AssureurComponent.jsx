import { Dialog } from "primereact/dialog";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Button } from "primereact/button";
import { useForm } from "../../../hooks/useForm";
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle";
import fetchApi from "../../../helpers/fetchApi";
import { InputText } from "primereact/inputtext";
import wait from "../../../helpers/wait";
import { useIntl } from "react-intl";
import PropTypes from 'prop-types';
import { setToastAction } from "../../../store/actions/appActions";
import { FileUpload } from "primereact/fileupload";
import { Image } from "primereact/image";

const initialForm = {
    ADRESSE: "",
    EMAIL: '',
    TELEPHONE: '',
    NIF: '',
    ASSURENCE: '',
    LOGO: ''
};

export default function AssureurComponent({ visible, setVisible, fetchmodele, datadone }) {
    const intl = useIntl();
    const dispatch = useDispatch();
    const [data, handleChange, setData, setValue] = useForm(initialForm);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const {
        hasError,
        getError,
        setErrors,
        getErrors,
        checkFieldData,
        isValidate,
        setError,
    } = useFormErrorsHandle(data, {
        ADRESSE: { required: true },
        EMAIL: { required: true },
        TELEPHONE: { required: true },
        NIF: { required: true },
        ASSURENCE: { required: true },
    }, {
        ASSURENCE: { required: "Champ obligatoire" },
        NIF: { required: "Champ obligatoire" },
        TELEPHONE: { required: "Champ obligatoire" },
        EMAIL: { required: "Champ obligatoire" },
        ADRESSE: { required: "Champ obligatoire" },
    });

    AssureurComponent.propTypes = {
        visible: PropTypes.bool.isRequired,
        setVisible: PropTypes.func.isRequired,
        fetchmodele: PropTypes.func.isRequired,
        datadone: PropTypes.shape({
            EMAIL: PropTypes.string,
            TELEPHONE: PropTypes.string,
            ASSURANCE: PropTypes.string,
            NIF: PropTypes.string,
            ADRESSE: PropTypes.string,
            ICON_LOGO: PropTypes.string,
            ID_ASSUREUR: PropTypes.string,
        }).isRequired,
    };

    useEffect(() => {
        if (datadone) {
            setData({
                ...data,
                EMAIL: datadone?.EMAIL,
                TELEPHONE: datadone?.TELEPHONE,
                ASSURENCE: datadone?.ASSURANCE,
                NIF: datadone?.NIF,
                ADRESSE: datadone?.ADRESSE,
            });
        } else {
            setData(initialForm);
        }
    }, [datadone, setData]);

    const handleSubmit = async (e) => {
        try {
            e.preventDefault();
            if (isValidate()) {
                setIsSubmitting(true);
                const form = new FormData();
                form.append("ADRESSE", data.ADRESSE);
                form.append("EMAIL", data.EMAIL);
                form.append("TELEPHONE", data.TELEPHONE);
                form.append("NIF", data.NIF);
                form.append("ASSURANCE", data.ASSURENCE);
                
                if (data.LOGO) {
                    form.append("ICON_LOGO", data.LOGO);
                    console.log("Logo added to FormData:", data.LOGO);
                }

                if (datadone) {
                    await fetchApi(`/admin/assureur/update/${datadone?.ID_ASSUREUR}`, {
                        method: "PUT",
                        body: form,
                    });
                } else {
                    await fetchApi("/admin/assureur/create", {
                        method: "POST",
                        body: form,
                    });
                }
                
                dispatch(setToastAction({
                    severity: "success",
                    summary: intl.formatMessage({ id: "profil.profilEnregistre" }),
                    detail: intl.formatMessage({ id: "profil.profilEnregistreDetail" }),
                    life: 3000,
                }));
                
                setVisible(false);
                fetchmodele();
            } else {
                setErrors(getErrors());
                console.log(getErrors());
                await wait(500);
                // Scroll to the first error
                const firstErrorElement = document.querySelector(".p-invalid");
                if (firstErrorElement) {
                    firstErrorElement.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            }
        } catch (error) {
            console.log(error);
            if (error.httpStatus === "UNPROCESSABLE_ENTITY") {
                setErrors(error.result);
                dispatch(setToastAction({
                    severity: "error",
                    summary: intl.formatMessage({ id: "toast.problemeValidationdata" }),
                    detail: intl.formatMessage({ id: "toast.corrigerError" }),
                    life: 3000,
                }));
            } else {
                dispatch(setToastAction({
                    severity: "error",
                    summary: intl.formatMessage({ id: "toast.erreursyteme" }),
                    detail: intl.formatMessage({ id: "toast.erreursytemeRessayer" }),
                    life: 3000,
                }));
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog
            header="Assureur"
            position="top"
            visible={visible}
            style={{ width: "70vw" }}
            onHide={() => {
                if (!visible) return;
                setVisible(false);
                setData(initialForm);
            }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{ background: "#840410" }}
            maximizable
        >
            <form className="form w-100 mt-5" onSubmit={handleSubmit}>
                <div className="row">
                    <div className="form-group col-md-6">
                        <label htmlFor="ASSURENCE" className="label mb-1">
                            Assurance <span className="text-danger">*</span>
                        </label>
                        <InputText
                            type="text"
                            id="ASSURENCE"
                            name="ASSURENCE"
                            value={data.ASSURENCE}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("ASSURENCE") ? "p-invalid" : ""}`}
                        />
                        {hasError("ASSURENCE") && (
                            <div className="invalid-feedback">
                                {getError("ASSURENCE")}
                            </div>
                        )}
                    </div>
                    <div className="form-group col-md-6">
                        <label htmlFor="EMAIL" className="label mb-1">
                            Email <span className="text-danger">*</span>
                        </label>
                        <InputText
                            type="text"
                            id="EMAIL"
                            name="EMAIL"
                            value={data.EMAIL}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("EMAIL") ? "p-invalid" : ""}`}
                        />
                        {hasError("EMAIL") && (
                            <div className="invalid-feedback">
                                {getError("EMAIL")}
                            </div>
                        )}
                    </div>
                    <div className="form-group col-md-6">
                        <label htmlFor="NIF" className="label mb-1">
                            NIF <span className="text-danger">*</span>
                        </label>
                        <InputText
                            type="text"
                            id="NIF"
                            name="NIF"
                            value={data.NIF}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("NIF") ? "p-invalid" : ""}`}
                        />
                        {hasError("NIF") && (
                            <div className="invalid-feedback">
                                {getError("NIF")}
                            </div>
                        )}
                    </div>
                    <div className="form-group col-md-6">
                        <label htmlFor="TELEPHONE" className="label mb-1">
                            Téléphone <span className="text-danger">*</span>
                        </label>
                        <InputText
                            type="text"
                            id="TELEPHONE"
                            name="TELEPHONE"
                            value={data.TELEPHONE}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("TELEPHONE") ? "p-invalid" : ""}`}
                        />
                        {hasError("TELEPHONE") && (
                            <div className="invalid-feedback">
                                {getError("TELEPHONE")}
                            </div>
                        )}
                    </div>
                    <div className="form-group col-md-6">
                        <label htmlFor="ADRESSE" className="label mb-1">
                            Adresse <span className="text-danger">*</span>
                        </label>
                        <InputText
                            type="text"
                            id="ADRESSE"
                            name="ADRESSE"
                            value={data.ADRESSE}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("ADRESSE") ? "p-invalid" : ""}`}
                        />
                        {hasError("ADRESSE") && (
                            <div className="invalid-feedback">
                                {getError("ADRESSE")}
                            </div>
                        )}
                    </div>
                    <div className="col-md-6 mb-2">
                        <label htmlFor="">Logo <span className="text-danger">*</span></label>
                        <Image
                            src={datadone?.ICON_LOGO || ''}
                            alt="Image"
                            className="rounded-5"
                            imageClassName="rounded-5 object-fit-cover"
                            imageStyle={{ width: "50px", height: "50px" }}
                            style={{ width: "50px", height: "50px" }}
                            preview
                        />
                        <FileUpload
                            name="LOGO"
                            accept="image/*"
                            maxFileSize={1000000}
                            className={`w-100 mt-3 ${hasError("LOGO") ? "p-invalid" : ""}`}
                            onSelect={(e) => {
                                const file = e.files[0];
                                setValue("LOGO", file);
                            }}
                            onClear={() => {
                                setError("LOGO", []);
                                setValue("LOGO", null);
                            }}
                            onRemove={() => {
                                setError("LOGO", []);
                                setValue("LOGO", null);
                            }}
                        />
                    </div>
                </div>
                <div className="w-100 d-flex justify-content-end pb-3 mt-3">
                    <Button
                        label={intl.formatMessage({ id: "utilisateurs.reinitialiser" })}
                        type="reset"
                        outlined
                        onClick={(e) => {
                            e.preventDefault();
                            setData(initialForm);
                            setErrors({});
                        }}
                    />
                    <Button
                        label={datadone ? 'Modifier' : intl.formatMessage({ id: "utilisateurs.envoyer" })}
                        type="submit"
                        className="ml-3"
                        disabled={isSubmitting}
                    />
                </div>
            </form>
        </Dialog>
    );
}