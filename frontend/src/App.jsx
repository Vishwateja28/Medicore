import { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity, CalendarDays, ChartNoAxesCombined, ClipboardList, LayoutDashboard,
  LogOut, Menu, Plus, Search, Stethoscope, Users, FileDown, Pencil, Trash2,
  X, UserRound, Clock3
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import api from "./api";

const cls = (...v) => v.filter(Boolean).join(" ");
const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const btn = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition";
const primary = `${btn} bg-blue-600 text-white hover:bg-blue-700`;
const secondary = `${btn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const form = new URLSearchParams(); form.set("username", email); form.set("password", password);
      const { data } = await api.post("/api/auth/login", form, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
      localStorage.setItem("pms_token", data.access_token); onLogin(data.user);
    } catch (err) { setError(err.response?.data?.detail || "Unable to sign in. Check your details."); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen grid place-items-center bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-blue-100/50">
      <div className="mb-7 flex items-center gap-3">
  <img
    src="/medicore-logo.png"
    alt="MediCore logo"
    className="h-14 w-14 shrink-0 rounded-2xl object-contain"
  />
  <div>
    <h1 className="text-xl font-bold text-slate-900">MediCore</h1>
    <p className="text-xs text-slate-500">Patient management portal</p>
  </div>
</div>
      <h2 className="text-2xl font-bold">Welcome back</h2><p className="mb-6 mt-1 text-sm text-slate-500">Sign in to manage your clinic.</p>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <label className="mb-1 block text-sm font-medium">Email</label><input className={`${inputClass} mb-4`} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@clinic.com" required/>
      <label className="mb-1 block text-sm font-medium">Password</label><input className={`${inputClass} mb-5`} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" required/>
      <button className={`${primary} w-full`} disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
    </form>
  </div>;
}

function Shell({ user, onLogout, children }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["/", "Overview", LayoutDashboard],
    ["/patients", "Patients", Users],
    ["/appointments", "Appointments", CalendarDays],
  ];
  const location = useLocation();
const activeIndex = Math.max(
  0,
  links.findIndex(([to]) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to)
  )
);
const currentPage = links[activeIndex]?.[1] || "Overview";
  return <div className="min-h-screen bg-[#f6f8fc]">
    <aside className={cls("fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
<div className="flex h-20 items-center gap-3 border-b border-slate-100 px-5">
  <img
    src="/medicore-logo.png"
    alt="MediCore logo"
    className="h-14 w-14 shrink-0 rounded-xl object-contain"
  />
  <div>
    <div className="font-bold tracking-tight text-slate-900">MediCore</div>
    <div className="text-[11px] text-slate-400">HEALTHCARE MANAGEMENT</div>
  </div>
</div>
      <div className="px-5 pt-5 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
  Workspace
</div>
<nav className="relative mt-2 px-3">
  {/* Sliding blue highlight */}
  <div
    aria-hidden="true"
    className="pointer-events-none absolute left-3 right-3 top-0 h-11 rounded-xl bg-blue-100 shadow-sm ring-1 ring-blue-100 transition-transform duration-300 ease-out"
    style={{ transform: `translateY(${activeIndex * 48}px)` }}
  />
  <div className="relative space-y-1">
    {links.map(([to, label, Icon]) => (
      <NavLink
        key={to}
        to={to}
        end={to === "/"}
        onClick={() => setOpen(false)}
        className={({ isActive }) =>
          cls(
            "flex h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium transition-colors duration-200",
            isActive
              ? "text-blue-700"
              : "text-slate-600 hover:text-slate-900"
          )
        }
      >
        <Icon size={18} />
        <span>{label}</span>
      </NavLink>
    ))}
  </div>
</nav>
      <div className="mt-auto border-t border-slate-100 p-4"><div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{user?.full_name?.[0]?.toUpperCase() || "A"}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.full_name}</p><p className="text-xs text-slate-400">{user?.role || "Administrator"}</p></div></div><button
  onClick={onLogout}
  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-medium text-sky-700 shadow-sm transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
>
  <LogOut size={17} />
  <span>Sign out</span>
</button></div>
    </aside>
    {open && <button aria-label="Close navigation" className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden" onClick={()=>setOpen(false)}/>}
    <div className="lg:pl-64"><header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/90 px-5 backdrop-blur md:px-9"><div className="flex items-center gap-3"><button className="text-slate-600 lg:hidden" onClick={()=>setOpen(true)}><Menu/></button><div>
  <p className="text-sm font-semibold text-slate-800">{currentPage}</p>
  <p className="text-xs text-slate-400">MediCore clinic workspace</p>
</div></div><div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500"/> System online</div></header><main className="mx-auto max-w-[1500px] p-5 md:p-9">{children}</main></div>
  </div>;
}

function PageTitle({ title, subtitle, action }) { return <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>{action}</div>; }
function Stat({ label, value, note, Icon, tone="blue" }) {
  const tones={blue:"bg-blue-50 text-blue-600",green:"bg-emerald-50 text-emerald-600",violet:"bg-violet-50 text-violet-600",amber:"bg-amber-50 text-amber-600"};
  return <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><div className={cls("rounded-xl p-2.5",tones[tone])}><Icon size={19}/></div></div><p className="mt-4 text-3xl font-bold tracking-tight">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></div>;
}
function Dashboard() {
  const [data,setData]=useState(null); const [error,setError]=useState("");
  useEffect(()=>{api.get("/api/dashboard/summary").then(r=>setData(r.data)).catch(()=>setError("Could not load dashboard data."));},[]);
  const bmiData=data?[{name:"Underweight",value:data.underweight},{name:"Normal",value:data.normal},{name:"Overweight",value:data.overweight},{name:"Obese",value:data.obese}]:[];
  const genderData=data?[{name:"Male",value:data.gender.male},{name:"Female",value:data.gender.female},{name:"Others",value:data.gender.others}]:[];
  const colors=["#94a3b8","#16a34a","#f59e0b","#ef4444"];
  return <><PageTitle title="Overview" subtitle="Here's what's happening at your clinic today."/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total patients" value={data?.total_patients ?? "—"} note="Registered patient records" Icon={Users}/><Stat label="Average BMI" value={data?.average_bmi ?? "—"} note="Across recorded patients" Icon={Activity} tone="green"/><Stat label="Appointments today" value={data?.appointments_today ?? "—"} note="Scheduled for today" Icon={CalendarDays} tone="violet"/><Stat label="Upcoming appointments" value={data?.upcoming_appointments ?? "—"} note="Scheduled in the future" Icon={Clock3} tone="amber"/></div>
    {error&&<p className="mt-4 text-sm text-red-600">{error}</p>}
    <div className="mt-6 grid gap-5 xl:grid-cols-5"><section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-3"><div className="mb-5"><h2 className="font-bold">BMI distribution</h2><p className="text-xs text-slate-400">Patient counts by calculated BMI category</p></div><div className="h-64">{data&&<ResponsiveContainer width="100%" height="100%"><BarChart data={bmiData}><XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11}/><Tooltip/><Bar dataKey="value" fill="#3978e8" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer>}</div></section>
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2"><h2 className="font-bold">Patient demographics</h2><p className="text-xs text-slate-400">Gender distribution</p><div className="h-52">{data&&<ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={genderData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={4}>{genderData.map((x,i)=><Cell key={x.name} fill={["#3978e8","#9b87ef","#f4b860"][i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer>}</div><div className="flex justify-center gap-4 text-xs text-slate-500">{genderData.map((x,i)=><span key={x.name}>● {x.name}: {x.value}</span>)}</div></section></div>
    <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-5"><div className="flex items-start gap-3"><Stethoscope className="mt-1 text-blue-600"/><div><h3 className="font-semibold text-slate-800">Clinical reminder</h3><p className="mt-1 text-sm text-slate-600">BMI is a screening measure and should not be treated as a diagnosis. Review individual patient context before making clinical decisions.</p></div></div></div>
  </>;
}

function PatientForm({ initial, onClose, onSaved }) {
  const [form,setForm]=useState(initial||{patient_code:"",name:"",city:"",age:"",gender:"male",height:"",weight:"",phone:"",email:"",notes:""});
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  async function submit(e){e.preventDefault();setBusy(true);setError("");const payload={...form,age:Number(form.age),height:Number(form.height),weight:Number(form.weight)};try{if(initial)await api.put(`/api/patients/${initial.id}`,payload);else await api.post("/api/patients",payload);onSaved();onClose();}catch(err){setError(err.response?.data?.detail||"Unable to save patient.");}finally{setBusy(false);}}
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-3"><form onSubmit={submit} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="mb-5 flex justify-between"><div><h2 className="text-xl font-bold">{initial?"Edit patient":"Register patient"}</h2><p className="text-sm text-slate-500">Enter the patient details below.</p></div><button type="button" onClick={onClose}><X/></button></div>
    {error&&<p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{typeof error==="string"?error:JSON.stringify(error)}</p>}
    <div className="grid gap-4 sm:grid-cols-2">
      {!initial&&<Field label="Patient code" value={form.patient_code} set={v=>set("patient_code",v)} placeholder="P001" required/>}
      <Field label="Full name" value={form.name} set={v=>set("name",v)} required/><Field label="City" value={form.city} set={v=>set("city",v)} required/>
      <Field label="Age" type="number" value={form.age} set={v=>set("age",v)} required/><div><label className="mb-1 block text-xs font-semibold text-slate-600">Gender</label><select className={inputClass} value={form.gender} onChange={e=>set("gender",e.target.value)}><option value="male">Male</option><option value="female">Female</option><option value="others">Others</option></select></div>
      <Field label="Height (metres)" type="number" step="0.01" value={form.height} set={v=>set("height",v)} required/><Field label="Weight (kg)" type="number" step="0.1" value={form.weight} set={v=>set("weight",v)} required/>
      <Field label="Phone" value={form.phone||""} set={v=>set("phone",v)}/><Field label="Email" type="email" value={form.email||""} set={v=>set("email",v)}/>
      <div className="sm:col-span-2"><label className="mb-1 block text-xs font-semibold text-slate-600">Notes</label><textarea className={inputClass} rows="3" value={form.notes||""} onChange={e=>set("notes",e.target.value)}/></div>
    </div><div className="mt-6 flex justify-end gap-2"><button type="button" className={secondary} onClick={onClose}>Cancel</button><button disabled={busy} className={primary}>{busy?"Saving...":"Save patient"}</button></div>
  </form></div>;
}
function Field({label,value,set,type="text",required=false,placeholder="",step}){return <div><label className="mb-1 block text-xs font-semibold text-slate-600">{label}</label><input className={inputClass} type={type} step={step} value={value} placeholder={placeholder} onChange={e=>set(e.target.value)} required={required}/></div>}

function Patients() {
  const [patients,setPatients]=useState([]);const [q,setQ]=useState("");const [gender,setGender]=useState("");const [verdict,setVerdict]=useState("");const [modal,setModal]=useState(null);const [error,setError]=useState("");
  async function load(){try{const {data}=await api.get("/api/patients",{params:{q,gender:gender||undefined,verdict:verdict||undefined}});setPatients(data);setError("");}catch(e){setError("Could not load patients. Please sign in again if your session expired.");}}
  useEffect(()=>{const t=setTimeout(load,250);return()=>clearTimeout(t);},[q,gender,verdict]);
  async function remove(p){if(!confirm(`Delete patient ${p.name}? This also deletes their appointments.`))return;try{await api.delete(`/api/patients/${p.id}`);load();}catch{setError("Unable to delete patient.");}}
  async function report(p){try{const r=await api.get(`/api/reports/patient/${p.id}.pdf`,{responseType:"blob"});const url=URL.createObjectURL(r.data);const a=document.createElement("a");a.href=url;a.download=`${p.patient_code}-report.pdf`;a.click();URL.revokeObjectURL(url);}catch{setError("Could not generate report.");}}
  return <><PageTitle title="Patients" subtitle="Manage your clinic's patient records." action={<button className={primary} onClick={()=>setModal({})}><Plus size={17}/> Add patient</button>}/>
    <div className="mb-5 flex flex-wrap gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"><div className="relative min-w-52 flex-1"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input className={`${inputClass} pl-10`} placeholder="Search name, code or city..." value={q} onChange={e=>setQ(e.target.value)}/></div><select className={`${inputClass} w-auto min-w-36`} value={gender} onChange={e=>setGender(e.target.value)}><option value="">All genders</option><option value="male">Male</option><option value="female">Female</option><option value="others">Others</option></select><select className={`${inputClass} w-auto min-w-40`} value={verdict} onChange={e=>setVerdict(e.target.value)}><option value="">All BMI categories</option>{["Underweight","Normal","Overweight","Obese"].map(v=><option key={v}>{v}</option>)}</select></div>
    {error&&<p className="mb-3 text-sm text-red-600">{error}</p>}
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr>{["Patient","Patient ID","Age / Gender","BMI","Category","Actions"].map(x=><th key={x} className="px-5 py-4 font-semibold">{x}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{patients.map(p=><tr key={p.id} className="hover:bg-slate-50/70"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 font-semibold text-blue-700">{p.name[0]}</div><div><p className="font-semibold text-slate-800">{p.name}</p><p className="text-xs text-slate-400">{p.city}</p></div></div></td><td className="px-5 py-4 text-slate-500">{p.patient_code}</td><td className="px-5 py-4 text-slate-600">{p.age} / {p.gender}</td><td className="px-5 py-4 font-semibold">{p.bmi}</td><td className="px-5 py-4"><span className={cls("rounded-full px-2.5 py-1 text-xs font-semibold",p.verdict==="Normal"?"bg-emerald-50 text-emerald-700":p.verdict==="Obese"?"bg-red-50 text-red-700":"bg-amber-50 text-amber-700")}>{p.verdict}</span></td><td className="px-5 py-4"><div className="flex gap-1"><button title="Download PDF" onClick={()=>report(p)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><FileDown size={17}/></button><button title="Edit" onClick={()=>setModal(p)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"><Pencil size={17}/></button><button title="Delete" onClick={()=>remove(p)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={17}/></button></div></td></tr>)}</tbody></table>{patients.length===0&&<div className="p-12 text-center text-sm text-slate-400">No patients found. Add a patient to get started.</div>}</div><div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">Showing {patients.length} patient record(s)</div></div>
    {modal!==null&&<PatientForm initial={modal.id?modal:null} onClose={()=>setModal(null)} onSaved={load}/>}
  </>;
}

function Appointments() {
  const [items,setItems]=useState([]);const [editing,setEditing]=useState(null);const [patients,setPatients]=useState([]);const [error,setError]=useState("");const [form,setForm]=useState({patient_id:"",title:"Consultation",doctor_name:"",scheduled_at:"",status:"scheduled",notes:""});
  async function load(){try{const [a,p]=await Promise.all([api.get("/api/appointments"),api.get("/api/patients")]);setItems(a.data);setPatients(p.data);}catch{setError("Could not load appointments or patients.");}}
  useEffect(()=>{load();},[]);
  async function submit(e){e.preventDefault();setError("");try{await api.post("/api/appointments",{...form,patient_id:Number(form.patient_id),scheduled_at:new Date(form.scheduled_at).toISOString()});setForm({patient_id:"",title:"Consultation",doctor_name:"",scheduled_at:"",status:"scheduled",notes:""});load();}catch(err){setError(err.response?.data?.detail||"Unable to create appointment.");}}
  async function updateAppointment(e) {e.preventDefault();setError("");try {await api.put(`/api/appointments/${editing.id}`, {title: form.title,doctor_name: form.doctor_name,scheduled_at: new Date(form.scheduled_at).toISOString(),status: form.status,
      notes: form.notes
    });

    setEditing(null);
    setForm({
      patient_id: "",
      title: "Consultation",
      doctor_name: "",
      scheduled_at: "",
      status: "scheduled",
      notes: ""
    });

    load();
  } catch (err) {
    setError(err.response?.data?.detail || "Unable to update appointment.");
  }
}
function startEdit(item) {
  setEditing(item);

  const date = new Date(item.scheduled_at);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);

  setForm({
    patient_id: String(item.patient_id),
    title: item.title,
    doctor_name: item.doctor_name,
    scheduled_at: localDate,
    status: item.status,
    notes: item.notes || ""
  });
}
  async function changeStatus(item,status){try{await api.put(`/api/appointments/${item.id}`,{status});load();}catch{setError("Unable to update appointment.");}}
  async function remove(item){if(!confirm("Delete this appointment?"))return;await api.delete(`/api/appointments/${item.id}`);load();}
  return <><PageTitle title="Appointments" subtitle="Schedule and track patient visits."/>
    <div className="grid gap-5 xl:grid-cols-[360px_1fr]"><form onSubmit={editing ? updateAppointment : submit} className="h-fit rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><h2 className="mb-4 font-bold">
  {editing ? "Edit appointment" : "Schedule appointment"}
</h2>{error&&<p className="mb-3 text-sm text-red-600">{error}</p>}<label className="mb-1 block text-xs font-semibold text-slate-600">Patient</label><select className={`${inputClass} mb-3`} value={form.patient_id} onChange={e=>setForm({...form,patient_id:e.target.value})} required><option value="">Select patient</option>{patients.map(p=><option key={p.id} value={p.id}>{p.patient_code} — {p.name}</option>)}</select><label className="mb-1 block text-xs font-semibold text-slate-600">Appointment title</label><input className={`${inputClass} mb-3`} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/><label className="mb-1 block text-xs font-semibold text-slate-600">Doctor</label><input className={`${inputClass} mb-3`} value={form.doctor_name} onChange={e=>setForm({...form,doctor_name:e.target.value})} required/><label className="mb-1 block text-xs font-semibold text-slate-600">Date and time</label><input type="datetime-local" className={`${inputClass} mb-4`} value={form.scheduled_at} onChange={e=>setForm({...form,scheduled_at:e.target.value})} required/><button className={`${primary} w-full`}>
  {editing ? <Pencil size={16}/> : <Plus size={16}/>}
  {editing ? "Save changes" : "Schedule visit"}
</button></form>
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><h2 className="mb-4 font-bold">Appointment list</h2><div className="space-y-3">{items.map(a=>{const p=patients.find(x=>x.id===a.patient_id);return <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-semibold">{a.title} <span className="text-xs font-normal text-slate-400">· {p?.name||`Patient #${a.patient_id}`}</span></p><p className="mt-1 text-xs text-slate-500">{a.doctor_name} · {new Date(a.scheduled_at).toLocaleString()}</p></div><div className="flex items-center gap-2"><select aria-label="Appointment status" className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs" value={a.status} onChange={e=>changeStatus(a,e.target.value)}><option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select><button
  title="Edit appointment"
  onClick={() => startEdit(a)}
  className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
>
  <Pencil size={16}/>
</button><button onClick={()=>remove(a)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16}/></button></div></div>})}{items.length===0&&<p className="py-10 text-center text-sm text-slate-400">No appointments scheduled yet.</p>}</div></section></div>
  </>;
}

export default function App() {
  const [user,setUser]=useState(null);const [checking,setChecking]=useState(true);
  useEffect(()=>{if(localStorage.getItem("pms_token"))api.get("/api/auth/me").then(r=>setUser(r.data)).catch(()=>localStorage.removeItem("pms_token")).finally(()=>setChecking(false));else setChecking(false);},[]);
  function logout(){localStorage.removeItem("pms_token");setUser(null);}
  if(checking)return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading MediCore...</div>;
  if(!user)return <Login onLogin={setUser}/>;
  return <Shell user={user} onLogout={logout}><Routes><Route path="/" element={<Dashboard/>}/><Route path="/patients" element={<Patients/>}/><Route path="/appointments" element={<Appointments/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Shell>;
}
