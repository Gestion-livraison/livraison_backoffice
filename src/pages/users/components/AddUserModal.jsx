import React, { useState, useEffect } from 'react'
import { Dialog } from 'primereact/dialog'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { FileUpload } from 'primereact/fileupload'
import { useDispatch } from 'react-redux'
import { setToastAction } from '../../../store/actions/appActions'
import fetchApi from '../../../helpers/fetchApi'
import { useIntl } from 'react-intl'

const AddUserModal = ({ visible, setVisible, fetchmodele }) => {
   const intl = useIntl()
   const dispatch = useDispatch()
   const [loading, setLoading] = useState(false)
   const [profileOptions, setProfileOptions] = useState([])
   
   // État initial du formulaire
   const initialFormData = {
      NOM: '',
      PRENOM: '',
      TELEPHONE: '',
      EMAIL: '',
      PASSWORD: '',
      CONFIRM_PASSWORD: '',
      ID_PROFIL: null,
      PHOTO: null
   }
   
   const [formData, setFormData] = useState(initialFormData)
   
   const [errors, setErrors] = useState({})

   // Fonction pour valider le numéro de téléphone (format universel)
   const validatePhoneNumber = (phone) => {
      // Supprime tous les espaces, tirets, points et parenthèses
      const cleanPhone = phone.replace(/[\s\-\.\(\)]/g, '')
      
      // Vérifie si le numéro contient uniquement des chiffres et éventuellement un + au début
      const phoneRegex = /^(\+)?[0-9]{8,15}$/
      
      return phoneRegex.test(cleanPhone)
   }

   // Fonction pour gérer la saisie du téléphone (uniquement chiffres, +, espaces, tirets, parenthèses)
   const handlePhoneInput = (value) => {
      // Supprime tous les caractères qui ne sont pas des chiffres, +, espaces, tirets, points, parenthèses
      let cleanValue = value.replace(/[^0-9+\s\-\.\(\)]/g, '')
      
      // Limite à 20 caractères pour permettre la formatage (espaces, tirets, etc.)
      cleanValue = cleanValue.substring(0, 20)
      
      // Si le premier caractère n'est pas un +, on supprime tous les + qui pourraient être au milieu
      if (cleanValue.length > 0 && cleanValue[0] !== '+') {
         cleanValue = cleanValue.replace(/\+/g, '')
      }
      
      // S'assure qu'il n'y a qu'un seul + et qu'il est au début
      if (cleanValue.includes('+')) {
         const firstPlusIndex = cleanValue.indexOf('+')
         if (firstPlusIndex === 0) {
            cleanValue = '+' + cleanValue.substring(1).replace(/\+/g, '')
         } else {
            cleanValue = cleanValue.replace(/\+/g, '')
         }
      }
      
      return cleanValue
   }

   // Fonction pour vérifier si tous les champs obligatoires sont remplis
   const areRequiredFieldsFilled = () => {
      return (
         formData.NOM.trim() !== '' &&
         formData.PRENOM.trim() !== '' &&
         formData.TELEPHONE.trim() !== '' &&
         formData.EMAIL.trim() !== '' &&
         formData.PASSWORD !== '' &&
         formData.CONFIRM_PASSWORD !== '' &&
         formData.ID_PROFIL !== null
      )
   }

   // Fonction pour valider l'email
   const validateEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
   }

   const fetchProfiles = async () => {
      try {
         const res = await fetchApi('/admin/profile')
         
         const profiles = (res.result.data || []).map(p => ({
         ...p,
         ID_PROFIL: p.ID_PROFIL
      }))
      setProfileOptions(profiles)
      } catch (error) {
         console.log('Erreur lors du chargement des profils:', error)
      }
   }

   // Réinitialiser le formulaire à chaque ouverture du modal
   useEffect(() => {
      if (visible) {
         setFormData(initialFormData)
         setErrors({})
         fetchProfiles()
      }
   }, [visible])

   const handleInputChange = (field, value) => {
      let processedValue = value
      
      if (field === 'TELEPHONE') {
         processedValue = handlePhoneInput(value)
      }
      
      setFormData(prev => ({
         ...prev,
         [field]: processedValue
      }))
      
      // Supprimer l'erreur du champ modifié
      if (errors[field]) {
         setErrors(prev => ({
            ...prev,
            [field]: null
         }))
      }
   }

   // Validation du formulaire
   const validateForm = () => {
      const newErrors = {}

      // Validation nom
      if (!formData.NOM.trim()) {
         newErrors.NOM = 'Le nom est requis'
      } else if (formData.NOM.trim().length < 2) {
         newErrors.NOM = 'Le nom doit contenir au moins 2 caractères'
      }

      // Validation prénom
      if (!formData.PRENOM.trim()) {
         newErrors.PRENOM = 'Le prénom est requis'
      } else if (formData.PRENOM.trim().length < 2) {
         newErrors.PRENOM = 'Le prénom doit contenir au moins 2 caractères'
      }

      // Validation téléphone (universelle)
      if (!formData.TELEPHONE.trim()) {
         newErrors.TELEPHONE = 'Le téléphone est requis'
      } else if (!validatePhoneNumber(formData.TELEPHONE)) {
         newErrors.TELEPHONE = 'Format de téléphone invalide (8-15 chiffres, + optionnel au début)'
      }

      // Validation email
      if (!formData.EMAIL.trim()) {
         newErrors.EMAIL = 'L\'email est requis'
      } else if (!validateEmail(formData.EMAIL)) {
         newErrors.EMAIL = 'Format d\'email invalide (doit contenir @ et un domaine)'
      }

      // Validation mot de passe
      if (!formData.PASSWORD) {
         newErrors.PASSWORD = 'Le mot de passe est requis'
      } else if (formData.PASSWORD.length < 6) {
         newErrors.PASSWORD = 'Le mot de passe doit contenir au moins 6 caractères'
      }

      // Validation confirmation mot de passe
      if (!formData.CONFIRM_PASSWORD) {
         newErrors.CONFIRM_PASSWORD = 'La confirmation du mot de passe est requise'
      } else if (formData.PASSWORD !== formData.CONFIRM_PASSWORD) {
         newErrors.CONFIRM_PASSWORD = 'Les mots de passe ne correspondent pas'
      }

      // Validation profil
      if (!formData.ID_PROFIL) {
         newErrors.ID_PROFIL = 'Le profil est requis'
      }

      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
   }

   const onUpload = (event) => {
      const file = event.files[0]
      setFormData(prev => ({
         ...prev,
         PHOTO: file
      }))
   }

   const handleSubmit = async (e) => {
      e.preventDefault()
      
      if (!validateForm()) {
         return
      }

      try {
         setLoading(true)
         
         const formDataToSend = new FormData()
         formDataToSend.append('NOM', formData.NOM.trim())
         formDataToSend.append('PRENOM', formData.PRENOM.trim())
         formDataToSend.append('TELEPHONE', formData.TELEPHONE.trim())
         formDataToSend.append('EMAIL', formData.EMAIL.trim())
         formDataToSend.append('PASSWORD', formData.PASSWORD)
         formDataToSend.append('PROFIL_ID', formData.ID_PROFIL)
         
         if (formData.PHOTO) {
            formDataToSend.append('PHOTO', formData.PHOTO)
         }

         const res = await fetchApi('/admin/employe/create', {
            method: 'POST',
            body: formDataToSend,
         })

         dispatch(
            setToastAction({
               severity: 'success',
               summary: 'Utilisateur créé',
               detail: 'L\'utilisateur a été créé avec succès',
               life: 3000,
            }),
         )

         handleClose()
         fetchmodele()

      } catch (error) {
         console.log(error)
         dispatch(
            setToastAction({
               severity: 'error',
               summary: 'Erreur',
               detail: error.message || 'Erreur lors de la création de l\'utilisateur',
               life: 3000,
            }),
         )
      } finally {
         setLoading(false)
      }
   }

   // Fermeture du modal et reset du formulaire
   const handleClose = () => {
      setFormData(initialFormData)
      setErrors({})
      setVisible(false)
   }

   return (
      <Dialog
         header="Ajouter un utilisateur"
         visible={visible}
         onHide={handleClose}
         style={{ width: '500px' }}
         footer={
            <div className="d-flex justify-content-end gap-2">
               <Button
                  label="Annuler"
                  severity="secondary"
                  outlined
                  onClick={handleClose}
                  disabled={loading}
               />
               <Button
                  label="Enregistrer"
                  onClick={handleSubmit}
                  loading={loading}
                  disabled={!areRequiredFieldsFilled() || loading}
                  icon="pi pi-check"
               />
            </div>
         }
         closable={!loading}
      >
         <form onSubmit={handleSubmit} className="p-fluid">
            <div className="field mb-3">
               <label htmlFor="nom" className="font-bold">
                  Nom <span className="text-danger">*</span>
               </label>
               <InputText
                  id="nom"
                  value={formData.NOM}
                  onChange={(e) => handleInputChange('NOM', e.target.value)}
                  className={errors.NOM ? 'p-invalid' : ''}
                  placeholder="Entrez le nom"
               />
               {errors.NOM && <small className="p-error">{errors.NOM}</small>}
            </div>

            <div className="field mb-3">
               <label htmlFor="prenom" className="font-bold">
                  Prénom <span className="text-danger">*</span>
               </label>
               <InputText
                  id="prenom"
                  value={formData.PRENOM}
                  onChange={(e) => handleInputChange('PRENOM', e.target.value)}
                  className={errors.PRENOM ? 'p-invalid' : ''}
                  placeholder="Entrez le prénom"
               />
               {errors.PRENOM && <small className="p-error">{errors.PRENOM}</small>}
            </div>
            
            <div className="field mb-3">
               <label htmlFor="telephone" className="font-bold">
                  Téléphone <span className="text-danger">*</span>
               </label>
               <InputText
                  id="telephone"
                  value={formData.TELEPHONE}
                  onChange={(e) => handleInputChange('TELEPHONE', e.target.value)}
                  className={errors.TELEPHONE ? 'p-invalid' : ''}
                  placeholder="Ex: +257 12345678 ou 12345678"
                  maxLength={20}
               />
               {errors.TELEPHONE && <small className="p-error">{errors.TELEPHONE}</small>}
               <small className="text-muted d-block mt-1">
                  Seuls les chiffres, +, espaces, tirets et parenthèses sont autorisés
               </small>
            </div>
            
            {/* Email */}
            <div className="field mb-3">
               <label htmlFor="email" className="font-bold">
                  Email <span className="text-danger">*</span>
               </label>
               <InputText
                  id="email"
                  type="email"
                  value={formData.EMAIL}
                  onChange={(e) => handleInputChange('EMAIL', e.target.value)}
                  className={errors.EMAIL ? 'p-invalid' : ''}
                  placeholder="exemple@domaine.com"
               />
               {errors.EMAIL && <small className="p-error">{errors.EMAIL}</small>}
            </div>

            {/* Mot de passe */}
            <div className="field mb-3">
               <label htmlFor="password" className="font-bold">
                  Mot de passe <span className="text-danger">*</span>
               </label>
               <Password
                  id="password"
                  value={formData.PASSWORD}
                  onChange={(e) => handleInputChange('PASSWORD', e.target.value)}
                  className={errors.PASSWORD ? 'p-invalid' : ''}
                  placeholder="Entrez le mot de passe"
                  toggleMask
               />
               {errors.PASSWORD && <small className="p-error">{errors.PASSWORD}</small>}
            </div>

            {/* Confirmation mot de passe */}
            <div className="field mb-3">
               <label htmlFor="confirmPassword" className="font-bold">
                  Confirmer le mot de passe <span className="text-danger">*</span>
               </label>
               <Password
                  id="confirmPassword"
                  value={formData.CONFIRM_PASSWORD}
                  onChange={(e) => handleInputChange('CONFIRM_PASSWORD', e.target.value)}
                  className={errors.CONFIRM_PASSWORD ? 'p-invalid' : ''}
                  placeholder="Confirmez le mot de passe"
                  toggleMask
                  feedback={false}
               />
               {errors.CONFIRM_PASSWORD && <small className="p-error">{errors.CONFIRM_PASSWORD}</small>}
            </div>

            {/* Profil */}
            <div className="field mb-3">
               <label htmlFor="profil" className="font-bold">
                  Profil <span className="text-danger">*</span>
               </label>
               <Dropdown
                  id="profil"
                  value={formData.ID_PROFIL}
                  onChange={(e) => handleInputChange('ID_PROFIL', e.value)}
                  options={profileOptions}
                  optionLabel="DESCRIPTION"
                  optionValue="ID_PROFIL"
                  placeholder="Sélectionnez un profil"
                  className={errors.ID_PROFIL ? 'p-invalid' : ''}
               />
               {errors.ID_PROFIL && <small className="p-error">{errors.ID_PROFIL}</small>}
            </div>

            {/* Photo */}
            <div className="field mb-3">
               <label htmlFor="photo" className="font-bold">
                  Photo de profil
               </label>
               <FileUpload
                  mode="basic"
                  name="photo"
                  accept="image/*"
                  maxFileSize={5000000} // 5MB
                  onSelect={onUpload}
                  chooseLabel="Choisir une photo"
                  className="p-button-outlined"
               />
            </div>
         </form>
      </Dialog>
   )
}

export default AddUserModal