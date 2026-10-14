import "../welcome/loginModern.css"
import icon from '/images/logofinance.jpg'
import { InputText } from 'primereact/inputtext';
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import { Button } from "primereact/button";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setToastAction } from "../../store/actions/appActions";
import Loading from "../../components/app/Loading";
import fetchApi from "../../helpers/fetchApi";
import { setUserAction } from "../../store/actions/userActions";
import { useNavigate } from "react-router";
import { useIntl } from "react-intl";
import { Link } from "react-router-dom";

const iconProps = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }

const SLIDE_DURATION = 4500

const SLIDES = [
   {
      title: "Commandes",
      text: "Suivez les commandes et les livraisons en temps réel",
      icon: <svg {...iconProps}><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4V3h6v1M9 11h6M9 15h4" /></svg>
   },
   {
      title: "Cuisine & caisse",
      text: "Gérez vos plats, vos stocks et votre caisse au même endroit",
      icon: <svg {...iconProps}><path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10" /><path d="M17 3c-2 2-3 5-3 8h3v10" /></svg>
   },
   {
      title: "Rapports",
      text: "Analysez vos ventes avec des rapports clairs et à jour",
      icon: <svg {...iconProps}><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></svg>
   },
]

// Flux « en direct » affiché sur la photo (décoratif)
const ORDERS = [
   { id: 2841, dish: "Poulet braisé, frites", zone: "Rohero" },
   { id: 2842, dish: "Brochettes & plantain", zone: "Kinindo" },
   { id: 2843, dish: "Pizza reine", zone: "Kigobe" },
   { id: 2844, dish: "Riz, haricots, poisson", zone: "Buyenzi" },
   { id: 2845, dish: "Burger maison", zone: "Gihosha" },
   { id: 2846, dish: "Salade composée", zone: "Mutanga" },
]
const STATUS = [
   { key: "new", label: "Reçue" },
   { key: "cook", label: "En cuisine" },
   { key: "ride", label: "En livraison" },
   { key: "done", label: "Livrée" },
]

// Photo réelle du livreur : placez-la dans public/images/ sous ce nom
const PHOTO = '/images/livreur.jpg'

const EyeIcon = ({ off }) => (
   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
   </svg>
)

const LockIcon = () => (
   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
   </svg>
)

function LivePanel() {
   const [tick, setTick] = useState(0)
   useEffect(() => {
      const t = setInterval(() => setTick(n => n + 1), 2800)
      return () => clearInterval(t)
   }, [])

   const n = ORDERS.length
   // 4 lignes : Reçue (haut) → En cuisine → En livraison → Livrée (sort en fondu)
   const rows = [0, 1, 2, 3].map(i => ({ order: ORDERS[(((tick - i) % n) + n) % n], pos: i, tickId: tick - i }))

   return (
      <aside className="lg__live" aria-hidden="true">
         <header className="lg__live-head">
            <span className="lg__live-title"><i className="lg__pulse" />Commandes en direct</span>
            <span className="lg__live-count" key={tick}>{128 + tick} aujourd'hui</span>
         </header>
         <div className="lg__live-list">
            {rows.map(({ order, pos, tickId }) => (
               <div key={tickId} className={`lg__row lg__row--${STATUS[pos].key}`} style={{ '--pos': pos }}>
                  <div className="lg__row-main">
                     <span className="lg__row-id">#{order.id}</span>
                     <span className="lg__row-dish">{order.dish}</span>
                     <span className="lg__row-zone">{order.zone}</span>
                  </div>
                  <span className="lg__pill">{STATUS[pos].label}</span>
               </div>
            ))}
         </div>
      </aside>
   )
}

