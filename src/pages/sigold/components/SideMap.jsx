import { InputText } from 'primereact/inputtext';
import { Badge } from 'primereact/badge';
import cars from '../../../../public/images/icons_wasili-01.webp';
import chauffeur from '../../../../public/images/icons_wasili-04.webp';
import { ScrollPanel } from 'primereact/scrollpanel';

export default function SideMap({ affectation, fetchpolygone }) {
    return (
        <div className="bg-light mt-2 ml-2" style={{ height: '90%', width: '20%', position: 'absolute', zIndex: 1, borderRadius: '10px', overflow: 'hidden', border: '1px solid #BDC3C7' }}>
            <div className="p-3" style={{ background: '#840410', borderRadius: '10px 10px 0 0', color: '#ECF0F1' }}>
                <h4 style={{ margin: '0', fontWeight: 'bold' }}></h4>
                <InputText
                    placeholder='recherche...'
                    className='mt-2'
                    style={{
                        height: 40,
                        width: '100%',
                        background: '#ECF0F1',
                        borderRadius: '20px',
                        border: 'none'
                    }}
                />
            </div>

            <ScrollPanel style={{ height: "520px", padding: '10px', background: '#FFFFFF' }}>
                {affectation?.map((done, index) => (
                    <div key={index} className='d-flex align-items-center mb-3' style={{ cursor: 'pointer', borderRadius: '8px', border: '1px solid #BDC3C7', padding: '15px', background: '#F9F9F9' }}>
                        <div className='ml-2' style={{ width: 5, height: 50, borderRadius: '50%', background: `#${done?.COULEUR}`, marginRight: '15px' }}></div>
                        <div className='flex-grow-1'>
                            <div className='d-flex justify-content-between align-items-center'>
                                <div onClick={() => fetchpolygone(done)} style={{ flex: 1, fontWeight: 'bold', color: '#34495E' }}>
                                    <i className='pi pi-map-marker' style={{ marginRight: '5px', color: '#3498DB' }}></i>
                                    {done?.DESCR_ZONE_AFFECTATION}
                                </div>
                                <div>
                                    <i className='pi pi-bars' style={{ color: '#888' }}></i>
                                </div>
                            </div>
                            <div className='d-flex mt-1'>
                                <div style={{ display: 'flex', alignItems: 'center', marginRight: '10px' }}>
                                    <img src={cars} alt="" style={{ width: '25px', height: '25px', marginRight: '5px' }} />
                                    <Badge value={done?.vehiculnombre?.length} />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <img src={chauffeur} alt="" style={{ width: '25px', height: '25px', marginRight: '5px' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </ScrollPanel>
        </div>
    );
}