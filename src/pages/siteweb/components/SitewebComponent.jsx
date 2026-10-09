import React, { useState, useEffect } from "react"
import { Card } from "primereact/card"
import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import { Dropdown } from "primereact/dropdown"
import { Calendar } from "primereact/calendar"
import { Rating } from "primereact/rating"
import { Menubar } from "primereact/menubar"
import { Carousel } from "primereact/carousel"
import { Divider } from "primereact/divider"
import { Badge } from "primereact/badge"
import { ScrollPanel } from "primereact/scrollpanel"
import { ScrollTop } from "primereact/scrolltop"
import "primereact/resources/themes/lara-light-blue/theme.css"
import "primereact/resources/primereact.min.css"
import "primeicons/primeicons.css"
import "bootstrap/dist/css/bootstrap.min.css"
import { Link } from "react-router-dom"

export default function SiteWebComponent() {
   const [date, setDate] = useState(null)
   const [specialty, setSpecialty] = useState(null)
   const [ratingValue, setRatingValue] = useState(4)

   const specialties = [
      { label: "Dentiste", value: "dentist" },
      { label: "Cardiologue", value: "cardiologist" },
      { label: "Pédiatre", value: "pediatrician" },
      { label: "Dermatologue", value: "dermatologist" },
   ]

   const menuItems = [
      { label: "Accueil", icon: "pi pi-home", command: () => scrollToSection("accueil") },
      { label: "Services", icon: "pi pi-briefcase", command: () => scrollToSection("services") },
      { label: "Docteurs", icon: "pi pi-users", command: () => scrollToSection("docteurs") },
      { label: "Rendez-vous", icon: "pi pi-calendar", command: () => scrollToSection("rendezvous") },
      { label: "Contact", icon: "pi pi-envelope", command: () => scrollToSection("contact") },
   ]

   const doctors = [
      { name: "Dr. Sophie Martin", specialty: "Dentiste", experience: "12 ans", rating: 4.9, image: "👩‍⚕️" },
      { name: "Dr. Pierre Dubois", specialty: "Cardiologue", experience: "15 ans", rating: 4.8, image: "👨‍⚕️" },
      { name: "Dr. Emma Laurent", specialty: "Pédiatre", experience: "8 ans", rating: 4.9, image: "👩‍⚕️" },
      { name: "Dr. Lucas Moreau", specialty: "Dermatologue", experience: "10 ans", rating: 4.7, image: "👨‍⚕️" },
      { name: "Dr. Ahmed Benali", specialty: "Ophtalmologue", experience: "9 ans", rating: 4.8, image: "👨‍⚕️" },
      { name: "Dr. Claire Petit", specialty: "Gynécologue", experience: "11 ans", rating: 4.9, image: "👩‍⚕️" },
   ]

   const services = [
      {
         icon: "pi pi-video",
         title: "Consultation en ligne",
         description: "Consultations vidéo avec des médecins certifiés",
      },
      { icon: "pi pi-calendar-plus", title: "Réservation facile", description: "Prenez rendez-vous en quelques clics" },
      {
         icon: "pi pi-bell",
         title: "Rappels intelligents",
         description: "Notifications SMS et email pour vos rendez-vous",
      },
      { icon: "pi pi-ambulance", title: "Urgence 24/7", description: "Service d'urgence disponible à tout moment" },
      { icon: "pi pi-file", title: "Ordonnances en ligne", description: "Recevez vos ordonnances numériquement" },
      { icon: "pi pi-chart-line", title: "Suivi médical", description: "Historique complet de vos consultations" },
   ]

   const testimonials = [
      { name: "Marie D.", comment: "Réservation ultra-rapide, docteur très professionnel. Je recommande !", rating: 5 },
      { name: "Thomas L.", comment: "Service exceptionnel. Les rappels par SMS sont très pratiques.", rating: 5 },
      { name: "Sarah K.", comment: "Première consultation en ligne, très impressionnée par la qualité.", rating: 4 },
      { name: "Jean M.", comment: "Interface très intuitive, prise de rendez-vous en 2 minutes.", rating: 5 },
      { name: "Lisa R.", comment: "Docteur très à l'écoute, excellent suivi médical.", rating: 4 },
   ]

   const scrollToSection = (sectionId) => {
      const element = document.getElementById(sectionId)
      if (element) {
         const offsetTop = element.offsetTop - 80 // Compensation pour la navbar fixe
         window.scrollTo({
            top: offsetTop,
            behavior: "smooth",
         })
      }
   }

   const doctorTemplate = (doctor) => {
      return (
         <Card className="m-2 text-center" style={{ height: "100%" }}>
            <div className="text-center mb-3">
               <div style={{ fontSize: "3rem" }}>{doctor.image}</div>
            </div>
            <h4 className="mb-2">{doctor.name}</h4>
            <Badge value={doctor.specialty} className="mb-2" style={{ color: "#ffff", background: "#09636c" }} />
            <div className="mb-2">
               <Rating value={doctor.rating} readOnly cancel={false} />
               <span className="ml-2 text-muted">({doctor.rating})</span>
            </div>
            <p className="text-muted">Expérience: {doctor.experience}</p>
            <Button
               label="Prendre RDV"
               icon="pi pi-calendar"
               className="p-button-primary border-none w-100"
               onClick={() => scrollToSection("rendezvous")}
               style={{ background: "#09636c" }}
            />
         </Card>
      )
   }

   const serviceTemplate = (service) => {
      return (
         <Card className="m-2 text-center h-100" title={service.title}>
            <i className={`${service.icon} text-primary`} style={{ fontSize: "2.5rem", marginBottom: "1rem" }}></i>
            <p className="text-muted">{service.description}</p>
         </Card>
      )
   }

   const testimonialTemplate = (testimonial) => {
      return (
         <Card className="m-2 h-100">
            <div className="mb-3">
               <Rating value={testimonial.rating} readOnly cancel={false} />
            </div>
            <p className="fst-italic text-muted">"{testimonial.comment}"</p>
            <div className="fw-bold text-dark mt-auto">{testimonial.name}</div>
         </Card>
      )
   }

   const start = (
      <div className="d-flex align-items-center">
         <i className="pi pi-heart  mr-2" style={{ fontSize: "1.5rem", color: "#09636c" }}></i>
         <span className="font-weight-bold " style={{ fontSize: "1.5rem", color: "#09636c" }}>
            Muga app
         </span>
      </div>
   )

   const end = (
      <div className="d-flex gap-2">
         <Link to={'login'}><Button
            label="Connexion"
            className="p-button-outlined p-button-primary"
            style={{ color: "black", border: "1px solid #09636c" }}
            
         />
         </Link>
         <Button
            label="Inscription"
            className="p-button-primary border-none"
            style={{ color: "#ffff", background: "#09636c" }}
         />
      </div>
   )

   return (
      <div className="container-fluid p-0" style={{ height: "100vh", overflow: "auto" }}>
         {/* Header Fixe */}
         <Menubar
            model={menuItems}
            start={start}
            end={end}
            className="shadow-sm fixed-top bg-white"
            style={{ zIndex: 1000 }}
         />

         {/* Contenu Principal avec Scroll */}
         <div style={{ marginTop: "80px", minHeight: "calc(100vh - 80px)" }}>
            <section id="accueil" className="bg-light py-5" style={{ minHeight: "600px" }}>
               <div className="container">
                  <div className="row align-items-center min-vh-75">
                     <div className="col-md-6">
                        <h1 className="display-4 fw-bold text-dark mb-4">
                           Prenez rendez-vous avec <span style={{ color: "#09636c" }}>confiance</span>
                        </h1>
                        <p className="lead text-muted mb-4">
                           Réservez facilement vos consultations médicales en ligne. Des professionnels de santé à votre
                           service.
                        </p>
                        <div className="d-flex flex-column flex-sm-row gap-3">
                           <Button
                              label="Prendre un rendez-vous"
                              icon="pi pi-calendar"
                              className="p-button-primary p-button-lg border-none"
                              onClick={() => scrollToSection("rendezvous")}
                              style={{ color: "#ffff", background: "#09636c" }}
                           />
                           <Button
                              label="Voir les docteurs"
                              icon="pi pi-users"
                              className="p-button-outlined p-button-lg "
                              onClick={() => scrollToSection("docteurs")}
                              style={{ border: "1px solid #09636c", color: "black" }}
                           />
                        </div>
                     </div>
                     <div className="col-md-6">
                        <Card className="shadow-lg">
                           <div className="p-3  text-white rounded" style={{ color: "#ffff", background: "#09636c" }}>
                              <div className="d-flex align-items-center mb-3">
                                 <div className="p-2 bg-white text-primary rounded-circle me-3">
                                    <i className="pi pi-user" style={{ fontSize: "1.5rem" }}></i>
                                 </div>
                                 <div>
                                    <h5 className="mb-0">Dr. Marie Lambert</h5>
                                    <small>Cardiologue</small>
                                 </div>
                              </div>
                              <div>
                                 <div className="d-flex justify-content-between mb-2">
                                    <span>Disponible aujourd'hui</span>
                                    <span className="fw-bold">14:00 - 18:00</span>
                                 </div>
                                 <div className="progress" style={{ height: "8px" }}>
                                    <div className="progress-bar bg-white" style={{ width: "75%" }}></div>
                                 </div>
                              </div>
                           </div>
                        </Card>
                     </div>
                  </div>
               </div>
            </section>

            {/* Stats Section */}
            <section className="py-5 bg-white">
               <div className="container">
                  <div className="row text-center">
                     <div className="col-6 col-md-3 mb-4">
                        <div className="text-primary fw-bold display-6">500+</div>
                        <div className="text-muted">Docteurs experts</div>
                     </div>
                     <div className="col-6 col-md-3 mb-4">
                        <div className="text-success fw-bold display-6">10K+</div>
                        <div className="text-muted">Patients satisfaits</div>
                     </div>
                     <div className="col-6 col-md-3 mb-4">
                        <div className="text-info fw-bold display-6">24/7</div>
                        <div className="text-muted">Support disponible</div>
                     </div>
                     <div className="col-6 col-md-3 mb-4">
                        <div className="text-warning fw-bold display-6">15min</div>
                        <div className="text-muted">Temps moyen de réponse</div>
                     </div>
                  </div>
               </div>
            </section>

            {/* Services Section */}
            <section id="services" className="py-5 bg-light" style={{ minHeight: "600px" }}>
               <div className="container">
                  <div className="text-center mb-5">
                     <h2 className="display-5 fw-bold text-dark mb-3">Nos Services</h2>
                     <p className="lead text-muted">
                        Une gamme complète de services médicaux pour répondre à tous vos besoins de santé
                     </p>
                  </div>
                  <div className="row">
                     {services.map((service, index) => (
                        <div key={index} className="col-md-4 mb-4">
                           {serviceTemplate(service)}
                        </div>
                     ))}
                  </div>
               </div>
            </section>

            {/* Doctors Section */}
            <section id="docteurs" className="py-5 bg-white" style={{ minHeight: "600px" }}>
               <div className="container">
                  <div className="text-center mb-5">
                     <h2 className="display-5 fw-bold text-dark mb-3">Nos Docteurs Spécialistes</h2>
                     <p className="lead text-muted">Rencontrez notre équipe de professionnels de santé</p>
                  </div>
                  <Carousel
                     value={doctors}
                     numVisible={3}
                     numScroll={1}
                     itemTemplate={doctorTemplate}
                     responsiveOptions={[
                        { breakpoint: "1024px", numVisible: 3, numScroll: 1 },
                        { breakpoint: "768px", numVisible: 2, numScroll: 1 },
                        { breakpoint: "560px", numVisible: 1, numScroll: 1 },
                     ]}
                  />
               </div>
            </section>

            {/* Appointment Section */}
            <section id="rendezvous" className="py-5 text-white" style={{ minHeight: "600px", background: "#09636c" }}>
               <div className="container">
                  <div className="row align-items-center min-vh-75">
                     <div className="col-lg-8 mx-auto">
                        <Card className="shadow-lg shadow-none">
                           <div className="row">
                              <div className="col-md-6 p-4">
                                 <h3 className="fw-bold mb-4 text-dark">Prendre un rendez-vous</h3>
                                 <div className="d-flex flex-column gap-3">
                                    <InputText placeholder="Nom complet" />
                                    <InputText placeholder="Email" />
                                    <Dropdown
                                       value={specialty}
                                       options={specialties}
                                       onChange={(e) => setSpecialty(e.value)}
                                       placeholder="Choisir une spécialité"
                                    />
                                    <Calendar
                                       value={date}
                                       onChange={(e) => setDate(e.value)}
                                       showTime
                                       hourFormat="24"
                                       placeholder="Date et heure"
                                    />
                                    <Button
                                       label="Confirmer le rendez-vous"
                                       icon="pi pi-check"
                                       className="border-none"
                                       style={{ color: "#ffff", background: "#09636c" }}
                                    />
                                 </div>
                              </div>
                              <div className="col-md-6  text-white p-4" style={{ background: "#09636c" }}>
                                 <h4 className="fw-bold mb-4">Pourquoi nous choisir ?</h4>
                                 <ScrollPanel style={{ width: "100%", height: "300px" }}>
                                    <div className="d-flex flex-column gap-3">
                                       {[
                                          "Consultation rapide sous 24h",
                                          "Docteurs vérifiés et certifiés",
                                          "Prix transparents sans surprise",
                                          "Rappels automatiques",
                                          "Ordonnances numériques",
                                          "Support client 24/7",
                                       ].map((item, index) => (
                                          <div key={index} className="d-flex align-items-center">
                                             <i className="pi pi-check-circle me-3"></i>
                                             <span>{item}</span>
                                          </div>
                                       ))}
                                    </div>
                                 </ScrollPanel>
                              </div>
                           </div>
                        </Card>
                     </div>
                  </div>
               </div>
            </section>

            {/* Testimonials */}
            <section className="py-5 bg-light" style={{ minHeight: "500px" }}>
               <div className="container">
                  <div className="text-center mb-5">
                     <h2 className="display-5 fw-bold text-dark mb-3">Ce que disent nos patients</h2>
                  </div>
                  <Carousel
                     value={testimonials}
                     numVisible={2}
                     numScroll={1}
                     itemTemplate={testimonialTemplate}
                     responsiveOptions={[
                        { breakpoint: "1024px", numVisible: 2, numScroll: 1 },
                        { breakpoint: "768px", numVisible: 1, numScroll: 1 },
                     ]}
                  />
               </div>
            </section>

            {/* Footer */}
            <footer id="contact" className="bg-dark text-white py-5">
               <div className="container">
                  <div className="row">
                     <div className="col-md-3 mb-4">
                        <div className="d-flex align-items-center mb-3">
                           <i className="pi pi-heart me-2" style={{ fontSize: "1.5rem", color: "#09636c" }}></i>
                           <span className="fw-bold " style={{ fontSize: "1.5rem", color: "#09636c" }}>
                              Muga app
                           </span>
                        </div>
                        <p className="text-light">Votre plateforme de rendez-vous médicaux en ligne de confiance.</p>
                     </div>
                     <div className="col-md-3 mb-4">
                        <h5 className="fw-bold mb-3">Liens rapides</h5>
                        <div className="d-flex flex-column gap-2">
                           {menuItems.map((item, index) => (
                              <a
                                 key={index}
                                 href={`#${item.label.toLowerCase()}`}
                                 className="text-light text-decoration-none"
                                 onClick={(e) => {
                                    e.preventDefault()
                                    scrollToSection(item.label.toLowerCase())
                                 }}
                              >
                                 {item.label}
                              </a>
                           ))}
                        </div>
                     </div>
                     <div className="col-md-3 mb-4">
                        <h5 className="fw-bold mb-3">Contact</h5>
                        <div className="d-flex flex-column gap-2 text-light">
                           <div>
                              <i className="pi pi-phone me-2"></i> + 257 77 43 24 85
                           </div>
                           <div>
                              <i className="pi pi-envelope me-2"></i>techbridgeafrica@gmail.com
                           </div>
                           <div>
                              <i className="pi pi-map-marker me-2"></i> Bujumbura, Burundi
                           </div>
                        </div>
                     </div>
                     <div className="col-md-3 mb-4">
                        <h5 className="fw-bold mb-3">Newsletter</h5>
                        <div className="d-flex">
                           <InputText placeholder="Votre email" className="flex-grow-1" />
                           <Button
                              icon="pi pi-send"
                              className="p-button-primary border-none"
                              style={{ background: "#09636c" }}
                           />
                        </div>
                     </div>
                  </div>
                  <Divider />
                  <div className="text-center text-light">
                     <p>&copy; 2024 Muga app. Tous droits réservés.</p>
                  </div>
               </div>
            </footer>
         </div>

         {/* Scroll to Top Button */}
         <ScrollTop target="parent" threshold={100} icon="pi pi-arrow-up" className="p-button-primary" />
      </div>
   )
}