export default function LoginPage() {
   const [data, handleChange] = useForm({
      email: '',
      password: ''
   })
   const [loading, setLoading] = useState(false)
   const [visiblePassword, setVisiblePassword] = useState(false)
   const [capsLock, setCapsLock] = useState(false)
   const [shake, setShake] = useState(false)
   const [slide, setSlide] = useState(0)
   const rootRef = useRef(null)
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

   // Carrousel : avance après SLIDE_DURATION, repart à zéro quand on clique
   useEffect(() => {
      const timer = setTimeout(() => setSlide(s => (s + 1) % SLIDES.length), SLIDE_DURATION)
      return () => clearTimeout(timer)
   }, [slide])

   // Parallaxe douce de la photo (désactivée si l'utilisateur réduit les animations)
   useEffect(() => {
      const el = rootRef.current
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      let raf = 0
      const onMove = (e) => {
         cancelAnimationFrame(raf)
         raf = requestAnimationFrame(() => {
            el.style.setProperty('--mx', ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3))
            el.style.setProperty('--my', ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3))
         })
      }
      window.addEventListener('mousemove', onMove)
      return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf) }
   }, [])

   const triggerShake = () => {
      setShake(false)
      requestAnimationFrame(() => setShake(true))
      setTimeout(() => setShake(false), 600)
   }

   const handleKey = (e) => setCapsLock(e.getModifierState && e.getModifierState('CapsLock'))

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
         triggerShake()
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
         <main className="lg" ref={rootRef}>
            <div className="lg__bg" style={{ backgroundImage: `url(${PHOTO})` }} />
            <div className="lg__shade" />

            <LivePanel />

            <section className="lg__hero">
               <h2>
                  <span className="lg__line" style={{ '--d': '.5s' }}><span>Gérez votre restaurant</span></span>
                  <span className="lg__line lg__line--accent" style={{ '--d': '.65s' }}><span>et vos livraisons sans effort</span></span>
               </h2>
               <p>Commandes, cuisine, livreurs et caisse : tout se pilote depuis un seul écran.</p>
            </section>

            <div className={`lg__card ${shake ? 'is-shake' : ''}`}>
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
                  <div className="lg__tabs">
                     {SLIDES.map((s, i) => (
                        <button key={i} type="button" aria-label={s.title} title={s.title}
                           className={`lg__tab ${i === slide ? 'is-active' : ''} ${i < slide ? 'is-done' : ''}`}
                           onClick={() => setSlide(i)}>
                           <span style={{ animationDuration: `${SLIDE_DURATION}ms` }} />
                        </button>
                     ))}
                  </div>
               </div>

               <form method="POST" onSubmit={handleSubmit} noValidate className="lg__form">
                  <div className="lg__field" style={{ '--i': 0 }}>
                     <label htmlFor="email" className="lg__label">{intl.formatMessage({ id: "LogiPage.username" })}</label>
                     <div className="lg__control">
                        <InputText type="text" id="email" name="email" autoComplete="username"
                           placeholder={intl.formatMessage({ id: "LogiPage.typeUsername" })}
                           value={data.email} onChange={handleChange} onBlur={checkFieldData}
                           className={hasError('email') ? 'p-invalid' : ''} />
                     </div>
                     <div className="lg__error">{hasError('email') ? getError('email') : ""}</div>
                  </div>

                  <div className="lg__field" style={{ '--i': 1 }}>
                     <label htmlFor="password" className="lg__label">{intl.formatMessage({ id: "LoginPage.Mot_de_passe" })}</label>
                     <div className="lg__control lg__control--pwd">
                        <InputText type={visiblePassword ? "text" : "password"} id="password" name="password" autoComplete="current-password"
                           placeholder={intl.formatMessage({ id: "LoginPage.pswdPlaceholder" })}
                           value={data.password} onChange={handleChange} onBlur={(e) => { setCapsLock(false); checkFieldData(e) }}
                           onKeyUp={handleKey} onKeyDown={handleKey}
                           className={hasError('password') ? 'p-invalid' : ''} />
                        <button type="button" className="lg__eye" onClick={() => setVisiblePassword(v => !v)}
                           aria-label={visiblePassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                           <EyeIcon off={visiblePassword} />
                        </button>
                     </div>
                     <div className="lg__error">
                        {hasError('password')
                           ? getError('password')
                           : capsLock && <span className="lg__caps">Verr. Maj activé</span>}
                     </div>
                  </div>

                  <Link to="/reset_password" className="lg__forgot" style={{ '--i': 2 }}>
                     {intl.formatMessage({ id: "LoginPage.Mot_de_passe_oublié" })}
                  </Link>

                  <Button label={intl.formatMessage({ id: "LoginPage.Se_connecter" })} className="lg__submit"
                     icon="pi pi-arrow-right" iconPos="right" style={{ '--i': 3 }}
                     disabled={!isValidate()} loading={loading} />
               </form>

               <p className="lg__foot"><LockIcon /> Accès réservé aux utilisateurs autorisés.</p>
            </div>
         </main>
      </>
   )
}