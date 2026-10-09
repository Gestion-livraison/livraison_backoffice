import { useState } from "react"
import { Dialog } from "primereact/dialog"
import { Image } from "primereact/image"
import { Button } from "primereact/button"

export default function DocumentChauffeur({ visible, setVisible, donnee }) {
   const [selectedImage, setSelectedImage] = useState(null)
   const [imageVisible, setImageVisible] = useState(false)

   const documents = [
      {
         key: "FILE_CARTE_IDENTITE",
         label: "Carte Identité",
         icon: "pi pi-id-card",
      },
      {
         key: "FILE_CASIER_JUDICIAIRE",
         label: "Casier Judiciaire",
         icon: "pi pi-shield",
      },
      {
         key: "FILE_IDENTITE_COMPLETE",
         label: "Identité Complète",
         icon: "pi pi-user",
      },
      {
         key: "FILE_PERMIS",
         label: "Permis de conduire",
         icon: "pi pi-car",
      },
   ]

   const openImage = (src) => {
      setSelectedImage(src)
      setImageVisible(true)
   }

   return (
      <>
         {/* Dialog principal */}
         <Dialog
            header="Documents du chauffeur"
            visible={visible}
            style={{ width: "90vw", maxWidth: "800px" }}
            onHide={() => setVisible(false)}
            // className="p-3"
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
         >
            <div className="grid mt-5">
               {documents.map((doc) => (
                  <div key={doc.key} className="col-6 md:col-3 text-center mb-4">
                     <div
                        className="p-3 border-round cursor-pointer hover:surface-100 transition-colors transition-duration-150"
                        onClick={() => openImage(donnee?.chauffeur?.[doc.key])}
                     >
                        <div className="flex justify-content-center mb-2">
                           <i className={`${doc.icon} text-4xl`} style={{ color: "#6366F1" }} />
                        </div>
                        <span className="font-medium text-sm md:text-base">{doc.label}</span>
                     </div>
                  </div>
               ))}
            </div>
         </Dialog>

         {/* Dialog pour l'image */}
         <Dialog
            visible={imageVisible}
            style={{ width: "90vw", maxWidth: "800px" }}
            onHide={() => setImageVisible(false)}
            className="p-0"
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            header={documents.find((d) => donnee?.chauffeur?.[d.key] === selectedImage)?.label || "Document"}
         >
            {selectedImage && (
               <Image src={selectedImage} alt="Document chauffeur" preview width="100%" className="border-round mt-5" />
            )}
         </Dialog>
      </>
   )
}
