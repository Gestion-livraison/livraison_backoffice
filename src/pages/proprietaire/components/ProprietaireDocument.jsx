import { Accordion, AccordionTab } from "primereact/accordion"
import { Image } from "primereact/image"
import { useState } from "react"

export default function ProprietaireDocument({ document }) {
   const [activeFolder, setActiveFolder] = useState(null)
   const handleFolderClick = (folderName, e) => {
      // Empêcher la propagation si on clique sur l'image preview
      if (e && e.target.closest(".p-image-preview-container")) {
         return
      }
      setActiveFolder(activeFolder === folderName ? null : folderName)
   }
   return (
      <>
         <Accordion activeIndex={0}>
            {document?.[0]?.type_proprio?.TYPE_PROPRIETAIRE_ID == 2 ? (
               <AccordionTab header="Logo">
                  <div onClick={(e) => handleFolderClick("logo", e)} style={{ cursor: "pointer" }}>
                     {activeFolder === "logo" ? (
                        <>
                           <i className="pi pi-folder-open" style={{ fontSize: "2rem", color: "orange" }}></i>
                           {document?.[0]?.LOGO && (
                              <div>
                                 <Image
                                    src={document[0].LOGO}
                                    alt="Logo"
                                    className="rounded-5 mt-3"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           )}
                        </>
                     ) : (
                        <i className="pi pi-folder" style={{ fontSize: "2rem", color: "orange" }}></i>
                     )}
                  </div>
               </AccordionTab>
            ) : null}

            {document?.[0]?.type_proprio?.TYPE_PROPRIETAIRE_ID == 1 ? (
               <AccordionTab header="CNI">
                  <div onClick={(e) => handleFolderClick("cni", e)} style={{ cursor: "pointer" }}>
                     {activeFolder === "cni" ? (
                        <>
                           <i className="pi pi-folder-open" style={{ fontSize: "2rem", color: "orange" }}></i>
                           {document?.[0]?.FILE_CNI_PASSPORT && (
                              <div>
                                 <Image
                                    src={document[0].FILE_CNI_PASSPORT}
                                    alt="CNI"
                                    className="rounded-5 mt-3"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           )}
                        </>
                     ) : (
                        <i className="pi pi-folder" style={{ fontSize: "2rem", color: "orange" }}></i>
                     )}
                  </div>
               </AccordionTab>
            ) : null}

            {document?.[0]?.type_proprio?.TYPE_PROPRIETAIRE_ID == 1 ? (
               <AccordionTab header="Passport">
                  <div onClick={(e) => handleFolderClick("passport", e)} style={{ cursor: "pointer" }}>
                     {activeFolder === "passport" ? (
                        <>
                           <i className="pi pi-folder-open" style={{ fontSize: "2rem", color: "orange" }}></i>
                           {document?.[0]?.PHOTO_PASSPORT && (
                              <div>
                                 <Image
                                    src={document[0].PHOTO_PASSPORT}
                                    alt="Passport"
                                    className="rounded-5 mt-3"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           )}
                        </>
                     ) : (
                        <i className="pi pi-folder" style={{ fontSize: "2rem", color: "orange" }}></i>
                     )}
                  </div>
               </AccordionTab>
            ) : null}

            {document?.[0]?.type_proprio?.TYPE_PROPRIETAIRE_ID == 2 ? (
               <AccordionTab header="Rc">
                  <div onClick={(e) => handleFolderClick("Rc", e)} style={{ cursor: "pointer" }}>
                     {activeFolder === "Rc" ? (
                        <>
                           <i className="pi pi-folder-open" style={{ fontSize: "2rem", color: "orange" }}></i>
                           {document?.[0]?.FILE_RC && (
                              <div>
                                 <Image
                                    src={document[0].FILE_RC}
                                    alt="Rc"
                                    className="rounded-5 mt-3"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           )}
                        </>
                     ) : (
                        <i className="pi pi-folder" style={{ fontSize: "2rem", color: "orange" }}></i>
                     )}
                  </div>
               </AccordionTab>
            ) : null}

            {document?.[0]?.type_proprio?.TYPE_PROPRIETAIRE_ID == 2 ? (
               <AccordionTab header="NIF">
                  <div onClick={(e) => handleFolderClick("NIF", e)} style={{ cursor: "pointer" }}>
                     {activeFolder === "NIF" ? (
                        <>
                           <i className="pi pi-folder-open" style={{ fontSize: "2rem", color: "orange" }}></i>
                           {document?.[0]?.FILE_NIF && (
                              <div>
                                 <Image
                                    src={document[0].FILE_NIF}
                                    alt="NIF"
                                    className="rounded-5 mt-3"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "40px", height: "40px" }}
                                    style={{ width: "40px", height: "40px" }}
                                    preview
                                 />
                              </div>
                           )}
                        </>
                     ) : (
                        <i className="pi pi-folder" style={{ fontSize: "2rem", color: "orange" }}></i>
                     )}
                  </div>
               </AccordionTab>
            ) : null}
         </Accordion>
      </>
   )
}
