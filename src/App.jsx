import React, { useState, useRef, useEffect } from 'react';
import { Bus, MapPin, Calendar, CreditCard, Users, Check, Phone, Star, Wifi, Tv, Coffee, Ticket, LayoutDashboard, BusFront, FileText, Settings, LogOut, Printer, Edit, PlusCircle, Trash2, Save, Search, ArrowRight, Clock, Plus, Minus, ChevronDown, X } from 'lucide-react';

// --- DATOS DE OFICINAS ---
const OFFICE_DATA = [
  { city: "Ciudad Guatemala", address: "Calzada Roosevelt 10-35 zona 11", phone: "2475-4968" },
  { city: "Huehuetenango", address: "10 Calle 7-82 Zona 5 Colonia Ordoñez", phone: "7764-8357" },
  { city: "Chiantla", address: "6 avenida chiantla y 8 calle 5-98 zona 1", phone: "7765-9296" },
  { city: "Cuatro Caminos", address: "Aldea Xecanxavox Zona 0, San Cristóbal", phone: "7767-8365" },
  { city: "Chimaltenango", address: "Km 52.2 Carretera Panamericana CA-1", phone: "5425-1079" },
];

// Lista de Ciudades para los Selectores
const CITIES = ["Huehuetenango", "Ciudad Guatemala", "Chiantla", "Cuatro Caminos", "Chimaltenango"];

// --- HORARIOS DE VENTA (BÚSQUEDA) ---
const ALL_ROUTES = [
  { id: 1, origin: 'Huehuetenango', dest: 'Ciudad Guatemala', dep: '00:00', arr: '05:00', duration: '5h', type: 'Pullman', price: 125, seatsAvailable: 15 },
  { id: 2, origin: 'Huehuetenango', dest: 'Ciudad Guatemala', dep: '05:00', arr: '09:30', duration: '4h 30m', type: 'Ejecutivo', price: 150, seatsAvailable: 20 },
  { id: 3, origin: 'Huehuetenango', dest: 'Ciudad Guatemala', dep: '10:00', arr: '15:00', duration: '5h', type: 'Pullman', price: 125, seatsAvailable: 10 },
  { id: 4, origin: 'Ciudad Guatemala', dest: 'Huehuetenango', dep: '05:00', arr: '10:00', duration: '5h', type: 'Pullman', price: 125, seatsAvailable: 25 },
  { id: 5, origin: 'Ciudad Guatemala', dest: 'Huehuetenango', dep: '10:00', arr: '14:30', duration: '4h 30m', type: 'Ejecutivo', price: 150, seatsAvailable: 12 },
];

// --- DATOS INICIALES HORARIOS ADMIN ---
const INITIAL_ADMIN_SCHEDULES = [
    { 
        id: 1,
        title: 'Huehue - Guatemala', 
        schedules: [
            { day: 'Sábado', times: ['00:00 a.m.', '05:00 a.m.', '10:00 a.m.', '01:10 p.m.'] },
            { day: 'Domingo', times: ['01:30 a.m.', '05:00 a.m.', '10:00 a.m.', '01:10 p.m.'] }
        ]
    },
    { 
        id: 2,
        title: 'Guatemala - Huehue', 
        schedules: [
            { day: 'Sábado y Domingo', times: ['05:00 a.m.', '10:00 a.m.', '13:30 p.m.', '19:00 p.m.'] }
        ]
    },
];

const SALES_REPORT = [
    { office: 'Huehuetenango', total: 5625, tickets: 45 },
    { office: 'Ciudad Guatemala', total: 4200, tickets: 32 },
    { office: 'Website / App', total: 11125, tickets: 89 },
];

const BUS_REPORT = [
    { bus: 'Unidad 104', route: 'Hue - Gua', status: 'En Ruta', income: 4250 },
    { bus: 'Unidad 202', route: 'Gua - Hue', status: 'Mantenimiento', income: 3600 },
];

const generateSeats = () => Array.from({ length: 44 }, (_, i) => ({ id: i + 1, status: Math.random() > 0.3 ? 'free' : 'occupied' }));

