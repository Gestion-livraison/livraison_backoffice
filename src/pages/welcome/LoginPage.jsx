import "../welcome/loginModern.css"
import icon from '/images/logofinance.jpg'
import { InputText } from 'primereact/inputtext';
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setToastAction } from "../../store/actions/appActions";
import Loading from "../../components/app/Loading";
import fetchApi from "../../helpers/fetchApi";
import { setUserAction } from "../../store/actions/userActions";
import { useNavigate } from "react-router";
import { useIntl } from "react-intl";
import { Link } from "react-router-dom";

const iconProps = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }

const SLIDES = [
   {
      text: "Suivez les commandes et les livraisons en temps réel",
      icon: <svg {...iconProps}><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4V3h6v1M9 11h6M9 15h4" /></svg>
   },
   {
      text: "Gérez vos plats, vos stocks et votre caisse au même endroit",
      icon: <svg {...iconProps}><path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10" /><path d="M17 3c-2 2-3 5-3 8h3v10" /></svg>
   },
   {
      text: "Analysez vos ventes avec des rapports clairs et à jour",
      icon: <svg {...iconProps}><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></svg>
   },
]

// Photo réelle du livreur : placez-la dans public/images/ sous ce nom
// (ou changez simplement le chemin ci-dessous)
const PHOTO = '/images/livreur.jpg'

const EyeIcon = ({ off }) => (
   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
   </svg>
)

export default function LoginPage() {
   const [data, handleChange] = useForm({
      email: '',
      password: ''
   })
   const [loading, setLoading] = useState(false)
   const [visiblePassword, setVisiblePassword] = useState(false)
   const [slide, setSlide] = useState(0)
   const dispatch = useDispatch()
   const navigate = useNavigate()
   const intl = useIntl()
   const { hasError, getError, setErrors, checkFieldData, isValidate } = useFormErrorsHandle(data, {
      email: {
         required: true,
         length: [1, 200]
      },
      password: {
         required: true
      },
   }, {
      email: {
         required: intl.formatMessage({ id: "CourseEditPage.required" }),
         length: intl.formatMessage({ id: "Corp_corporatePageAdd.Email_invalide" })
      },
      password: {
         required: intl.formatMessage({ id: "CourseEditPage.required" })
      },
   })

   document.title = "Livraison backoffice app | Authentification"

   useEffect(() => {
      const timer = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 4000)
      return () => clearInterval(timer)
   }, [])

   const handleSubmit = async (e) => {
      try {
         e.preventDefault()
         if (!isValidate()) return false
         setLoading(true)
         setErrors({})
         const form = new FormData()
         form.append("USER_NAME", data.email)
         form.append("PASSWORD", data.password)
         const res = await fetchApi("/admin/auth/login", {
            method: 'POST',
            body: form
         })
         const user = res.result
         dispatch(setUserAction(user))
         localStorage.setItem('user', JSON.stringify(user))
         navigate("/")
      } catch (error) {
         console.log(error)
         if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
            setErrors(error.result)
         } else if (error.httpStatus == "NOT_FOUND") {
            dispatch(setToastAction({ severity: 'error', summary: intl.formatMessage({ id: "LoginPage.Identifiants_incorrent" }), detail: intl.formatMessage({ id: "LoginPage.Vérifier_votre_email_ou_mot_de_passe" }), life: 3000 }));
         } else {
            dispatch(setToastAction({ severity: 'error', summary: intl.formatMessage({ id: "LoginPage.Erreur_du_système" }), detail: intl.formatMessage({ id: "LoginPage.Erreur_du_système,_réessayez_plus_tard" }), life: 3000 }));
         }
      } finally {
         setLoading(false)
      }
   }

   return (
      <>
         {loading && <Loading />}
         <main className="lg">
            <div className="lg__bg" style={{ backgroundImage: `url(${PHOTO})` }} />
            <div className="lg__shade" />

            <section className="lg__hero">
               <h2>
                  Gérez votre restaurant <br />
                  et vos livraisons <span>sans effort</span>
               </h2>
               <p>Commandes, cuisine, livreurs et caisse : tout se pilote depuis un seul écran.</p>
            </section>

            <div className="lg__card">
               <img className="lg__logo" src={icon} alt="Logo" />
               <h1 className="lg__title">{intl.formatMessage({ id: "LoginPage.Se_connecter" })}</h1>

               <div className="lg__slides" aria-live="polite">
                  <div className="lg__slide-visual">
                     {SLIDES.map((s, i) => (
                        <div key={i} className={`lg__slide ${i === slide ? 'is-active' : ''}`} aria-hidden={i !== slide}>
                           <div className="lg__slide-icon">{s.icon}</div>
                           <div className="lg__slide-text">{s.text}</div>
                        </div>
                     ))}
                  </div>
                  <div className="lg__dots">
                     {SLIDES.map((_, i) => (
                        <button key={i} type="button" aria-label={`Diapositive ${i + 1}`} className={`lg__dot ${i === slide ? 'is-active' : ''}`} onClick={() => setSlide(i)} />
                     ))}
                  </div>
               </div>

               <form method="POST" onSubmit={handleSubmit} noValidate>
                  <div className="lg__field">
                     <label htmlFor="email" className="lg__label">{intl.formatMessage({ id: "LogiPage.username" })}</label>
                     <div className="lg__control">
                        <InputText type="text" id="email" name="email" autoComplete="username"
                           placeholder={intl.formatMessage({ id: "LogiPage.typeUsername" })}
                           value={data.email} onChange={handleChange} onBlur={checkFieldData}
                           className={hasError('email') ? 'p-invalid' : ''} />
                     </div>
                     <div className="lg__error">{hasError('email') ? getError('email') : ""}</div>
                  </div>

                  <div className="lg__field">
                     <label htmlFor="password" className="lg__label">{intl.formatMessage({ id: "LoginPage.Mot_de_passe" })}</label>
                     <div className="lg__control lg__control--pwd">
                        <InputText type={visiblePassword ? "text" : "password"} id="password" name="password" autoComplete="current-password"
                           placeholder={intl.formatMessage({ id: "LoginPage.pswdPlaceholder" })}
                           value={data.password} onChange={handleChange} onBlur={checkFieldData}
                           className={hasError('password') ? 'p-invalid' : ''} />
                        <button type="button" className="lg__eye" onClick={() => setVisiblePassword(v => !v)}
                           aria-label={visiblePassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                           <EyeIcon off={visiblePassword} />
                        </button>
                     </div>
                     <div className="lg__error">{hasError('password') ? getError('password') : ""}</div>
                  </div>

                  <Link to="/reset_password" className="lg__forgot">
                     {intl.formatMessage({ id: "LoginPage.Mot_de_passe_oublié" })}
                  </Link>

                  <Button label={intl.formatMessage({ id: "LoginPage.Se_connecter" })} className="lg__submit"
                     disabled={!isValidate()} loading={loading} />
               </form>

               <p className="lg__foot">Accès réservé aux utilisateurs autorisés.</p>
            </div>
         </main>
      </>
   )
}