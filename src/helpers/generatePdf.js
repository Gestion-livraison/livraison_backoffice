import EnteteImage from "/images/entete.png";
import FooterImage from "/images/footer.png";
import { PDFDocument, StandardFonts, rgb,degrees } from 'pdf-lib'
import moment from "moment";


export default async function generatePdf(infosClient,resultat,dates,intl,selectedCourse,cmptPmt) {
    try
    {
    // console.log("Courses par mode",resultat);
    // const detailsCourses = resultat.data;
    const nbrCourses = resultat.nbrCourses;
    const sommeCourses = resultat.sommeCourses;
    const course_deduit_somme = resultat.course_deduit_somme;
    // const tarifDetails = resultat.crsByMbParMode
    const zoneBPrix = resultat.zoneB
    const groupCourse = resultat.distinctCoursePerMod
    const showValidation = resultat.fetchValidation?.CODE_CORPO;
    const showMatricule = resultat.fetchValidation?.SOW_MATRICULE;
     
    // Url des images
    const pngUrl = EnteteImage
    const footerImg = FooterImage

    // Chargez l'image depuis l'URL
    const pngImageBytes = await fetch(pngUrl).then((res) => res.arrayBuffer());
    const ftrImageBytes = await fetch(footerImg).then((res) => res.arrayBuffer());

    // Creer un nouveau document PDFDocument
    const pdfDoc = await PDFDocument.create()
    // passer le font en times new roman
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)

    // Intégrez l'image sur la page
    const pngImage = await pdfDoc.embedPng(pngImageBytes);

    // Ajouter une page blanche au document
    let page = pdfDoc.addPage()

    // Trouver la longeur et la largeur de la page
    const { width, height } = page.getSize()
      // Attribuer la position initiale a y
      let yPos = 135;
    // Definir le text
    const text = `${intl.formatMessage({id:"Corp_corporatePageList.prestationS"})}`

    // Trouver la largeur du text avec le font size 
    const textSize = timesRomanFont.widthOfTextAtSize(text, 10)
    // const titreFacture = `${intl.formatMessage({id:"Corp_corporatePageList.factNum"})}`
    // const facture = `${titreFacture}  ${!numFactu ? detail?.numeroFact?.nextNumero.toString().padStart(4, '0') : numFactu?.nextNumero.toString().padStart(4, '0')}`;
    // Trouver la largeur du text avec le font size 
    // const sizeTxtFact = timesRomanFont.widthOfTextAtSize(facture, 20)
    // const exposantSixe =timesRomanFont.widthOfTextAtSize(titreFacture, 20)

    // Calcul de la position x pour centrer le texte
    // const centerXFact = (width - sizeTxtFact) / 2;
    const fctrHeaderBorderColor = rgb(0, 0, 0); // Black
    const fctrBodyColor = rgb(1, 1, 1); // White
    const fctrBodyTextColor = rgb(0, 0, 0); // Black

    // Attribuer la position initiale a y
          // let yPosi = height - 128;
    
          // Attribuer la taille de colonne longeur et largeur
          const fctrCellHeight = 0;
          const fctrCellWidth = intl.locale == 'fr'? width - 155 : width - 175;
          const textPadding = 3; // Ajuster la position du text par rapport au bordure
    
          // Fonction pour dessiner le bordure des colonnes
          const drawBordure = (text, x, y,xTxt, width, height,borderWidth, borderColor, backgroundColor, textColor,size) => {
            page.drawRectangle({
              x,
              y,
              width,
              height,
              color: backgroundColor,
              borderColor,
              borderWidth: borderWidth,
            });
    
            page.drawText(text, {
              x: xTxt,
              y: y + textPadding,
              size: size,
              font: timesRomanFont,
              color: textColor,
            });
          };
          // Afficher la photo
          page.drawImage(pngImage, {
            x: 20,
            y: height - 115,
            width: width - 40,
            height: 110,
          });
          // if (data?.STATUT_NUMERO.toString() === "1") {
          //    // Draw the header with a brown border and white text
          //  drawBordure(facture, 20, height-yPos,centerXFact, width-40, 20,1, fctrHeaderBorderColor, fctrBodyColor, fctrBodyTextColor,20);
          
          //  page.drawText("o", {
          //    x: centerXFact + exposantSixe + 1,
          //    y: height-yPos + 12,
          //    size: 10,
          //    font: timesRomanFont,
          //    color: fctrBodyTextColor,
          //  });
          //  yPos += 25
          // }
           // Calculer la position de x en commencant sur le cote droit
           const xPosition = width - textSize - 20 // You can adjust the offset as needed
    
          //Dessiner le text (Ecrire sur un pdf)
          page.drawText(text, {
            x: xPosition,
            y: height - yPos,
            size: 10,
            font: timesRomanFont,
            color: rgb(0, 0, 0),
          })
          yPos += 15
          let periode;
          if (dates) {
            const [startDate, endDate] = dates;
            if (startDate && endDate) {
              periode = `${intl.formatMessage({id:"Corp_corporatePageList.periode"})} ${intl.formatMessage({id:"Save_facture.du"})} ${moment(startDate).format("DD-MM-YYYY")} ${intl.formatMessage({id:"Save_facture.au"})} ${moment(endDate).format("DD-MM-YYYY")}`
            }
    
            if (startDate && !endDate) {
              periode = `${intl.formatMessage({id:"Corp_corporatePageList.periode"})} ${intl.formatMessage({id:"Save_facture.du"})} ${moment(startDate).format("DD-MM-YYYY")} ${intl.formatMessage({id:"Save_facture.au"})} ${moment().format("DD-MM-YYYY")}`
            }
          } else {
            periode = `${intl.formatMessage({id:"Corp_corporatePageList.periode"})} ${intl.formatMessage({id:"Save_facture.du"})} ${moment().format("DD-MM-YYYY")} ${intl.formatMessage({id:"Save_facture.au"})} ${moment().format("DD-MM-YYYY")}`
          }
    
          // Trouver la largeur du text avec le font size 
          const textSiz = timesRomanFont.widthOfTextAtSize(periode, 10)
    
          // Calculer la position de x en commencant sur le cote droit
          const xPositions = width - textSiz - 20 // You can adjust the offset as needed
    
          // Dessiner le text (Ecrire sur un pdf)
          page.drawText(periode, {
            x: xPositions,
            y: height - yPos,
            size: 10,
            font: timesRomanFont,
            color: rgb(0, 0, 0),
          })

          yPos = height - yPos - 40
    
          //Identification du vendeur
          // page.drawText(`${intl.formatMessage({id:"Corp_corporatePageList.indicateur"})}`, {
          //   x: 20,
          //   y: height - 210,
          //   size: 14,
          //   font: timesRomanFont,
          //   color: rgb(0, 0, 0),
          // })
          // Definition du texte et le retour a la ligne \n
          // const duVendeur = `${intl.formatMessage({id:"Corp_corporatePageList.nom_prenom"})}\n${intl.formatMessage({id:"Corp_corporatePageList.nif"})}\n${intl.formatMessage({id:"Corp_corporatePageList.registreCommerce"})}\n${intl.formatMessage({id:"Corp_corporatePageList.bp"})}\n${intl.formatMessage({id:"Corp_corporatePageList.commune"})}\n${intl.formatMessage({id:"Corp_corporatePageList.tva"})}`;
    
          // Retourner le texte dans la ligne
          // const lines = duVendeur.split('\n');
    
          // Attribuer la position initiale a y
          // let yVendPos = height - 230
    
          // Dessiner chaque ligne du text(en pdf)
          // lines.forEach((line) => {
          //   page.drawText(line, {
          //     x: 20, // Ajuste la marge de gauche vers la droite
          //     y: yVendPos,
          //     size: 10,
          //     font: timesRomanFont,
          //     color: rgb(0, 0, 0),
          //     // color: rgb(0, 0.53, 0.71),
          //   });
    
          //   // Move the y position up for the next line
          //   yVendPos -= 20; // Ajuster les interligne(Espace entre le ligne)
          // });
    
          // suite identification du vendeur
          // const duVendeurSuite = `${intl.formatMessage({id:"Corp_corporatePageList.secteurActivite"})}\n${intl.formatMessage({id:"Corp_corporatePageList.centreFiscal"})}\n${intl.formatMessage({id:"Corp_corporatePageList.tel"})}\n${intl.formatMessage({id:"Corp_corporatePageList.boulevard"})}\n${intl.formatMessage({id:"Corp_corporatePageList.no"})}`;
    
          // Retourner le texte dans la ligne
          // const linesSuite = duVendeurSuite.split('\n');
    
          // Attribuer la position initiale a y
          // let yVendPosSuite = height - 248
    
          // Dessiner chaque ligne du text(en pdf)
          // linesSuite.forEach((line) => {
          //   page.drawText(line, {
          //     x: 250, // Ajuste la marge de gauche vers la droite
          //     y: yVendPosSuite,
          //     size: 10,
          //     font: timesRomanFont,
          //     color: rgb(0, 0, 0),
          //     // color: rgb(0, 0.53, 0.71),
          //   });
    
          //   // Move the y position up for the next line
          //   yVendPosSuite -= 20; // Ajuster les interligne(Espace entre le ligne)
          // });
    
          //Identification du client
          // page.drawText(`${intl.formatMessage({id:"Corp_corporatePageList.indicateurClient"})}`, {
          //   x: 20,
          //   y: height - 370,
          //   size: 14,
          //   font: timesRomanFont,
          //   color: rgb(0, 0, 0),
          // })
          // Definition du texte et le retour a la ligne \n
          // const duClient = `${intl.formatMessage({id:"Corp_corporatePageList.cli_nom_prenom"})} ${infosClient?.NOM ? infosClient?.NOM : ""}\n${intl.formatMessage({id:"Corp_corporatePageList.nifCli"})} ${infosClient?.NIF_RC ? infosClient?.NIF_RC : ""}\n${intl.formatMessage({id:"Corp_corporatePageList.registreCli"})}\n${intl.formatMessage({id:"Corp_corporatePageList.bp"})}`;
    
          // Retourner le texte dans la ligne
          // const lignes = duClient.split('\n');
    
          // Attribuer la position initiale a y
          // let yClientPos = height - 390
    
          // Dessiner chaque ligne du text(en pdf)
          // lignes.forEach((line) => {
          //   page.drawText(line, {
          //     x: 20, // Ajuste la marge de gauche vers la droite
          //     y: yClientPos,
          //     size: 10,
          //     font: timesRomanFont,
          //     color: rgb(0, 0, 0),
          //     // color: rgb(0, 0.53, 0.71),
          //   });
    
          //   // Ajouter la position de y pour la ligne suivante
          //   yClientPos -= 20; // Ajuster les interligne(Espace entre le ligne)
          // });
    
          // const duClientSuite = `${intl.formatMessage({id:"Corp_corporatePageList.sectActivite"})} ${infosClient?.NOM ? infosClient?.NOM : ""}\n${intl.formatMessage({id:"Corp_corporatePageList.cFiscal"})} ${infosClient?.NIF_RC ? infosClient?.NIF_RC : ""}\n${intl.formatMessage({id:"Corp_corporatePageList.phone"})} ${infosClient?.TELEPHONE ? infosClient?.TELEPHONE : ""}`;
    
          // Retourner le texte dans la ligne
          // const lignesSuite = duClientSuite.split('\n');
    
          // Attribuer la position initiale a y
          // let yClientPosSuite = height - 411
    
          // Dessiner chaque ligne du text(en pdf)
          // lignesSuite.forEach((line) => {
          //   page.drawText(line, {
          //     x: 250, // Ajuste la marge de gauche vers la droite
          //     y: yClientPosSuite,
          //     size: 10,
          //     font: timesRomanFont,
          //     color: rgb(0, 0, 0),
          //     // color: rgb(0, 0.53, 0.71),
          //   });
    
            // Ajouter la position de y pour la ligne suivante
          //   yClientPosSuite -= 20; // Ajuster les interligne(Espace entre le ligne)
          // });
          
          // Bon de commande numero :
          // if (data?.NUMERO_BON_COMMANDE) {
          //   const cmdNum = `${intl.formatMessage({id:"Save_facture.cmd"})}: ${data?.NUMERO_BON_COMMANDE}`

          // page.drawText(`${intl.formatMessage({id:"Save_facture.numBonDe"})}`, {
          //   x: 20,
          //   y: height - 195,
          //   size: 12,
          //   font: timesRomanFont,
          //   color: rgb(0, 0, 0),
          // })
          // page.drawText(cmdNum, {
          //   x: 20,
          //   y: height - 210,
          //   size: 12,
          //   font: timesRomanFont,
          //   color: rgb(0, 0, 0),
          // })
          // yPos = height - 255
          // }else yPos = height - 195

        // const pvtHTVA = sommeCourses?.somme - course_deduit_somme.crs_deduit_sme + infosClient?.FRAIS_MENSUEL ;
        // let tva = pvtHTVA*18/100;
        // let totalTvac = pvtHTVA + tva;
        // // let somme=detail?.detailsCourses?.MONTANT_KM + detail?.detailsCourses?.MONTANT_MINUTE + detail?.detailsCourses?.MONTANT_BASE + detail?.detailsCourses?.MONTANT_BASE + detail?.detailsCourses?.MONTANT_ATTENTE + sommeCourses?.somme +detail?.detailsCourses?.COMISSION_RATE + pvtHTVA + tva + totalTvac;
        // tva=tva.toFixed(2);
        // totalTvac=totalTvac.toFixed(2)
        // somme = somme.toFixed(2)
        // const totPparKm = resultat.distanceP!=0 ? resultat.distanceP * detail?.detailsCourses?.MONTANT_KM : detail?.detailsCourses?.MONTANT_KM
        // const totPparMin = resultat.dureeP !=0 ?resultat.dureeP*detail?.detailsCourses?.MONTANT_MINUTE:detail?.detailsCourses?.MONTANT_MINUTE
        // const totPdureeA = resultat.dureeAttendue !=0 ? resultat.dureeAttendue*detail?.detailsCourses?.MONTANT_ATTENTE:detail?.detailsCourses?.MONTANT_ATTENTE;
        

          // Set colors
          const headerBorderColor = rgb(0.35, 0.15, 0.20); // Brown
          const bodyBorderColor = rgb(1, 1, 1); // White
          const bodyColor = rgb(0.87, 0.87, 0.87);
          const headerFooterTextColor = rgb(1, 1, 1); // White
          const bodyTextColor = rgb(0, 0, 0); // Black
          // Attribuer la taille de colonne longeur et largeur
          let cellHeight = 20;
          let spaceTarif = cellHeight
          let cellWidths = 0;
          let xPosit = 230;
          // if (displayByMode.toString() === "1") {
          //   cellWidths = [(width - 30) * 0.18, (width - 30) * 0.13, (width - 30) * 0.30];
          // } else {
            cellWidths = [(width - 40) / 3, (width - 40) / 3, (width - 40) / 3];
          // }
          const cellWidth = [(width - 30) * 0.37, (width - 30) * 0.18,(width - 30) * 0.13, (width - 30) * 0.12, (width - 30) * 0.18];
          const textOffset = 5; // Ajuster la position du text par rapport au bordure
    
          // Fonction pour dessiner le bordure des colonnes
          const drawBorderedCell = (text, x, y, width, height, borderColor, backgroundColor, textColor, columnIndex,fontSize) => {
            page.drawRectangle({
              x,
              y,
              width,
              height,
              color: backgroundColor,
              borderColor,
              borderWidth: 1,
            });
    
            const textOptions = {
              font: timesRomanFont,
              size: fontSize,
            };
          
            const textWidth = timesRomanFont.widthOfTextAtSize(text, fontSize);
            let textX;
          
            if (columnIndex === 0) {
              textX = x + textOffset; // Aligner la première colonne à gauche
            } else {
              textX = x + width - textWidth - textOffset; // Aligner les autres colonnes à droite
            }
          
            page.drawText(text, {
              x: textX,
              y: y + textOffset,
              ...textOptions,
              color: textColor,
            });
          };
          const margin = 40; // Marge en bas de la page
            // Attribuer la taille de colonne longeur et largeur
            let secCellHeight = 20;
            let spaceTrajet = secCellHeight;
            // const secCellWidth = (secLargeur - 30) / 7;
            const secTextOffsetx = 3; // Ajuster la position du text par rapport au bordure
            const secTextOffset = 4;
            const secTextOffsetHead = 6
            //Variable pour certaine controle lors du dessin du tableau
            let initialePos, testSuite = 1,matricYPos,countLine=0,countLine_=0, interligne =0, moreMarge = 0;
            let qteYPos,puYPos,pTYPos
            // Fonction pour obtenir des valeurs imbriquées en utilisant la notation pointée
           function getFieldByDotNotation(obj, field) {
            const keys = field.split('.');
            let value = obj;
    
            for (const key of keys) {
              if (value === null || value === undefined) {
                break;
              }
              value = value[key];
            }
    
            return value;
          }
            // Fonction pour dessiner le bordure des colonnes
            // const drawSecBorderedCell = (text, x, y, width, height, borderColor, backgroundColor, textColor, fontSize, columnIndex,pageActuelle,alineLeft,secTextOffset) => {
            //   // Ajuster les coordonnées y pour que l'augmentation de la largeur se fasse vers le bas
            //   const adjustedY = y - (height - secTextOffset);
            //   pageActuelle.drawRectangle({
            //     x,
            //     y: adjustedY,
            //     width,
            //     height,
            //     borderColor,
            //     borderWidth: 1,
            //     color: backgroundColor,
            //   });
            
            //   let textX;
            //   let textY; // Nouvelle variable pour ajuster la position du texte en fonction de la hauteur
            //   let vrai = 0 // Pour voir si je doit aligner le text a droite
            
            //   if (columnIndex === 9) {
            //     const textWidth = timesRomanFont.widthOfTextAtSize(text || "", fontSize);
            //     textX = x + width - textWidth - secTextOffsetx; // Aligner les autres colonnes à droite
            //   }
              
            //   if (alineLeft === true && columnIndex === 2 || alineLeft === true && columnIndex === 3 || alineLeft === true && columnIndex === 4) {
            //     const textWidth = timesRomanFont.widthOfTextAtSize(text || "", fontSize);
            //     textX = x + width - textWidth - secTextOffsetx; // Aligner les autres colonnes à droite
            //     vrai = 1
            //   }else{
            //     vrai = 0
            //   }
              
            //   // Vérifier si le texte n'est pas undefined ou null avant d'appeler split
            //   if (text !== undefined && text !== null) {
            //     const lines = text.split('\n');
            
            //     lines.forEach((line, index) => {
            //       // Interligne
            //       const lineHeight = fontSize * 1.1;
                  
            //       // Ajuster la position du texte en fonction de la hauteur
            //       textY = y - secTextOffset - lineHeight * index;
            
            //       pageActuelle.drawText(line, {
            //         x: columnIndex === 9 || vrai === 1 ? textX : x + secTextOffsetx,
            //         y: textY,
            //         size: fontSize,
            //         font: timesRomanFont,
            //         color: textColor
            //       });
            //     });
            //   }
            // };

             // Fonction pour dessiner le bordure des colonnes
             const drawSecBorderedCellPaysage = (text, x, y, width, height, borderColor, backgroundColor, textColor, fontSize, columnIndex,pageActuelle,alineLeft,secTextOffset) => {
              // Ajuster les coordonnées x pour que l'augmentation de la hauteur se fasse vers le bas
              const adjustedX = x + (height - secTextOffset);
              pageActuelle.drawRectangle({
                x : adjustedX,
                y,
                width,
                height,
                borderColor,
                borderWidth: 1,
                color: backgroundColor,
                rotate:degrees(90)
              });
            
              let textX;
              let textY; // Nouvelle variable pour ajuster la position du texte en fonction de la hauteur
              let vrai = 0 // Pour voir si je doit aligner le text a droite
            
              if (columnIndex === 8) {
                const textWidth = timesRomanFont.widthOfTextAtSize(text || "", fontSize);
                textX = y + width - textWidth - secTextOffsetx; // Aligner les autres colonnes à droite
              }
              
              if (alineLeft === true && columnIndex === 2 || alineLeft === true && columnIndex === 3 || alineLeft === true && columnIndex === 4) {
                const textWidth = timesRomanFont.widthOfTextAtSize(text || "", fontSize);
                textX = y + width - textWidth - secTextOffsetx; // Aligner les autres colonnes à droite
                vrai = 1
              }else{
                vrai = 0
              }
              
              // Vérifier si le texte n'est pas undefined ou null avant d'appeler split
              if (text !== undefined && text !== null) {
                const lines = text.split('\n');
            
                lines.forEach((line, index) => {
                  // Interligne
                  const lineHeight = fontSize * 1.1;
                  
                  // Ajuster la position du texte en fonction de la hauteur
                  textY = x + secTextOffset + lineHeight * index;
            
                  pageActuelle.drawText(line, {
                    x: textY,
                    y: columnIndex === 8 || vrai === 1 ? textX : y + secTextOffsetx,
                    size: fontSize,
                    font: timesRomanFont,
                    color: textColor,
                    rotate:degrees(90)
                  });
                });
              }
            };

            function truncateTextByCharCountAdrs(text, maxCharCount) {
              if (text.length <= maxCharCount) {
                return text; // Le texte est déjà assez court, pas besoin de le tronquer
              }
              const truncatedText = text.substring(0, maxCharCount); // Tronquer le texte à la longueur maximale

              if (truncatedText.length <= 0) {
                return ""; // Si la colonne est trop étroite pour afficher au moins une partie du texte, retourner une chaîne vide
              }

              const remainingText = text.substring(maxCharCount).trimStart();
              countLine += 1;
              return (
                truncatedText +
                "\n" +
                truncateTextByCharCountAdrs(remainingText, maxCharCount)
              );
            }

      //       if (displayByMode.toString() === "1") 
      //         {//Afficher les detail da la facture
      //     const headerLabel = [`${intl.formatMessage({id:"generatePdf.mode"})}`,`${intl.formatMessage({id:"generatePdf.libelle"})}`,`${intl.formatMessage({id:"Corp_corporatePageList.tableQte"})}`,`${intl.formatMessage({id:"generatePdf.prixU"})}`,`${intl.formatMessage({id:"DetailCourse.prixtotal"})}`]
      //     // Draw the header with a brown border and white text
      //     let xP = 20
      //     headerLabel.forEach((header, index) => {
      //       drawSecBorderedCell(header, xP, yPos, cellWidth[index], cellHeight, bodyBorderColor, headerBorderColor, headerFooterTextColor,12,index,page,true,secTextOffsetHead);
      //      xP += cellWidth[index]
      //     });
      // // Specify the fields to display in each cell, including the element number
      // const cellToDisplay = ["mode", "lastModeConfig", "quantite", "pu", "pTotal"];
      // let allNbrTB =0,allNbrTBTot =0,allNbrPKm =0,allNbrPKmTot =0,allNbrPpMin=0,allNbrPpMinTot=0,allNbrRetard=0,allNbrRetardTot=0,allNbrMajoration=0,allNbrMajorationTot=0,allNbrPromo=0,allNbrPromoVal = 0,totalByMode=0,generalTotal =0
      //     // Draw the body of the table with a black border and white text
      //     for (let i = 0; i < tarifDetails.length; i++) {
      //       const mode = tarifDetails[i];
      //       const crsByMode = getFieldByDotNotation(mode, "courses") || {};
      //       // const nbrCrs = crsByMode.length
      //       if (Object.keys(crsByMode).length !== 0) {
      //         let xEmplacement = 20;
      //         yPos -= spaceTarif + 5
      //         // Vérifier si l'espace restant sur la page est suffisant pour afficher une ligne complète
      //         if (yPos < margin + 100 + 5 && i !== tarifDetails.length - 2) {
      //           // Ajouter une nouvelle page
      //           page = pdfDoc.addPage();
      //           yPos = page.getSize().height - 80;
      //         }
      //         // initialePos = ySecPos;
      //         cellToDisplay.forEach((field, index) => {
      //           let cellValues;
      //           const maxCharCount = Math.floor(cellWidth[index] / 4); // Estimation approximative de la longueur du texte en fonction de la largeur de la colonne
      //           if (field === "mode") {
      //             countLine_=0
      //             countLine=0
      //             const nomMode = getFieldByDotNotation(mode, "corporateName") || '-';
      //             const dest_ = truncateTextByCharCountAdrs(nomMode,maxCharCount)
      //             countLine_ = countLine_ + countLine
      //             cellHeight=20
      //             for (let index = 0; index < countLine_; index++) {
      //               cellHeight +=6
      //             }
      //             spaceTarif = cellHeight
      //           }else{
      //             cellHeight=20
      //           }
      //           // Check if the field is for the element number
      //          if (field === "mode") {
      //             const modeName = getFieldByDotNotation(mode, "corporateName") || '';
      //             cellValues = modeName;
      //             cellValues = truncateTextByCharCountAdrs(cellValues, maxCharCount)
      //           } else if (field === "lastModeConfig") {
      //             qteYPos=yPos
      //             puYPos=yPos
      //             pTYPos=yPos
      //             const mbGroup = getFieldByDotNotation(mode, "courses") || {};
      //             const isFixed = getFieldByDotNotation(mode, "IS_FIXED") || 0;
      //             if (isFixed === 1) {
      //             const mb = getFieldByDotNotation(mode, "MONTANT_FIXED") || "";
      //             const configModeTB = `${intl.formatMessage({id:"generatePdf.tBase"})} (${mb.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")})`;
      //             cellValues = truncateTextByCharCountAdrs(configModeTB,maxCharCount);
      //             drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             yPos -= cellHeight
      //             } else {
      //               for (const montantBase in mbGroup) {
      //               const configModeTB = `${intl.formatMessage({id:"generatePdf.tBase"})} (${montantBase.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")})`;
      //               cellValues = truncateTextByCharCountAdrs(configModeTB,maxCharCount);
      //               drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //               yPos -= cellHeight
      //                 // console.log('Montant Base:', montantBase);
      //                 // console.log('Nombre de courses:', group.courses[montantBase].length);
      //               }
      //             }
      //             const configModePKm = `${intl.formatMessage({id:"generatePdf.tKm"})}`;
      //             cellValues = truncateTextByCharCountAdrs(configModePKm,maxCharCount);
      //             drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             yPos -= cellHeight
      //             const configModePMin = `${intl.formatMessage({id:"generatePdf.tMin"})}`;
      //             cellValues = truncateTextByCharCountAdrs(configModePMin,maxCharCount);
      //             drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             yPos -= cellHeight
      //             const configModeRetard = `${intl.formatMessage({id:"generatePdf.ratard"})}`;
      //             cellValues = truncateTextByCharCountAdrs(configModeRetard,maxCharCount);
      //             drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             yPos -= cellHeight
      //             const configModeMajoration = `Majoration`;
      //             cellValues = truncateTextByCharCountAdrs(configModeMajoration,maxCharCount);
      //             drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             yPos -= cellHeight
      //             const configModePromotion = `Promotion`;
      //             cellValues = truncateTextByCharCountAdrs(configModePromotion,maxCharCount);
      //             drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             yPos -= cellHeight
      //             const configModeTotal = `Total`;
      //             cellValues = truncateTextByCharCountAdrs(configModeTotal,maxCharCount);
                  
      //           }
      //           else if (field === "quantite") {
      //             let nbreCrsTot =0
      //             const mbGroup = getFieldByDotNotation(mode, "courses") || {};
      //             for (const montantBase in mbGroup) {
      //             cellValues = mbGroup[montantBase].length.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ");
      //             drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //             qteYPos -= cellHeight
      //             allNbrTB += mbGroup[montantBase].length
      //             nbreCrsTot += mbGroup[montantBase].length
      //             }
      //             // const crsParMode = getFieldByDotNotation(mode, "courseByMode") || [];
      //             // const nbreCrs = crsParMode.length
      //             // allNbrTB += nbreCrs
      //           //  cellValues = nbreCrs.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")
      //           //  drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true);
      //           //  qteYPos-= cellHeight
      //            const kmParcouru = getFieldByDotNotation(mode, "kmByMode") || 0;
      //            allNbrPKm += kmParcouru
      //            cellValues = kmParcouru ? `${kmParcouru.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} km` : "0"
      //            drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            qteYPos-= cellHeight
      //            const dureeCrs = getFieldByDotNotation(mode, "minByMode") || 0;
      //            allNbrPpMin += dureeCrs
      //            cellValues = dureeCrs ? `${dureeCrs.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} min` : "0"
      //            drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            qteYPos-= cellHeight
      //            const retardCrs = getFieldByDotNotation(mode, "minRetard") || 0;
      //            allNbrRetard += retardCrs
      //            cellValues = retardCrs ? `${retardCrs.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} min` : "0"
      //            drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            qteYPos-= cellHeight
      //            const majoratCrsNbr = getFieldByDotNotation(mode, "nbrCrsMaj") || 0;
      //            allNbrMajoration += majoratCrsNbr
      //            cellValues = majoratCrsNbr ? `${majoratCrsNbr.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}` : "0"
      //            drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            qteYPos-= cellHeight
      //            const CrsNbrPromo = getFieldByDotNotation(mode, "nbrCrsPromo") || 0;
      //            allNbrPromo += CrsNbrPromo
      //            cellValues = CrsNbrPromo ? `${CrsNbrPromo.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}` : "0"
      //            drawSecBorderedCell(cellValues, xEmplacement, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            qteYPos-= cellHeight
      //            cellValues =  nbreCrsTot.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")
      //           } else if (field === "pu") {
      //             const isFixed = getFieldByDotNotation(mode, "IS_FIXED") || 0;
      //             let puMB = 0
      //             if (isFixed == 1) {
      //               puMB = getFieldByDotNotation(mode, "MONTANT_FIXED") || "";
      //               cellValues = puMB ? puMB.toString().replace(/\B(?=(\d{3})+(?!\d))/g," "):"0"
      //              drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //              puYPos-=secCellHeight
      //             }else{
      //               puMB = getFieldByDotNotation(mode, "courses") || {};
      //             for (const montantBase in puMB) {
      //              cellValues = montantBase ? montantBase.toString().replace(/\B(?=(\d{3})+(?!\d))/g," "):"0"
      //              drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //              puYPos-=secCellHeight
      //             }
      //             }
      //            const mtKm = getFieldByDotNotation(mode, "MONTANT_KM") || "";
      //             cellValues = mtKm ? mtKm.toString().replace(/\B(?=(\d{3})+(?!\d))/g," "):"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            puYPos-=secCellHeight
      //            const mtParMin = getFieldByDotNotation(mode, "MONTANT_MINUTE") || "";
      //            cellValues = mtParMin ? mtParMin.toString().replace(/\B(?=(\d{3})+(?!\d))/g," "):"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            puYPos-=secCellHeight
      //            const mtParRetard = getFieldByDotNotation(mode, "MONTANT_ATTENTE") || "";
      //            cellValues = mtParRetard ? mtParRetard.toString().replace(/\B(?=(\d{3})+(?!\d))/g," "):"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            puYPos-=secCellHeight
      //            cellValues = "-"
      //            drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            puYPos-=secCellHeight
      //            cellValues = "-"
      //            drawSecBorderedCell(cellValues, xEmplacement, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            puYPos-=secCellHeight
      //            cellValues = ""
      //           }else if (field === "pTotal") {
      //             const isFixed = getFieldByDotNotation(mode, "IS_FIXED") || 0;
      //             const mtIsFixed = getFieldByDotNotation(mode, "MONTANT_FIXED") || 0;
      //             // const nbrC = getFieldByDotNotation(mode, "courseByMode") || [];
      //             const mbase = getFieldByDotNotation(mode, "courses") || {};
      //             let total =0
      //             if (isFixed == 1) {
      //               total = Object.keys(mbase).length * mtIsFixed
      //               cellValues = total ? `${parseInt(total).toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //                 drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //                 pTYPos-=secCellHeight
      //             }else{
      //               for (const montantBase in mbase) {
      //                 const tot = mbase[montantBase].length * montantBase
      //                 cellValues = tot ? `${parseInt(tot).toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //                 drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //                 pTYPos-=secCellHeight
      //                 total += tot
      //                }
      //             }
      //             total = parseInt(total)
      //             allNbrTBTot += total 
      //             totalByMode += total
      //           //   cellValues = total ? `${total.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //           //   drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true);
      //           //  pTYPos-=secCellHeight
      //            const qteKm = getFieldByDotNotation(mode, "kmByMode");
      //             const mParKm = getFieldByDotNotation(mode, "MONTANT_KM") || 0;
      //             let totalKm = qteKm * mParKm || 0
      //             totalKm = parseInt(totalKm)
      //             allNbrPKmTot += totalKm
      //             totalByMode += totalKm
      //             cellValues = totalKm ? `${totalKm.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            pTYPos-=secCellHeight
      //            const qtemin = getFieldByDotNotation(mode, "minByMode");
      //             const mParMin = getFieldByDotNotation(mode, "MONTANT_MINUTE") || 0;
      //             let totalMin = qtemin * mParMin || 0
      //             totalMin = parseInt(totalMin)
      //             allNbrPpMinTot += totalMin
      //             totalByMode += totalMin
      //             cellValues = totalMin ? `${totalMin.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            pTYPos-=secCellHeight
      //            const qteminRetard = getFieldByDotNotation(mode, "minRetard");
      //             const mParMinRetard = getFieldByDotNotation(mode, "MONTANT_ATTENTE") || 0;
      //             let totalMRetard = qteminRetard * mParMinRetard || 0
      //             totalMRetard = parseInt(totalMRetard)
      //             allNbrRetardTot += totalMRetard
      //             totalByMode +=totalMRetard
      //             cellValues = totalMRetard ? `${totalMRetard.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            pTYPos-=secCellHeight
      //            let margeVal = getFieldByDotNotation(mode, "majoration") || 0;
      //            margeVal = parseInt(margeVal)
      //            allNbrMajorationTot += margeVal
      //            totalByMode += margeVal
      //            cellValues = margeVal ? `${margeVal.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            pTYPos-=secCellHeight
      //            let promoVal = getFieldByDotNotation(mode, "promotionMt") || 0;
      //            promoVal=parseInt(promoVal)
      //            allNbrPromoVal += promoVal
      //            totalByMode -=promoVal
      //            cellValues = promoVal ? `${promoVal.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //            drawSecBorderedCell(cellValues, xEmplacement, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //            pTYPos-=secCellHeight
      //            totalByMode = parseInt(totalByMode)
      //            cellValues = totalByMode ? `${totalByMode.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //            totalByMode = 0
      //           } else {
      //             cellValues = getFieldByDotNotation(mode, field);
      
      //             if (cellValues === null || cellValues === undefined) {
      //               cellValues = '';
      //             } else if (typeof cellValues === 'number') {
      //               cellValues = cellValues.toString();
      //             } 
      //           }
      //             const borderColor = bodyBorderColor;
      //             const backgroundColor = bodyColor;
      //             const textColor = bodyTextColor;
                  
      //               drawSecBorderedCell(cellValues, xEmplacement, yPos, cellWidth[index], cellHeight, borderColor, backgroundColor, textColor, 9,index,page,true,secTextOffset);
                 
      //             xEmplacement += cellWidth[index]; // Ajuster la position pour la prochaine colonne
      //         });
      //       }
            
      //     }

      //     xP = 20
      //     yPos -= cellHeight + 5
      //     if (yPos < margin + 130 + 5) {
      //       // Ajouter une nouvelle page
      //       page = pdfDoc.addPage();
      //       yPos = page.getSize().height - 80;
      //     }
      //     // Pour dessiner total general
      //     cellToDisplay.forEach((field, index) => {
      //       let cellValues;
      //       const maxCharCount = Math.floor(cellWidth[index] / 4); // Estimation approximative de la longueur du texte en fonction de la largeur de la colonne
         
      //       // Check if the field is for the element number
      //      if (field === "mode") {
      //         cellValues = `${intl.formatMessage({id:"generatePdf.tGlobal"})}`;
      //         cellValues = truncateTextByCharCountAdrs(cellValues, maxCharCount)
      //       } else if (field === "lastModeConfig") {
      //         qteYPos=yPos
      //         puYPos=yPos
      //         pTYPos=yPos
      //         const configModeTB = `${intl.formatMessage({id:"generatePdf.tBase"})}`;
      //         cellValues = truncateTextByCharCountAdrs(configModeTB,maxCharCount);
      //         drawSecBorderedCell(cellValues, xP, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //         yPos -= cellHeight
      //         const configModePKm = `${intl.formatMessage({id:"generatePdf.tKm"})}`;
      //         cellValues = truncateTextByCharCountAdrs(configModePKm,maxCharCount);
      //         drawSecBorderedCell(cellValues, xP, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //         yPos -= cellHeight
      //         const configModePMin = `${intl.formatMessage({id:"generatePdf.tMin"})}`;
      //         cellValues = truncateTextByCharCountAdrs(configModePMin,maxCharCount);
      //         drawSecBorderedCell(cellValues, xP, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //         yPos -= cellHeight
      //         const configModeRetard = `${intl.formatMessage({id:"generatePdf.ratard"})}`;
      //         cellValues = truncateTextByCharCountAdrs(configModeRetard,maxCharCount);
      //         drawSecBorderedCell(cellValues, xP, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //         yPos -= cellHeight
      //         const configModeMajoration = `Majoration`;
      //         cellValues = truncateTextByCharCountAdrs(configModeMajoration,maxCharCount);
      //         drawSecBorderedCell(cellValues, xP, yPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //         yPos -= cellHeight
      //         const configModePromotion = `Promotion`;
      //         cellValues = truncateTextByCharCountAdrs(configModePromotion,maxCharCount);
      //       }
      //       else if (field === "quantite") {
      //         const crsParMode = allNbrTB;
      //        cellValues = crsParMode.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")
      //        drawSecBorderedCell(cellValues, xP, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        qteYPos-= cellHeight
      //        cellValues = allNbrPKm ? `${allNbrPKm.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} km` : "0"
      //        drawSecBorderedCell(cellValues, xP, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        qteYPos-= cellHeight
      //        cellValues = allNbrPpMin ? `${allNbrPpMin.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} min` : "0"
      //        drawSecBorderedCell(cellValues, xP, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        qteYPos-= cellHeight
      //        cellValues = allNbrRetard ? `${allNbrRetard.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} min` : "0"
      //        drawSecBorderedCell(cellValues, xP, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        qteYPos-= cellHeight
      //        cellValues = allNbrMajoration ? `${allNbrMajoration.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}` : "0"
      //        drawSecBorderedCell(cellValues, xP, qteYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        qteYPos-= cellHeight
      //        cellValues = allNbrPromo ? `${allNbrPromo.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}` : "0"
      //       } else if (field === "pu") {
      //         cellValues = "-"
      //        drawSecBorderedCell(cellValues, xP, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        puYPos-=secCellHeight
      //         cellValues = "-"
      //        drawSecBorderedCell(cellValues, xP, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        puYPos-=secCellHeight
      //        cellValues = "-"
      //        drawSecBorderedCell(cellValues, xP, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        puYPos-=secCellHeight
      //        cellValues = "-"
      //        drawSecBorderedCell(cellValues, xP, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        puYPos-=secCellHeight
      //        cellValues = "-"
      //        drawSecBorderedCell(cellValues, xP, puYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        puYPos-=secCellHeight
      //        cellValues = "-"
      //       }else if (field === "pTotal") {
      //         generalTotal += allNbrTBTot
      //         cellValues = allNbrTBTot ? `${allNbrTBTot.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //         drawSecBorderedCell(cellValues, xP, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        pTYPos-=secCellHeight
      //        generalTotal +=allNbrPKmTot
      //         cellValues = allNbrPKmTot ? `${allNbrPKmTot.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //        drawSecBorderedCell(cellValues, xP, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        pTYPos-=secCellHeight
      //        generalTotal += allNbrPpMinTot
      //         cellValues = allNbrPpMinTot ? `${allNbrPpMinTot.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //        drawSecBorderedCell(cellValues, xP, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        pTYPos-=secCellHeight
      //        generalTotal +=allNbrRetardTot
      //        cellValues = allNbrRetardTot ? `${allNbrRetardTot.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //        drawSecBorderedCell(cellValues, xP, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        pTYPos-=secCellHeight
      //        generalTotal +=allNbrMajorationTot
      //        cellValues = allNbrMajorationTot ? `${allNbrMajorationTot.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
      //        drawSecBorderedCell(cellValues, xP, pTYPos, cellWidth[index], cellHeight, bodyBorderColor, bodyColor, bodyTextColor, 9,index,page,true,secTextOffset);
      //        pTYPos-=secCellHeight
      //        generalTotal -=allNbrPromoVal
      //        cellValues = allNbrPromoVal ? `${allNbrPromoVal.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`:"0"
            
      //       } else {
      //         cellValues = getFieldByDotNotation(mode, field);
  
      //         if (cellValues === null || cellValues === undefined) {
      //           cellValues = '';
      //         } else if (typeof cellValues === 'number') {
      //           cellValues = cellValues.toString();
      //         } 
      //       }
      //         const borderColor = bodyBorderColor;
      //         const backgroundColor = bodyColor;
      //         const textColor = bodyTextColor;
              
      //           drawSecBorderedCell(cellValues, xP, yPos, cellWidth[index], cellHeight, borderColor, backgroundColor, textColor, 9,index,page,true,secTextOffset);
             
      //           xP += cellWidth[index]; // Ajuster la position pour la prochaine colonne
      //     });
      //     // Pour dessiner le footer
      //     // const footerLabel = [`${intl.formatMessage({id:"generatePdf.totNet"})}`,``,``,``,`${generalTotal.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF`]
      //     // // Draw the header with a brown border and white text
      //     // xP = 20
      //     // yPos -= cellHeight + 5
      //     // footerLabel.forEach((footer, index) => {
      //     //   drawSecBorderedCell(footer, xP, yPos, cellWidth[index], cellHeight, headerBorderColor, headerBorderColor, headerFooterTextColor,12,index,page,true);
      //     //  xP += cellWidth[index]
      //     // });
      //     yPos -= cellHeight + 20;

      //     // // Voir s'il faut aller sur une nouvelle page
      //     if (yPos < margin + 140 + 5) {
      //       // Ajouter une nouvelle page
      //       page = pdfDoc.addPage();
      //       yPos = page.getSize().height - 80;
      //     }
      //   const pvtHTVA = generalTotal - course_deduit_somme.crs_deduit_sme + infosClient?.FRAIS_MENSUEL ;
      //   let tva = pvtHTVA*18/100;
      //   let totalTvac = pvtHTVA + tva;
      //   // let somme=detail?.detailsCourses?.MONTANT_KM + detail?.detailsCourses?.MONTANT_MINUTE + detail?.detailsCourses?.MONTANT_BASE + detail?.detailsCourses?.MONTANT_BASE + detail?.detailsCourses?.MONTANT_ATTENTE + sommeCourses?.somme +detail?.detailsCourses?.COMISSION_RATE + pvtHTVA + tva + totalTvac;
      //   tva=tva.toFixed(2);
      //   totalTvac=totalTvac.toFixed(2)
      // // Define the table content
      // const tableData = [
      //   // [`${intl.formatMessage({ id: "Corp_corporatePageList.tableDesc" })}`, `${intl.formatMessage({ id: "Corp_corporatePageList.tableQte" })}`, `${intl.formatMessage({ id: "Corp_corporatePageList.tableTotal" })}`],
      //   // [`${intl.formatMessage({id:"Corp_corporatePageList.PParKm"})}`, `1`, `${detail?.detailsCourses?.MONTANT_KM.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
      //   // [`${intl.formatMessage({id:"Corp_corporatePageList.PParMin"})}`, `1`, `${detail?.detailsCourses?.MONTANT_MINUTE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
      //   // [`${intl.formatMessage({id:"Corp_corporatePageList.tafirDeBaseStand"})}`, '1', `${detail?.detailsCourses?.MONTANT_BASE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
      //   // [`${intl.formatMessage({id:"Corp_corporatePageList.tarifZoneB"})}`, '1', `${zoneBPrix?.MONTANT_BASE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
      //   // [`${intl.formatMessage({id:"Corp_corporatePageList.fAParMin"})}`, `1`, `${detail?.detailsCourses?.MONTANT_ATTENTE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
      //   // [`${intl.formatMessage({id:"CourseListe.courses"})}`, nbrCourses ? nbrCourses.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") : "0", sommeCourses?.somme ? `${sommeCourses?.somme.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF` : '0.00 BIF'],
      //   [`${intl.formatMessage({ id: "generatePdf.totNet" })}`, allNbrTB ? allNbrTB.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0.00", generalTotal ? `${generalTotal.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} BIF` : '0.00 BIF'],
      //   [`${intl.formatMessage({ id: "Corp_corporatePageList.fService" })}`, '1', `${infosClient?.FRAIS_MENSUEL ? infosClient?.FRAIS_MENSUEL.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0.00"} BIF`],
      //   [`${intl.formatMessage({ id: "Corp_corporatePageList.courseDeduit" })}`, selectedCourse && selectedCourse.length > 0 ? selectedCourse.length.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : `0`, `${course_deduit_somme.crs_deduit_sme.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} BIF`],
      //   [`PVT HTVA`, ``, `${pvtHTVA.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") || "0.00"} BIF`],
      //   [`TVA`, '18%', `${tva.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") || "0"} BIF`],
      //   [`Total TVAC`, ``, `${totalTvac.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") || "0.00"} BIF`],
      //   // [`${intl.formatMessage({id:"Corp_corporatePageList.Total"})}`, '', `${somme.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF HTVA`],
      // ];
      //     tableData[0].forEach((footer, index) => {
      //       drawBorderedCell(footer, xPosit, yPos, cellWidths[index], cellHeight, bodyBorderColor, headerBorderColor, headerFooterTextColor,index,12);
      //       xPosit += cellWidths[index]
      //     });
      //     // Draw the body of the table with a black border and white text
      //     for (let i = 1; i < tableData.length - 1; i++) {
      //       yPos -= cellHeight;
      //       xPosit = 230
      //       tableData[i].forEach((cell, index) => {
      //         const borderColor = bodyBorderColor;
      //         const backgroundColor = bodyColor;
      //         const textColor = bodyTextColor;
      //         drawBorderedCell(cell, xPosit, yPos, cellWidths[index], cellHeight, borderColor, backgroundColor, textColor,index,9);
      //         xPosit += cellWidths[index]
      //       });
      //     }
    
      //     // Draw the footer with a brown border and white text
      //     yPos -= cellHeight;
      //     xPosit = 230
      //     tableData[tableData.length - 1].forEach((footer, index) => {
      //       drawBorderedCell(footer, xPosit, yPos, cellWidths[index], cellHeight, bodyBorderColor, headerBorderColor, headerFooterTextColor,index,12);
      //       xPosit +=cellWidths[index]
      //     });
      //       } else{ //Afficher la facture sans le bordel de mode corporate
              const pvtHTVA = sommeCourses?.somme - course_deduit_somme.crs_deduit_sme + infosClient?.FRAIS_MENSUEL;
              let tva = pvtHTVA * 18 / 100;
              let totalTvac = pvtHTVA + tva;
              // let somme=detail?.detailsCourses?.MONTANT_KM + detail?.detailsCourses?.MONTANT_MINUTE + detail?.detailsCourses?.MONTANT_BASE + detail?.detailsCourses?.MONTANT_BASE + detail?.detailsCourses?.MONTANT_ATTENTE + sommeCourses?.somme +detail?.detailsCourses?.COMISSION_RATE + pvtHTVA + tva + totalTvac;
              tva = tva.toFixed(2);
              totalTvac = totalTvac.toFixed(2)

              const tableData = [
                [`${intl.formatMessage({ id: "Corp_corporatePageList.tableDesc" })}`, `${intl.formatMessage({ id: "Corp_corporatePageList.tableQte" })}`, `${intl.formatMessage({ id: "Corp_corporatePageList.tableTotal" })}`],
                [`${intl.formatMessage({id:"Corp_corporatePageList.PParKm"})}`, `1`, `${resultat?.detailsCourses?.MONTANT_KM.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
                [`${intl.formatMessage({id:"Corp_corporatePageList.PParMin"})}`, `1`, `${resultat?.detailsCourses?.MONTANT_MINUTE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
                [`${intl.formatMessage({id:"Corp_corporatePageList.tafirDeBaseStand"})}`, '1', `${resultat?.detailsCourses?.MONTANT_BASE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
                [`${intl.formatMessage({id:"Corp_corporatePageList.tarifZoneB"})}`, '1', `${zoneBPrix?.MONTANT_BASE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
                [`${intl.formatMessage({id:"Corp_corporatePageList.fAParMin"})}`, `1`, `${resultat?.detailsCourses?.MONTANT_ATTENTE.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF`],
                [`${intl.formatMessage({id:"CourseListe.courses"})}`, nbrCourses ? nbrCourses.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") : "0", sommeCourses?.somme ? `${sommeCourses?.somme.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} BIF` : '0.00 BIF'],
                // [`${intl.formatMessage({ id: "generatePdf.totNet" })}`, allNbrTB ? allNbrTB.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0.00", generalTotal ? `${generalTotal.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} BIF` : '0.00 BIF'],
                [`${intl.formatMessage({ id: "Corp_corporatePageList.fService" })}`, '1', `${infosClient?.FRAIS_MENSUEL ? infosClient?.FRAIS_MENSUEL.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0.00"} BIF`],
                [`${intl.formatMessage({ id: "Corp_corporatePageList.courseDeduit" })}`, selectedCourse && selectedCourse.length > 0 ? selectedCourse.length.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : `0`, `${course_deduit_somme.crs_deduit_sme.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} BIF`],
                [`PVT HTVA`, ``, `${pvtHTVA.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") || "0.00"} BIF`],
                [`TVA`, '18%', `${tva.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") || "0"} BIF`],
                [`Total TVAC`, ``, `${totalTvac.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") || "0.00"} BIF`],
                // [`${intl.formatMessage({id:"Corp_corporatePageList.Total"})}`, '', `${somme.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ") || "0.00"} BIF HTVA`],
              ];
                  tableData[0].forEach((footer, index) => {
                    drawBorderedCell(footer, 20 + index * cellWidths[index], yPos, cellWidths[index], cellHeight, bodyBorderColor, headerBorderColor, headerFooterTextColor,index,12);
                  });
                  // Draw the body of the table with a black border and white text
                  for (let i = 1; i < tableData.length - 1; i++) {
                    yPos -= cellHeight;
                    tableData[i].forEach((cell, index) => {
                      const borderColor = bodyBorderColor;
                      const backgroundColor = bodyColor;
                      const textColor = bodyTextColor;
                      drawBorderedCell(cell, 20 + index * cellWidths[index], yPos, cellWidths[index], cellHeight, borderColor, backgroundColor, textColor,index,9);
                    });
                  }
            
                  // Draw the footer with a brown border and white text
                  yPos -= cellHeight;
                  tableData[tableData.length - 1].forEach((footer, index) => {
                    drawBorderedCell(footer, 20 + index * cellWidths[index], yPos, cellWidths[index], cellHeight, bodyBorderColor, headerBorderColor, headerFooterTextColor,index,12);
                  });
            // }

          //Droit pour ce qui suit :
          // page.drawText(`${intl.formatMessage({id:"Save_facture.nb"})}`, {
          //   x: 20,
          //   y: yPos,
          //   size: 14,
          //   font: timesRomanFont,
          //   color: rgb(0, 0, 0),
          // })
          // Draw the header with a brown border and white text
          drawBordure(intl.formatMessage({id:"Save_facture.nb"}), 20, yPos-30,20, fctrCellWidth, fctrCellHeight,0.5, fctrHeaderBorderColor, fctrBodyColor, fctrBodyTextColor,10);
    
         
     // Ajouter une seconde page
     let currentPage = pdfDoc.addPage();
     // Définir la rotation de la page en mode paysage (90 degrés)
     currentPage.setRotation(degrees(90));
     const secLargeur = currentPage.getSize().width
     let ySecPos = secLargeur - secLargeur + 50;
     const secLongeur = currentPage.getSize().height
     const secCellWidths = [showMatricule ? (secLongeur - 30) * 0.05 : (secLongeur - 30) * 0.07,showValidation ? (secLongeur - 30) * 0.07 : (secLongeur - 30) * 0.08, showValidation ? (secLongeur - 30) * 0.11 : (secLongeur - 30) * 0.13,showValidation ? (secLongeur - 30) * 0.20 : (secLongeur - 30) * 0.21, showMatricule ? (secLongeur - 30) * 0.07:0, showMatricule ? (secLongeur - 30) * 0.13 : (secLongeur - 30) * 0.15, showMatricule ? (secLongeur - 30) * 0.23 : (secLongeur - 30) * 0.26,showValidation ? (secLongeur - 30) * 0.05 : 0,showValidation ? (secLongeur - 30) * 0.09:(secLongeur - 30) * 0.10];
     const detais = intl.formatMessage({ id: "Corp_corporatePageList.detailsC"})
     let tot=0
     // Trouver la largeur du text avec le font size 
     const sizeTxtDatail = timesRomanFont.widthOfTextAtSize(detais, 14)
          // Calcul de la position x pour centrer le texte
          const centerY = (secLongeur - sizeTxtDatail) / 2;

          // Vous pouvez maintenant ajouter du contenu à la nouvelle page, par exemple :
          currentPage.drawText(detais, {
            x: ySecPos,
            y: centerY,
            size: 14,
            font: timesRomanFont,
            color: rgb(0, 0, 0),
            rotate: degrees(90), // Appliquer la rotation au texte
          });

          // Fonction pour couper le texte si nécessaire en fonction du nombre de caractères

          // function truncateTextByCharCount(text, maxCharCount) {
          //   const ellipsis = '...';
    
          //   if (typeof text === 'string' && text.length > maxCharCount) {
          //     return text.slice(0, maxCharCount) + ellipsis; // Coupe le texte et ajoute "..." à la fin
          //   }
    
          //   return text; // Retourne le texte tel quel s'il rentre dans le nombre de caractères maximal ou s'il est undefined
          // }
          ySecPos = ySecPos + 30;
          // Draw the body of the table with a black border and white text
          for (let j = 0; j < groupCourse.length; j++) {
            const existCourse = groupCourse[j];
            if(existCourse.coursesByMode.length>0) {
          tot = 0
          // Vérifier si l'espace restant sur la page est suffisant pour afficher une ligne complète
          // if (ySecPos < margin + spaceTrajet + 5 && i !== detailsCourses.length - 1) {
            if (margin + spaceTrajet + 25 > secLargeur-ySecPos) {
              // console.log('first', margin + spaceTrajet + 25, 'second',secLargeur-ySecPos);
              // Ajouter une nouvelle page
              currentPage = pdfDoc.addPage();
              currentPage.setRotation(degrees(90));
              ySecPos = secLargeur - secLargeur  + 50;
            }
          // Trouver la largeur du text avec le font size
          const titreMode = `Mode ${existCourse?.NOM_CORPORATE || "-"}`
          const sizeTxtTitle = timesRomanFont.widthOfTextAtSize(
            titreMode,14
          );
          // Calcul de la position x pour centrer le texte
          const centerTitle = (secLongeur - sizeTxtTitle) / 2;
          // Vous pouvez maintenant ajouter du contenu à la nouvelle page, par exemple :
          currentPage.drawText(titreMode, {
            x: ySecPos,
            y: centerTitle,
            size: 14,
            font: timesRomanFont,
            color: rgb(0, 0, 0),
            rotate:degrees(90)
          });
          ySecPos = ySecPos + 15
          // Function to draw the table header
          drawTableHeader();

          for (let i = 0; i < existCourse.coursesByMode.length; i++) {
            const course = existCourse.coursesByMode[i]
            // Ajuster la position verticale pour chaque ligne
            if (moreMarge == 1) {
              ySecPos = ySecPos + 20 + 6
            } else {
              if (interligne > 2) {
                ySecPos -= spaceTrajet
              }
              if (interligne === 2) {
                ySecPos -= secCellHeight
              }
              ySecPos = ySecPos + spaceTrajet + 6
            }
          let xPos = 20;
          // Vérifier si l'espace restant sur la page est suffisant pour afficher une ligne complète
          // if (ySecPos < margin + spaceTrajet + 5 && i !== detailsCourses.length - 1) {
            if (margin + spaceTrajet + 25 > secLargeur-ySecPos) {
              // Ajouter une nouvelle page
              currentPage = pdfDoc.addPage();
              currentPage.setRotation(degrees(90));
              ySecPos = secLargeur - secLargeur  + 50;
            }
            // Specify the fields to display in each cell, including the element number
            const fieldsToDisplay = ["#", "DATE_INSERTION", "ridersDemandeur.NOM", "course_rider","rider_matricule", "drivers.NOM", "ADDRESSE_PICKUP","IS_VALIDATE", "MONTANT"];
            initialePos = ySecPos;
            fieldsToDisplay.forEach((field, index) => {
              let cellData;
              const maxCharCount = Math.floor(secCellWidths[index] / 4.1); // Estimation approximative de la longueur du texte en fonction de la largeur de la colonne
              if (field === "ADDRESSE_PICKUP") {
                countLine_=0
                countLine=0
                const pickupAddress_ = getFieldByDotNotation(course, "ADDRESSE_PICKUP") || '-';
                const destinationAddress_ = getFieldByDotNotation(course, "ADDRESSE_DESTINATION") || '-';
                // const pickup_ = `${intl.formatMessage({id:"generatePdf.de"})}: ${pickupAddress_ != '-' ? pickupAddress_.charAt(0).toUpperCase() + pickupAddress_.slice(1).toLowerCase() : "-"}`;
                // const destination_ = `${intl.formatMessage({id:"generatePdf.a"})}: ${destinationAddress_ != '-' ? destinationAddress_.charAt(0).toUpperCase() + destinationAddress_.slice(1).toLowerCase() : "-"}`;
                const pickup_ = `${intl.formatMessage({id:"generatePdf.de"})}: ${pickupAddress_ != '-' ? pickupAddress_ : "-"}`;
                const destination_ = `${intl.formatMessage({id:"generatePdf.a"})}: ${destinationAddress_ != '-' ? destinationAddress_ : "-"}`;
                const pickx_ = truncateTextByCharCountAdrs(pickup_,maxCharCount)
                countLine_=countLine
                const dest_ = truncateTextByCharCountAdrs(destination_,maxCharCount)
                countLine_ = countLine_ +countLine
                // console.log(dest_);
                secCellHeight=20
                for (let index = 0; index < countLine_; index++) {
                  secCellHeight +=6
                }
                spaceTrajet = secCellHeight
              }else{
                secCellHeight=20
              }
              // Check if the field is for the element number
              if (field === "#") {
                cellData = (i + 1).toString();
              } else if (field === "DATE_INSERTION") {
                const dateValue = getFieldByDotNotation(course, field);
    
                // Vérifiez si la valeur de la date n'est pas null ou undefined
                if (dateValue) {
                  cellData = moment(dateValue).format('DD/MM/YYYY HH:mm');
                } else {
                  cellData = ''; // Passer une chaine vide
                }
              }else if (field === "MONTANT") {
                const dateValue = getFieldByDotNotation(course, "MONTANT_FACTURE");
                const monta = getFieldByDotNotation(course, "MONTANT");
                // Vérifiez si la valeur de la date n'est pas null ou undefined
                if (dateValue) {
                  cellData = dateValue.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ");
                  tot = tot +dateValue
                } else if (!dateValue && monta) {
                  cellData = monta.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ");
                  tot = tot + monta
                }else {
                  cellData = ''; // Passer une chaine vide
                }
              } else if (field === "ridersDemandeur.NOM") {
                const nom = getFieldByDotNotation(course, "ridersDemandeur.NOM") || '';
                const prenom = getFieldByDotNotation(course, "ridersDemandeur.PRENOM") || '';
    
                // Concaténer le nom et prenom
                // cellData = `${!nom || nom == "." ? "" : nom.charAt(0).toUpperCase() + nom.slice(1).toLowerCase() } ${prenom =="." || !prenom ? "" : prenom.charAt(0).toUpperCase() + prenom.slice(1).toLowerCase()}`;
                cellData = `${!nom || nom == "." ? "" : nom} ${prenom =="." || !prenom ? "" : prenom}`;
                cellData = truncateTextByCharCountAdrs(cellData, maxCharCount)
              } else if (field === "course_rider") {
                // Si le champ est "course_rider", traitez chaque élément dans le tableau
                matricYPos = ySecPos;
                const riderData = getFieldByDotNotation(course, field) || [];
                testSuite = 1;
                interligne = riderData.length
                riderData.forEach((rider, riderIndex) => {
                  testSuite = 2;
                  // Vous pouvez maintenant accéder aux propriétés du rider (par exemple, "riders.NOM", "riders.PRENOM", etc.)
                  const riderNom = getFieldByDotNotation(rider, "riders.NOM") || '';
                  const riderPrenom = getFieldByDotNotation(rider, "riders.PRENOM") || '';
                  const riderPhone = getFieldByDotNotation(rider, "riders.TELEPHONE") || '';
                  // Concaténer le nom et prénom
                  // cellData = `${riderNom ? `${riderNom.charAt(0).toUpperCase() + riderNom.slice(1).toLowerCase()}` : ""} ${riderPrenom == "." || !riderPrenom ? "":riderPrenom.charAt(0).toUpperCase() + riderPrenom.slice(1).toLowerCase()}(${riderPhone})`;
                  cellData = `${riderNom ? `${riderNom}` : ""} ${riderPrenom == "." || !riderPrenom ? "":riderPrenom}(${riderPhone})`;
                  cellData = !riderNom && !riderPrenom && !riderPhone ? "-" : truncateTextByCharCountAdrs(cellData,maxCharCount);
    
                  const borderColor = bodyBorderColor;
                  const backgroundColor = bodyColor;
                  const textColor = bodyTextColor;
                  drawSecBorderedCellPaysage(cellData, ySecPos, xPos, secCellWidths[index],secCellHeight, borderColor, backgroundColor, textColor, 7,index,currentPage,false,secTextOffset);
                  // Ajuster la position verticale pour la prochaine ligne
                  if (riderData.length > 1) {
                   ySecPos += secCellHeight;
                  }
                });
                const firstElement = riderData[0]?.riders || ''
                cellData = !firstElement?.NOM && !firstElement?.PRENOM && !firstElement?.TELEPHONE ? "-" : truncateTextByCharCountAdrs(`${firstElement?.NOM ? `${firstElement?.NOM.charAt(0).toUpperCase() + firstElement?.NOM.slice(1).toLowerCase()}` : ""} ${firstElement?.PRENOM ? `${firstElement?.PRENOM.charAt(0).toUpperCase() + firstElement?.PRENOM.slice(1).toLowerCase()}` : ""} (${firstElement?.TELEPHONE ? `${firstElement?.TELEPHONE}` : "-"})`,maxCharCount);
              }else if (field === "IS_VALIDATE") {
                const dateValue = getFieldByDotNotation(course, field);
    
                  cellData = dateValue == false ?intl.formatMessage({id:"generatePdf.non"}):intl.formatMessage({id:"generatePdf.oui"})
              }
              else if (field === "rider_matricule") {
                // Si le champ est "course_rider", traitez chaque élément dans le tableau
                let a=0;
                const riderData = getFieldByDotNotation(course, "course_rider") || [];
                testSuite = 1;
                riderData.forEach((rider, riderIndex) => {
                  testSuite = 2;
                  // Vous pouvez maintenant accéder aux propriétés du rider (par exemple, "riders.NOM", "riders.PRENOM", etc.)           
                  const riderMatricule = getFieldByDotNotation(rider, "riders.MATRICULE") || '';
                  // Concaténer le nom et prénom
                  cellData = !riderMatricule ? "-" : truncateTextByCharCountAdrs(riderMatricule,maxCharCount);
                  const borderColor = bodyBorderColor;
                  const backgroundColor = bodyColor;
                  const textColor = bodyTextColor;
                  if(a>0){
                  drawSecBorderedCellPaysage(cellData, matricYPos, xPos, secCellWidths[index],secCellHeight, borderColor, backgroundColor, textColor, 7,index,currentPage,false,secTextOffset);    
                  // Ajuster la position verticale pour la prochaine ligne
                }
                matricYPos += 20
                  a=a+1;
                });
                const firstElement = riderData[0]?.riders || ''
                cellData = !firstElement?.MATRICULE ? "-" : truncateTextByCharCountAdrs(firstElement?.MATRICULE,maxCharCount);
              }
              else if (field === "drivers.NOM") {
                const chaufNom = getFieldByDotNotation(course, "drivers.NOM") || '';
                const chaufPrenom = getFieldByDotNotation(course, "drivers.PRENOM") || '';
                // charAt(0).toUpperCase() + riderNom.slice(1).toLowerCase()
                // Concaténer le nom et prenom
                cellData = `${chaufNom && chaufNom != "." ? chaufNom : ""} ${chaufPrenom == "." || !chaufPrenom ? "": chaufPrenom}`;
                // cellData = `${chaufNom && chaufNom != "." ? chaufNom.charAt(0).toUpperCase() + chaufNom.slice(1).toLowerCase() : ""} ${chaufPrenom == "." || !chaufPrenom ? "": chaufPrenom.charAt(0).toUpperCase() + chaufPrenom.slice(1).toLowerCase()}`;
                cellData = truncateTextByCharCountAdrs(cellData, maxCharCount)
              } else if (field === "ADDRESSE_PICKUP") {
                // countLine=0
                const pickupAddress = getFieldByDotNotation(course, "ADDRESSE_PICKUP") || '-';
                const destinationAddress = getFieldByDotNotation(course, "ADDRESSE_DESTINATION") || '-';
                const pickup = `${intl.formatMessage({id:"generatePdf.de"})}: ${pickupAddress != '-' ? pickupAddress : "-"}`;
                const destination = `${intl.formatMessage({id:"generatePdf.a"})}: ${destinationAddress != '-' ? destinationAddress : "-"}`;
                const dest = truncateTextByCharCountAdrs(destination,maxCharCount)
                // countLine_=countLine
                const pickx = truncateTextByCharCountAdrs(pickup,maxCharCount)
                // countLine_ = countLine_ +countLine
                // Concaténer les adresses avec une flèche et des retours à la ligne
                cellData = `${pickx}\n${dest}`;
                // console.log(countLine);
              } else {
                cellData = getFieldByDotNotation(course, field);
    
                if (cellData === null || cellData === undefined) {
                  cellData = '';
                } else if (typeof cellData === 'number') {
                  cellData = cellData.toString();
                } 
              }
    
              // Dessiner les colonnes 
              if (field === "course_rider" && index === 3 && testSuite == 2) {
                xPos += secCellWidths[index]; // Ajuster la position pour la prochaine colonne
              } else {
                const borderColor = bodyBorderColor;
                const backgroundColor = bodyColor;
                const textColor = bodyTextColor;
                if (testSuite == 2) {
                  drawSecBorderedCellPaysage(cellData, initialePos, xPos, secCellWidths[index],secCellHeight, borderColor, backgroundColor, textColor, 7,index,currentPage,false,secTextOffset);
                } else {
                  drawSecBorderedCellPaysage(cellData, ySecPos,xPos, secCellWidths[index],secCellHeight, borderColor, backgroundColor, textColor, 7,index,currentPage,false,secTextOffset);
                }
                xPos += secCellWidths[index]; // Ajuster la position pour la prochaine colonne
              }
            });
            moreMarge = 0
          }
            // ySecPos = ySecPos += spaceTrajet + 6;
            // Draw the footer with a brown border and white text
            drawFooter();
            ySecPos += secCellHeight + 26
          }
          }


          function drawTableHeader() {
            moreMarge = 1
            const headerFields = ["#", `${intl.formatMessage({id:"Corp_corporatePageList.date"})}`,`${intl.formatMessage({id:"Corp_corporatePageList.Demandeur"})}`, `${intl.formatMessage({id:"Corp_corporatePageList.beneficiaire"})}`,`${intl.formatMessage({id:"Save_facture.matricule"})}`, `${intl.formatMessage({id:"Corp_corporatePageList.chauf"})}`, `${intl.formatMessage({id:"Corp_corporatePageList.trajet"})}`,`${intl.formatMessage({id:"Save_facture.vaide"})}`, `${intl.formatMessage({id:"Corp_corporatePageList.tarif"})}`];
            let xPosition = 20; // Position initiale
            headerFields.forEach((field, index) => {
              const borderColor = headerBorderColor;
              const backgroundColor = headerBorderColor;
              const textColor = headerFooterTextColor;
              drawSecBorderedCellPaysage(field, ySecPos,xPosition, secCellWidths[index],secCellHeight, bodyBorderColor, backgroundColor, textColor, 9,index,currentPage,false,7);
              xPosition += secCellWidths[index]; // Ajuster la position pour la prochaine colonne
            });
          }

          // Function to draw the footer
          function drawFooter() {
            // const footerFields = ["", "", "", "", "","","",`${intl.formatMessage({id:"Corp_corporatePageList.totalBif"})}`,"", sommeCourses?.somme ? `${sommeCourses?.somme.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}` : '0.00'];
            const footerFields = ["", "", "", "","","",`${intl.formatMessage({id:"Corp_corporatePageList.totalBif"})}`,"", tot ? `${tot.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}` : '0.00'];
            const footerYPos = ySecPos += spaceTrajet + 6;
    
            // Draw the footer with the same style as the header
            let xPosition = 20; // Position initiale
            footerFields.forEach((field, index) => {
              // const borderColor = bodyTextColor;
              // const backgroundColor = bodyTextColor;
              const textColor = headerFooterTextColor;
              drawSecBorderedCellPaysage(field, footerYPos,xPosition, secCellWidths[index],secCellHeight, rgb(0.20, 0.20, 0.21), rgb(0.20, 0.20, 0.21), textColor, 9,index,currentPage,false,7);
              xPosition += secCellWidths[index]; // Ajuster la position pour la prochaine colonne
            });
          }

          // Definir le dernier tableau
          // const lastPageTable = [
          //   ['', `${intl.formatMessage({id:"Corp_corporatePageList.cmptPaiement"})}`],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.banque"})}`, 'IBB'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.numCmpt"})}`, '701-121335-01-51'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.intituleCmpt"})}`, 'WASILI S.U'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.banque"})}`, 'KCB'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.numCmpt"})}`, '6690878457'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.intituleCmpt"})}`, 'WASILI'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.banque"})}`, 'BHB'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.numCmpt"})}`, '0120101076418'],
          //   [`${intl.formatMessage({id:"Corp_corporatePageList.intituleCmpt"})}`, 'WASILI S.U'],
          // ];
         
          // Intégrez l'image sur la page
          const ftrImage = await pdfDoc.embedPng(ftrImageBytes);
    
          let lastPage = pdfDoc.addPage();

          // Attribuer la position initiale a y
          let yLastPos = lastPage.getSize().height - 90;
    
          const lastLargeur = lastPage.getSize().width
          const lastLongeur = lastPage.getSize().height
    
          lastPage.drawImage(ftrImage, {
            x: 20,
            y: 5,
            width: width - 40,
            height: 110,
          });
    
          // Attribuer la taille de colonne longeur et largeur
          const lastCellHeight = 20;
          const lastCellWidth = (lastLargeur - 40) / 3;
    
          // Fonction pour dessiner le bordure des colonnes
          const drawLastBorderedCell = (text, x, y, lastLargeur, lastLongeur, borderColor, backgroundColor, textColor, size) => {
            lastPage.drawRectangle({
              x,
              y,
              width: lastLargeur,
              height: lastLongeur,
              color: backgroundColor,
              borderColor,
              borderWidth: 1,
            });
            // Pour aligner les textes a droite
            // const textWidth = timesRomanFont.widthOfTextAtSize(text, size);
            // const textX = x + lastLargeur - textWidth - textOffset; // Aligner les autres colonnes à droite
            lastPage.drawText(text, {
              x: x + textOffset,
              y: y + textOffset,
              size: size,
              font: timesRomanFont,
              color: textColor,
            });
          };

          const titleCmptPmt = intl.formatMessage({ id: "Corp_corporatePageList.cmptPaiement"})
          // Trouver la largeur du text avec le font size 
          const sizeTitleCmpt = timesRomanFont.widthOfTextAtSize(titleCmptPmt, 14)
    
          // Calcul de la position x pour centrer le texte
          const centerPosX = (lastLargeur - sizeTitleCmpt) / 2;
    
          // Vous pouvez maintenant ajouter du contenu à la nouvelle page, par exemple :
          lastPage.drawText(titleCmptPmt, {
            x: centerPosX,
            y: lastLongeur - 60,
            size: 14,
            font: timesRomanFont,
            color: rgb(0, 0, 0),
          });
          // Draw the header with a brown border and white text
          function drawLastPageTableHeader() {
            const headerFields = [`${intl.formatMessage({id:"Corp_corporatePageList.banque"})}`, `${intl.formatMessage({id:"Corp_corporatePageList.numCmpt"})}`, `${intl.formatMessage({id:"Corp_corporatePageList.intituleCmpt"})}`];
            headerFields.forEach((field, index) => {
              drawLastBorderedCell(field, 20 + index * lastCellWidth, yLastPos, lastCellWidth, lastCellHeight, headerBorderColor, headerBorderColor, headerFooterTextColor,10);
             });
          }
          // lastPageTable[0].forEach((header, index) => {
          //   drawLastBorderedCell(header, 20 + index * lastCellWidth, yLastPos, lastCellWidth, lastCellHeight, headerBorderColor, headerBorderColor, headerFooterTextColor);
          // });
          drawLastPageTableHeader()
          const borderColor = bodyBorderColor;
            const backgroundColor = bodyColor;
            const textColor = bodyTextColor;
    
          // Draw the body of the table with a black border and white text
          for (let i = 0; i < cmptPmt.length; i++) {
            yLastPos -= lastCellHeight;
            const course = cmptPmt[i];
    
            // if ((i - 1) % 3 === 0) {
            //   // Ajouter un espace de 3 pixels après la première ligne et chaque 3 lignes suivantes
            //   yLastPos -= 7;
            // }
            // Colonnes à afficher
            const fieldsToDisplay = ["BANQUE", "NUMERO_COMPTE", "INTITULE_COMPTE"];
            fieldsToDisplay.forEach((field, index) => {
              let cellData;
             
              // Check if the field is for the element number
              if (field === "BANQUE") {
                const dataValue = getFieldByDotNotation(course, field);
    
                // Vérifiez si la valeur n'est pas null ou undefined
                if (dataValue) {
                  cellData = dataValue;
                } else {
                  cellData = ''; // Passer une chaine vide
                }
              }else if (field === "NUMERO_COMPTE") {
                const dataValue = getFieldByDotNotation(course, field);
    
                // Vérifiez si la valeur n'est pas null ou undefined
                if (dataValue) {
                  cellData = dataValue;
                } else {
                  cellData = ''; // Passer une chaine vide
                }
              } else if (field === "INTITULE_COMPTE") {
                const dataValue = getFieldByDotNotation(course, field);
    
                // Vérifiez si la valeur n'est pas null ou undefined
                if (dataValue) {
                  cellData = dataValue;
                } else {
                  cellData = ''; // Passer une chaine vide
                }
              }  else {
                cellData = getFieldByDotNotation(course, field);
    
                if (cellData === null || cellData === undefined) {
                  cellData = '';
                } else if (typeof cellData === 'number') {
                  cellData = cellData.toString();
                } 
              }
            drawLastBorderedCell(cellData, 20 + index * lastCellWidth, yLastPos, lastCellWidth, lastCellHeight, borderColor, backgroundColor, textColor,8);
            // xPos += secCellWidths[index]; // Ajuster la position pour la prochaine colonne
            
          });
    
            // drawLastBorderedCell(lastPageTable[i][1], 20 + lastCellWidth, yLastPos, lastCellWidth, lastCellHeight, borderColor, backgroundColor, textColor, 5);
          }
    
          // Serialize the PDFDocument to bytes (a Uint8Array)
          const pdfBytes = await pdfDoc.save()
          const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
    
          // Créez une URL de données à partir du Blob
          const pdfUrl = URL.createObjectURL(pdfBlob);
    
          // Ouvrez le PDF dans un nouvel onglet
          window.open(pdfUrl, '_blank');



        }
          catch (error) {
            console.log(error)
          }       
         }