export default function App() {
  const searchWidgetRef = useRef(null); 
  const dateInputRef = useRef(null); // Referencia para el calendario nativo
  const passengerPopoverRef = useRef(null); 
  
  const [step, setStep] = useState(1);
  const [activeTab, setActiveTab] = useState('home'); 
  const [adminView, setAdminView] = useState('dashboard');
  const [adminClicks, setAdminClicks] = useState(0);

  // Estados del Negocio
  const today = new Date().toISOString().split('T')[0];
  const [searchData, setSearchData] = useState({
    origin: 'Huehuetenango', dest: 'Ciudad Guatemala', date: today,
    passengerCounts: { adults: 1, children: 0, babies: 0 }
  });

  const [openDropdown, setOpenDropdown] = useState(null);

  const [billingData, setBillingData] = useState({
    needsInvoice: false, nit: '', invoiceName: '', invoiceAddress: '',
    cardNumber: '', cardExpiry: '', cardCvc: ''
  });

  const [adminSchedules, setAdminSchedules] = useState(INITIAL_ADMIN_SCHEDULES);
  const [newSchedule, setNewSchedule] = useState({ route: '', day: '', time: '' });

  const [loadingNit, setLoadingNit] = useState(false);
  const totalPassengers = searchData.passengerCounts.adults + searchData.passengerCounts.children + searchData.passengerCounts.babies;
  
  const [filteredRoutes, setFilteredRoutes] = useState(ALL_ROUTES);
  const [selectedBus, setSelectedBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seats] = useState(generateSeats());

  // --- EFECTO: BLOQUEAR DESTINO ---
  // Si origen cambia y es igual al destino actual, cambiamos el destino automáticamente
  useEffect(() => {
    if (searchData.origin === searchData.dest) {
        // Buscar la primera ciudad que no sea el origen
        const nextAvailable = CITIES.find(c => c !== searchData.origin);
        setSearchData(prev => ({ ...prev, dest: nextAvailable }));
    }
  }, [searchData.origin]);

  // --- EFECTO CLICK OUTSIDE ---
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchWidgetRef.current && !searchWidgetRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchWidgetRef]);

  // --- TRUCO ADMIN ---
  const handleAdminAccess = () => {
      setAdminClicks(prev => prev + 1);
      if (adminClicks + 1 === 3) { setActiveTab('admin'); setAdminClicks(0); window.scrollTo(0,0); }
  };

  const handleNitBlur = () => {
    if (!billingData.nit || billingData.nit.length < 2) return;
    setLoadingNit(true);
    setTimeout(() => {
        if (billingData.nit === '109228383') setBillingData(prev => ({...prev, invoiceName: 'WVL Contractor & Design', invoiceAddress: 'Ciudad Guatemala, Zona 10'}));
        else if (['CF', 'cf'].includes(billingData.nit)) setBillingData(prev => ({...prev, invoiceName: 'Consumidor Final', invoiceAddress: 'Ciudad'}));
        else setBillingData(prev => ({...prev, invoiceName: 'Cliente General S.A.', invoiceAddress: 'Guatemala'}));
        setLoadingNit(false);
    }, 600);
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2, 4);
    setBillingData(prev => ({ ...prev, cardExpiry: val }));
  };

  const handleInputChange = (e) => setSearchData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleBillingChange = (e) => setBillingData(prev => ({ ...prev, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  
  const updatePassengerCount = (type, op) => {
    setSearchData(prev => {
      let count = prev.passengerCounts[type];
      let newCount = op === 'inc' ? count + 1 : count - 1;
      if (newCount < 0) newCount = 0;
      if (type === 'adults' && newCount < 1) newCount = 1;
      const total = prev.passengerCounts.adults + prev.passengerCounts.children + prev.passengerCounts.babies;
      if (op === 'inc' && total >= 8) return prev;
      return { ...prev, passengerCounts: { ...prev.passengerCounts, [type]: newCount } };
    });
  };

  const handleAddSchedule = () => {
      if (!newSchedule.route || !newSchedule.day || !newSchedule.time) return;
      const updatedSchedules = [...adminSchedules];
      const existingRoute = updatedSchedules.find(s => s.title === newSchedule.route);
      if (existingRoute) {
          const existingDay = existingRoute.schedules.find(s => s.day === newSchedule.day);
          if (existingDay) existingDay.times.push(newSchedule.time);
          else existingRoute.schedules.push({ day: newSchedule.day, times: [newSchedule.time] });
      } else {
          updatedSchedules.push({ id: Date.now(), title: newSchedule.route, schedules: [{ day: newSchedule.day, times: [newSchedule.time] }] });
      }
      setAdminSchedules(updatedSchedules);
      setNewSchedule({ route: '', day: '', time: '' });
  };

  const handleSearch = (e) => { e.preventDefault(); setStep(2); };
  const toggleSeat = (id) => {
    if (selectedSeats.includes(id)) setSelectedSeats(prev => prev.filter(s => s !== id));
    else if (selectedSeats.length < totalPassengers) setSelectedSeats(prev => [...prev, id]);
  };
  const resetFlow = () => { setStep(1); setSelectedSeats([]); setSelectedBus(null); setOpenDropdown(null); setActiveTab('home'); window.scrollTo(0,0); };

  // --- COMPONENTES UI REUTILIZABLES ---
  
  const PassengerRow = ({ label, sub, type, count }) => (
    <div className="flex justify-between items-center py-2">
        <div><span className="font-bold text-gray-700 text-sm block">{label}</span><span className="text-[10px] text-gray-400">{sub}</span></div>
        <div className="flex items-center gap-3 bg-gray-50 rounded-full px-1 py-1 border border-gray-200">
            <button type="button" onClick={() => updatePassengerCount(type, 'dec')} disabled={count <= 0 || (type === 'adults' && count <= 1)} className="w-7 h-7 rounded-full bg-white text-chepita-blue shadow-sm flex items-center justify-center disabled:opacity-30 hover:bg-gray-100"><Minus size={14}/></button>
            <span className="font-bold text-sm w-4 text-center">{count}</span>
            <button type="button" onClick={() => updatePassengerCount(type, 'inc')} disabled={totalPassengers >= 8} className="w-7 h-7 rounded-full bg-chepita-blue text-white shadow-md flex items-center justify-center hover:bg-blue-800 disabled:opacity-50"><Plus size={14}/></button>
        </div>
    </div>
  );

  // Selector Personalizado
  const CustomSelect = ({ label, icon: Icon, value, options, onChange, fieldName, dropdownId, colorClass = "text-chepita-blue" }) => (
    <div className="flex-1 px-6 py-4 relative border-b md:border-b-0 md:border-r border-gray-100 group">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">{label}</label>
        <button 
            type="button" 
            onClick={() => setOpenDropdown(openDropdown === dropdownId ? null : dropdownId)}
            className="flex items-center w-full text-left outline-none"
        >
            <Icon size={20} className={`${colorClass} mr-3 group-hover:scale-110 transition`} />
            <span className="font-bold text-gray-700 text-lg truncate flex-1">{value}</span>
            <ChevronDown size={16} className={`text-gray-400 transition-transform ${openDropdown === dropdownId ? 'rotate-180' : ''}`} />
        </button>

        {openDropdown === dropdownId && (
            <div className="absolute top-[110%] left-0 w-full min-w-[240px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-[9999] overflow-hidden animate-fade-in">
                <div className="max-h-60 overflow-y-auto py-2">
                    {options.map((option, idx) => (
                        <div 
                            key={idx}
                            onClick={() => {
                                onChange({ target: { name: fieldName, value: option } });
                                setOpenDropdown(null);
                            }}
                            className={`px-5 py-3 hover:bg-blue-50 cursor-pointer text-sm font-bold text-gray-700 hover:text-chepita-blue flex items-center gap-2 transition-colors ${value === option ? 'bg-blue-50 text-chepita-blue' : ''}`}
                        >
                            {value === option && <Check size={14} />}
                            {option}
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );

  const OfficesView = () => (
    <section className="animate-fade-in py-10">
        <div className="text-center mb-16"><h2 className="text-3xl font-black text-chepita-blue uppercase tracking-widest">Nuestras Oficinas</h2><div className="w-20 h-1.5 bg-chepita-yellow mx-auto mt-6 rounded-full"></div></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {OFFICE_DATA.map((office, idx) => (
                <div key={idx} className="bg-white p-8 rounded-[2rem] hover:shadow-2xl transition duration-500 border border-gray-100 group">
                    <div className="flex items-center gap-4 mb-6"><div className="bg-blue-50 p-3 rounded-2xl group-hover:bg-chepita-blue group-hover:text-white transition"><MapPin size={24} className="text-chepita-blue group-hover:text-white transition"/></div><h3 className="font-bold text-xl text-gray-800 group-hover:text-chepita-blue transition">{office.city}</h3></div>
                    <p className="text-gray-500 mb-6 ml-16 text-sm">{office.address}</p>
                    <div className="ml-16 pt-6 border-t border-gray-50"><p className="text-sm font-bold text-chepita-green flex items-center gap-2"><Phone size={16}/> {office.phone}</p></div>
                </div>
            ))}
        </div>
    </section>
  );

  const PublicSchedulesView = () => (
    <div className="animate-fade-in pb-20 pt-8">
        <div className="text-center mb-12"><span className="bg-chepita-yellow text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Itinerarios Fijos</span><h2 className="text-4xl font-black text-chepita-blue mt-4">Horarios de Salida</h2></div>
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {adminSchedules.map((route, idx) => (
                <div key={idx} className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100 group hover:shadow-2xl transition duration-300">
                    <div className="bg-chepita-blue p-6 text-center"><h3 className="text-2xl font-black text-white">{route.title}</h3></div>
                    <div className="p-8 space-y-6">
                        {route.schedules.map((sch, i) => (
                            <div key={i} className="relative">
                                <span className="absolute -top-3 left-4 bg-chepita-yellow text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">{sch.day}</span>
                                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 pt-8 flex flex-wrap gap-3 justify-center">
                                    {sch.times.map((h, t) => (<span key={t} className="bg-white text-gray-700 px-4 py-2 rounded-xl text-sm font-bold shadow-sm border border-gray-200 hover:border-chepita-blue hover:text-chepita-blue transition cursor-default">{h}</span>))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
        <div className="text-center mt-12"><button onClick={() => {setActiveTab('home'); setStep(1);}} className="bg-chepita-green text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-green-700 transition transform hover:-translate-y-1">Reservar Ahora</button></div>
    </div>
  );

  const AdminPanel = () => (
    <div className="animate-fade-in pb-20">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div><h2 className="text-3xl font-black text-chepita-blue flex items-center gap-3"><Settings size={32}/> Panel Administrativo</h2></div>
            <div className="flex gap-2 bg-gray-100 p-1 rounded-full">
                <button onClick={() => setAdminView('dashboard')} className={`px-6 py-2 rounded-full font-bold text-xs transition ${adminView === 'dashboard' ? 'bg-white text-chepita-blue shadow' : 'text-gray-500'}`}>Reportes</button>
                <button onClick={() => setAdminView('horarios')} className={`px-6 py-2 rounded-full font-bold text-xs transition ${adminView === 'horarios' ? 'bg-white text-chepita-blue shadow' : 'text-gray-500'}`}>Gestión Horarios</button>
            </div>
        </div>
        {adminView === 'dashboard' ? (
            <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {SALES_REPORT.map((item, i) => (<div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"><h4 className="text-gray-400 text-[10px] font-bold uppercase mb-2">{item.office}</h4><div className="text-2xl font-black text-chepita-blue">Q{item.total.toLocaleString()}</div><div className="text-xs font-bold text-green-600 mt-1">{item.tickets} boletos hoy</div></div>))}
                </div>
                <div className="bg-white p-8 rounded-[2rem] shadow-lg border border-gray-100">
                    <h3 className="font-bold text-lg text-gray-800 mb-6 flex gap-2 items-center"><BusFront size={20}/> Flota Activa</h3>
                    <table className="w-full text-left text-sm"><thead className="text-gray-400 uppercase text-xs"><tr><th className="p-3">Unidad</th><th className="p-3">Ruta</th><th className="p-3">Estado</th><th className="p-3 text-right">Ingresos</th></tr></thead><tbody>{BUS_REPORT.map((bus, i) => (<tr key={i} className="border-b border-gray-50 hover:bg-gray-50"><td className="p-3 font-bold">{bus.bus}</td><td className="p-3">{bus.route}</td><td className="p-3"><span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold">{bus.status}</span></td><td className="p-3 text-right font-mono">Q{bus.income}</td></tr>))}</tbody></table>
                </div>
            </div>
        ) : (
            <div className="bg-white p-8 rounded-[2rem] shadow-lg border border-gray-100">
                <div className="flex justify-between items-center mb-8"><h3 className="font-bold text-xl text-gray-800 flex gap-2"><Calendar/> Gestión de Horarios</h3></div>
                <div className="bg-blue-50 p-6 rounded-3xl mb-8 animate-fade-in border border-blue-100">
                    <h4 className="font-bold text-chepita-blue mb-4 flex items-center gap-2"><PlusCircle size={16}/> Colocar Nuevo Horario</h4>
                    <div className="grid md:grid-cols-4 gap-4">
                        <input type="text" placeholder="Ruta (Ej: Huehue - Guate)" className="p-3 rounded-xl border border-gray-200 outline-none focus:border-chepita-blue" value={newSchedule.route} onChange={e => setNewSchedule({...newSchedule, route: e.target.value})} />
                        <input type="text" placeholder="Día (Ej: Lunes)" className="p-3 rounded-xl border border-gray-200 outline-none focus:border-chepita-blue" value={newSchedule.day} onChange={e => setNewSchedule({...newSchedule, day: e.target.value})} />
                        <input type="text" placeholder="Hora (Ej: 08:00 a.m.)" className="p-3 rounded-xl border border-gray-200 outline-none focus:border-chepita-blue" value={newSchedule.time} onChange={e => setNewSchedule({...newSchedule, time: e.target.value})} />
                        <button onClick={handleAddSchedule} className="bg-chepita-green text-white font-bold rounded-xl hover:bg-green-700 transition shadow-lg flex items-center justify-center gap-2"><Save size={16}/> Guardar</button>
                    </div>
                </div>
                <div className="grid gap-6">
                    {adminSchedules.map((routeData, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-2xl p-6 relative hover:border-chepita-blue transition group">
                            <button className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><Trash2 size={16}/></button>
                            <h4 className="font-black text-lg text-gray-800 mb-4">{routeData.title}</h4>
                            <div className="space-y-3">{routeData.schedules.map((sch, i) => (<div key={i} className="flex gap-4 text-sm items-center"><span className="font-bold text-chepita-yellow w-24 shrink-0 bg-yellow-50 px-2 py-1 rounded text-center">{sch.day}</span><div className="flex flex-wrap gap-2">{sch.times.map((h,t) => <span key={t} className="bg-gray-100 px-3 py-1 rounded-lg text-gray-600 text-xs font-medium">{h}</span>)}</div></div>))}</div>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 flex flex-col">
      <nav className="bg-white text-blue-900 shadow-sm sticky top-0 z-[100] border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div onClick={resetFlow} className="flex items-center gap-3 cursor-pointer select-none group">
            <div className="bg-chepita-blue p-2 rounded-xl shadow-lg transform group-hover:rotate-3 transition"><Bus className="h-6 w-6 text-white"/></div>
            <div className="flex flex-col"><span className="text-2xl font-black tracking-tighter text-chepita-blue leading-none">TRANSPORTES <span className="text-chepita-green italic font-serif">DEMO</span></span><span onClick={(e)=>{e.stopPropagation(); handleAdminAccess()}} className="text-[9px] font-bold tracking-[0.3em] text-gray-400 uppercase mt-0.5 cursor-help hover:text-chepita-blue">Premium Travel</span></div>
          </div>
          {activeTab !== 'admin' ? (
            <div className="hidden md:flex items-center gap-8 font-bold text-sm text-gray-500">
                <button onClick={() => {resetFlow(); setActiveTab('home')}} className={`transition ${activeTab==='home'?'text-chepita-blue':''}`}>INICIO</button>
                <button onClick={() => {setActiveTab('horarios'); window.scrollTo(0,0)}} className={`transition ${activeTab==='horarios'?'text-chepita-blue':''}`}>HORARIOS</button>
                <button onClick={() => {setActiveTab('oficinas'); window.scrollTo(0,0)}} className={`transition ${activeTab==='oficinas'?'text-chepita-blue':''}`}>OFICINAS</button>
                <button className="bg-chepita-green text-white px-6 py-2.5 rounded-full hover:bg-green-700 transition shadow-md text-xs tracking-wider flex items-center gap-2"><Search size={14}/> RASTREAR</button>
            </div>
          ) : (
             <button onClick={() => {resetFlow(); setActiveTab('home')}} className="text-red-500 font-bold text-sm flex items-center gap-2"><LogOut size={16}/> Salir</button>
          )}
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto px-4 w-full relative">
        {activeTab === 'admin' && <AdminPanel />}
        {activeTab === 'horarios' && <PublicSchedulesView />}
        {activeTab === 'oficinas' && <OfficesView />}
        
        {activeTab === 'home' && (
            <>
                {step === 1 && (
                    <div className="relative bg-chepita-blue min-h-[600px] rounded-[3rem] flex items-center justify-center px-4 overflow-visible shadow-2xl my-8 z-10">
                        <div className="absolute inset-0 z-0 rounded-[3rem] overflow-hidden"><img src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop" className="w-full h-full object-cover opacity-30"/><div className="absolute inset-0 bg-gradient-to-t from-chepita-blue via-chepita-blue/80 to-transparent"></div></div>
                        <div className="relative z-10 w-full max-w-6xl flex flex-col items-center py-20">
                            <h1 className="text-5xl md:text-7xl font-black text-white text-center mb-8 drop-shadow-2xl">Tu próximo destino <br/><span className="text-chepita-yellow">comienza aquí.</span></h1>
                            
                            {/* WIDGET DE BÚSQUEDA */}
                            <div className="bg-white p-2 rounded-[2.5rem] shadow-2xl w-full max-w-5xl border-4 border-white/20 backdrop-blur-sm relative z-50" ref={searchWidgetRef}>
                                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-0">
                                    
                                    {/* Origen (Bloquea si está seleccionado en destino) */}
                                    <CustomSelect 
                                        label="Origen" icon={MapPin} value={searchData.origin} 
                                        options={CITIES} fieldName="origin" dropdownId="origin" onChange={handleInputChange} 
                                    />

                                    {/* Destino (Filtra origen) */}
                                    <CustomSelect 
                                        label="Destino" icon={MapPin} colorClass="text-red-500" value={searchData.dest} 
                                        options={CITIES.filter(c => c !== searchData.origin)} 
                                        fieldName="dest" dropdownId="dest" onChange={handleInputChange} 
                                    />

                                    {/* Botón de Fecha Estilizado */}
                                    <div className="flex-1 px-6 py-4 border-b md:border-r border-gray-100 relative group cursor-pointer" onClick={() => dateInputRef.current.showPicker()}>
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Fecha</label>
                                        <div className="flex items-center w-full text-left">
                                            <Calendar size={20} className="text-chepita-blue mr-3 group-hover:scale-110 transition"/>
                                            <span className="font-bold text-gray-700 text-lg flex-1">{searchData.date.split('-').reverse().join('/')}</span>
                                            {/* Input oculto pero funcional */}
                                            <input 
                                                ref={dateInputRef} 
                                                type="date" name="date" 
                                                value={searchData.date} min={today} 
                                                onChange={handleInputChange} 
                                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                            />
                                        </div>
                                    </div>

                                    {/* Boletos */}
                                    <div className="flex-1 px-6 py-4 relative group">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Boletos</label>
                                        <button type="button" onClick={() => setOpenDropdown(openDropdown === 'tickets' ? null : 'tickets')} className="flex items-center w-full text-left outline-none">
                                            <Ticket size={20} className="text-chepita-blue mr-3 group-hover:scale-110 transition"/>
                                            <span className="font-bold text-gray-700 text-lg truncate flex-1">{totalPassengers} Boleto{totalPassengers!==1&&'s'}</span>
                                            <ChevronDown size={16} className={`text-gray-400 transition-transform ${openDropdown === 'tickets' ? 'rotate-180' : ''}`}/>
                                        </button>
                                        {openDropdown === 'tickets' && (
                                            <div className="absolute top-[110%] right-0 left-0 bg-white rounded-3xl shadow-2xl border border-gray-100 p-5 w-full min-w-[280px] z-[9999] animate-fade-in">
                                                <div className="space-y-1">
                                                    <PassengerRow label="Adultos" sub="12+ años" type="adults" count={searchData.passengerCounts.adults}/>
                                                    <PassengerRow label="Niños" sub="5-11 años" type="children" count={searchData.passengerCounts.children}/>
                                                    <PassengerRow label="Bebés" sub="< 5 años" type="babies" count={searchData.passengerCounts.babies}/>
                                                </div>
                                                <div className="mt-3 pt-3 border-t flex justify-end"><button type="button" onClick={() => setOpenDropdown(null)} className="bg-chepita-green text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-green-700 transition">Listo</button></div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-2"><button type="submit" className="bg-chepita-green hover:bg-green-600 text-white font-bold h-full aspect-square rounded-[2rem] shadow-lg flex items-center justify-center w-full md:w-auto md:px-8 hover:scale-105 transition"><Search size={28}/></button></div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="animate-fade-in mt-8 pb-10">
                        <button onClick={() => setStep(1)} className="text-gray-500 hover:text-chepita-blue mb-6 flex items-center gap-2 font-bold text-sm">← VOLVER</button>
                        <h2 className="text-4xl font-black text-chepita-blue mb-8 border-l-8 border-chepita-green pl-6">Elige tu horario</h2>
                        <div className="grid gap-6">
                            {filteredRoutes.map((route) => (
                                <div key={route.id} onClick={() => {setSelectedBus(route); setStep(3)}} className="bg-white rounded-[2rem] p-8 shadow-sm hover:shadow-2xl transition border border-gray-100 flex flex-col md:flex-row justify-between items-center cursor-pointer group">
                                    <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto">
                                        <div className="bg-gray-50 p-4 rounded-2xl text-center min-w-[120px]"><div className="text-3xl font-black text-gray-800">{route.dep}</div><div className="text-[10px] font-bold uppercase text-gray-400">Salida</div></div>
                                        <div><div className="text-xl font-bold text-chepita-blue mb-2 flex items-center gap-2"><Bus size={18}/> {route.type}</div><div className="flex gap-4 text-xs text-gray-500 font-medium"><span className="flex items-center gap-1"><Wifi size={12}/> WiFi</span><span className="flex items-center gap-1"><Tv size={12}/> TV</span></div></div>
                                    </div>
                                    <div className="text-right"><span className="block text-4xl font-black text-chepita-green">Q{route.price}</span><span className="text-xs text-gray-400 font-bold uppercase">{route.seatsAvailable} asientos libres</span></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="animate-fade-in mt-8 pb-10 max-w-6xl mx-auto">
                        <button onClick={() => setStep(2)} className="text-gray-500 hover:text-chepita-blue mb-6 flex items-center gap-2 font-bold text-sm">← CAMBIAR</button>
                        <div className="flex flex-col lg:flex-row gap-8">
                            <div className="flex-1 bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100">
                                <div className="text-center mb-10"><h3 className="text-2xl font-bold text-gray-800">Selecciona {totalPassengers} asiento{totalPassengers>1?'s':''}</h3></div>
                                <div className="mx-auto max-w-[340px] bg-gray-100 px-8 py-16 rounded-[4rem] border-[6px] border-gray-300 relative shadow-inner">
                                    <div className="absolute top-6 left-1/2 transform -translate-x-1/2 flex flex-col items-center opacity-40"><div className="w-16 h-1 bg-gray-400 rounded-full mb-2"></div><div className="w-12 h-12 rounded-full border-4 border-gray-500 relative flex items-center justify-center"><div className="w-full h-1 bg-gray-500"></div></div><span className="text-[9px] font-black mt-1">CONDUCTOR</span></div>
                                    <div className="grid grid-cols-5 gap-y-3 gap-x-2 mt-20 relative z-10">
                                        {seats.map(s => <React.Fragment key={s.id}>{(s.id-1)%4===2 && <div className="w-6"></div>}<button disabled={s.status==='occupied'} onClick={() => toggleSeat(s.id)} className={`h-12 w-full rounded-lg font-bold text-xs transition-all relative flex flex-col items-center justify-center ${s.status==='occupied'?'bg-gray-300 text-gray-400 cursor-not-allowed':selectedSeats.includes(s.id)?'bg-chepita-green text-white shadow-lg scale-105 z-10':'bg-white border-2 border-gray-200 text-gray-600 hover:border-chepita-blue'}`}><div className="w-8 h-1 bg-current opacity-20 rounded-full mb-1 absolute top-1"></div>{s.id}</button></React.Fragment>)}
                                    </div>
                                </div>
                            </div>
                            <div className="lg:w-96">
                                <div className="bg-white p-8 rounded-[2rem] shadow-2xl sticky top-28 border border-gray-100">
                                    <h4 className="font-black text-xl text-chepita-blue mb-6">Tu Viaje</h4>
                                    <div className="space-y-4 text-sm text-gray-600 border-b border-dashed border-gray-200 pb-6 mb-6">
                                        <div className="flex justify-between"><span>Ruta</span> <span className="font-bold text-right">{selectedBus?.origin} - {selectedBus?.dest}</span></div>
                                        <div className="flex justify-between"><span>Horario</span> <span className="font-bold">{selectedBus?.dep}</span></div>
                                        <div className="flex justify-between bg-gray-50 p-2 rounded"><span>Asientos</span> <span className="font-black text-chepita-blue">{selectedSeats.join(', ') || '-'}</span></div>
                                    </div>
                                    <div className="flex justify-between items-end mb-8"><span className="text-gray-400 font-bold text-xs uppercase">Total</span><span className="text-4xl font-black text-chepita-green">Q{selectedSeats.length * selectedBus?.price}</span></div>
                                    <button disabled={selectedSeats.length !== totalPassengers} onClick={() => setStep(4)} className="w-full bg-chepita-blue text-white font-bold py-4 rounded-2xl shadow-xl hover:bg-blue-900 transition disabled:bg-gray-200">CONTINUAR</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="animate-fade-in mt-8 pb-32 max-w-5xl mx-auto">
                        <button onClick={() => setStep(3)} className="text-gray-500 hover:text-chepita-blue mb-6 flex items-center gap-2 font-bold text-sm">← VOLVER</button>
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="md:col-span-2 space-y-6">
                                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                                    <div className="flex justify-between items-center mb-6"><h3 className="font-bold text-xl text-gray-800 flex items-center gap-3"><FileText size={20} className="text-orange-500"/> Facturación</h3><label className="relative inline-flex items-center cursor-pointer"><input type="checkbox" name="needsInvoice" checked={billingData.needsInvoice} onChange={handleBillingChange} className="sr-only peer"/><div className="w-12 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-chepita-green peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all"></div><span className="ml-3 text-sm font-bold text-gray-500">Pedir Factura</span></label></div>
                                    {!billingData.needsInvoice ? (
                                        <div className="bg-gray-50 p-4 rounded-2xl text-sm text-gray-500 border border-gray-200 border-dashed flex items-center gap-2"><Check size={16} className="text-green-500"/> Factura: <strong>Consumidor Final (C/F)</strong></div>
                                    ) : (
                                        <div className="grid md:grid-cols-2 gap-5 animate-fade-in">
                                            <div className="md:col-span-2 relative"><label className="text-[10px] font-bold text-gray-400 uppercase ml-1 mb-1 block">NIT (Ingresa y haz clic fuera)</label><input type="text" name="nit" value={billingData.nit} onChange={handleBillingChange} onBlur={handleNitBlur} className="w-full bg-gray-50 p-4 rounded-2xl border border-transparent focus:border-chepita-blue focus:bg-white outline-none text-sm font-bold pl-4" placeholder="Ej. 109228383" />{loadingNit && <span className="absolute right-4 top-10 text-xs text-blue-500 animate-pulse">Buscando...</span>}</div>
                                            <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1 mb-1 block">Nombre</label><input type="text" value={billingData.invoiceName} readOnly className="w-full bg-gray-100 p-4 rounded-2xl text-sm font-bold text-gray-600 outline-none"/></div>
                                            <div><label className="text-[10px] font-bold text-gray-400 uppercase ml-1 mb-1 block">Dirección</label><input type="text" value={billingData.invoiceAddress} readOnly className="w-full bg-gray-100 p-4 rounded-2xl text-sm font-bold text-gray-600 outline-none"/></div>
                                        </div>
                                    )}
                                </div>
                                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                                    <h3 className="font-bold text-xl text-gray-800 mb-6 flex items-center gap-3"><CreditCard size={20} className="text-green-500"/> Pago</h3>
                                    <div className="space-y-5">
                                        <input type="text" placeholder="Número de Tarjeta" className="w-full bg-gray-50 p-4 rounded-2xl outline-none font-mono text-lg focus:bg-white border border-transparent focus:border-chepita-blue transition" />
                                        <div className="flex gap-5"><input type="text" placeholder="MM/YY" value={billingData.cardExpiry} onChange={handleExpiryChange} className="w-full bg-gray-50 p-4 rounded-2xl outline-none font-mono text-lg text-center focus:bg-white border border-transparent focus:border-chepita-blue transition" /><input type="password" placeholder="CVC" maxLength="3" className="w-full bg-gray-50 p-4 rounded-2xl outline-none font-mono text-lg text-center focus:bg-white border border-transparent focus:border-chepita-blue transition" /></div>
                                    </div>
                                </div>
                            </div>
                            <div className="md:col-span-1">
                                <div className="bg-white p-8 rounded-[2rem] shadow-2xl sticky top-28 border-t-8 border-chepita-yellow">
                                    <h4 className="font-black text-xl text-chepita-blue mb-8">Resumen</h4>
                                    <div className="space-y-3 mb-8 border-b border-dashed border-gray-200 pb-8 text-sm text-gray-500 font-medium"><div className="flex justify-between"><span>Boletos</span><span>Q{selectedSeats.length * selectedBus?.price}</span></div></div>
                                    <div className="flex justify-between items-center mb-8"><span className="font-bold text-gray-800">Total</span><span className="text-4xl font-black text-chepita-green">Q{selectedSeats.length * selectedBus?.price}</span></div>
                                    <button onClick={() => setStep(5)} className="w-full bg-chepita-blue text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-blue-900 transition flex items-center justify-center gap-2"><Check size={20}/> PAGAR AHORA</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div className="text-center py-20 animate-fade-in max-w-2xl mx-auto pb-32">
                        <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl"><Check className="h-16 w-16 text-green-600" /></div>
                        <h2 className="text-5xl font-black text-chepita-blue mb-6">¡Pago Exitoso!</h2>
                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 text-left mb-8"><div className="flex justify-between border-b border-gray-100 pb-4 mb-4"><span className="font-bold text-gray-800">Factura</span><span className="text-gray-600">{billingData.needsInvoice ? billingData.invoiceName : 'Consumidor Final'}</span></div><div className="flex justify-between"><span className="font-bold text-gray-800">Código</span><span className="font-mono text-chepita-blue font-bold bg-blue-50 px-2 py-1 rounded">TR-{Math.floor(Math.random()*9999)}</span></div></div>
                        <button onClick={resetFlow} className="text-chepita-blue font-bold hover:underline text-lg">Volver al Inicio</button>
                    </div>
                )}
            </>
        )}
      </main>

      <footer className="bg-chepita-blue text-white py-12 text-center border-t-8 border-chepita-yellow">
        <div className="flex justify-center gap-10 mb-8 opacity-60 font-medium text-sm"><span className="flex items-center gap-2"><Coffee size={18}/> Cafetería</span><span className="flex items-center gap-2"><Wifi size={18}/> WiFi</span><span className="flex items-center gap-2"><Star size={18}/> VIP</span></div>
        <div className="opacity-40 text-[10px] tracking-widest uppercase">© 2025 Transportes Demo S.A.</div>
      </footer>
    </div>
  );
}