import { Dialog } from "primereact/dialog"
import { Image } from "primereact/image"
import { css } from "@emotion/react"

const imageStyles = css`
   width: 100px;
   height: 60px;
   object-fit: contain;
   transition: transform 0.3s ease; /* Animation de transition */

   &:hover {
      transform: scale(1.1); /* Zoom au survol */
   }
`

export default function GestionSortieDocument({ visible, setVisible, fetchmodele, datadone }) {
   return (
      <>
         <Dialog
            visible={visible}
            onHide={() => setVisible(false)}
            header="état Actuel du véhicule"
            style={{ width: "35vw" }}
            draggable={false}
            resizable={false}
            headerClassName="text-white"
            headerStyle={{
               background: "#840410",
            }}
            maximizable
            footerClassName="flex justify-end"
         >
            <div className="d-flex  mt-4 flex-wrap justify-content-center align-items-center gap-2">
               {[
                  datadone?.PHOTO_KILOMETAGE,
                  datadone?.PHOTO_CARBURANT,
                  datadone?.IMAGE_AVANT,
                  datadone?.IMAGE_ARRIERE,
                  datadone?.IMAGE_LATERALE_GAUCHE,
                  datadone?.IMAGE_LATERALE_DROITE,
                  datadone?.IMAGE_TABLEAU_DE_BORD,
                  datadone?.IMAGE_SIEGE_AVANT,
                  datadone?.IMAGE_SIEGE_ARRIERE,
               ].map((src, index) => (
                  <div key={index}>
                     <Image src={src} imageStyle={{ width: "150px", height: "150px" }} preview />
                  </div>
               ))}
            </div>
         </Dialog>
      </>
   )
}
