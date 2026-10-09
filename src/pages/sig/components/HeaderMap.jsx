import { Badge } from "primereact/badge";

export default function HeaderMap() {
    
    return (
        <>
            <div className="row mt-2 container " style={{marginLeft:'3%', height:100}}>
               
                <div className="col-md-2 bg-white mb-3 ml-3">
                    <div className="" style={{height:30}}>
                        <i className="pi pi-user mt-3"></i>
                        Communes <Badge value={212} severity={"warning"}></Badge>
                    </div>
                </div>
                <div className="col-md-2 bg-white mb-3 ml-3">
                    <div className="" style={{height:30}}>
                        <i className="pi pi-user mt-3"></i>
                        Communes <Badge value={212} severity={"danger"}></Badge>
                    </div>
                </div>
                <div className="col-md-2 bg-white mb-3 ml-3">
                    <div className="" style={{height:30}}>
                        <i className="pi pi-user mt-3"></i>
                        Communes <Badge value={212} severity={"danger"}></Badge>
                    </div>
                </div>
                <div className="col-md-2 bg-white mb-3 ml-3">
                    <div className="" style={{height:30}}>
                        <i className="pi pi-user mt-3"></i>
                        Communes <Badge value={212} severity={"danger"}></Badge>
                    </div>
                </div>
                <div className="col-md-2 bg-white mb-4 ml-3">
                    <div className="mb-4" style={{height:30}}>
                        <i className="pi pi-user mt-3 "></i>
                        Institutions  <Badge value={2123}></Badge>
                    </div>
                </div>
            </div>

        </>
    )
}