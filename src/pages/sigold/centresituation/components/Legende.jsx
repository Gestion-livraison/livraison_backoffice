export default function Legende() {
   return (
      <>
         <div
            style={{
               zIndex: 1,
               position: "absolute",
               bottom: "10%",
               left: "94%",
               backgroundColor: "#ffff", // pour une meilleure visibilité
               padding: "10px",
               borderRadius: "10px",
            }}
         >
            <div className="d-flex"> <div className="mt-1" style={{background: "linear-gradient(to right, #6ab04c,rgb(176, 220, 30))",width:10,height:10,borderRadius:50}}></div> <div className="ml-1">Allumé</div></div>
            <div className="d-flex"> <div className="mt-1" style={{ background: "linear-gradient(to right,rgb(81, 29, 29), #f7c6c7)",width:10,height:10,borderRadius:50}}></div> <div className="ml-1">Eteint</div></div>
         </div>
      </>
   )
}
