import { useEffect, useMemo, useState } from 'react';
import { plantsApi } from '../api/api';
import PlantCard from '../components/PlantCard';
export default function CatalogPage(){
 const [plants,setPlants]=useState([]),[search,setSearch]=useState(''),[category,setCategory]=useState('todas'),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{plantsApi.list().then(setPlants).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 const categories=useMemo(()=>['todas',...new Set(plants.map(p=>p.category).filter(Boolean))],[plants]);
 const visible=plants.filter(p=>{const text=`${p.common_name||''} ${p.scientific_name||''}`.toLowerCase(); return (category==='todas'||p.category===category)&&text.includes(search.toLowerCase());});
 return <><section className="hero"><div className="container hero-content"><p className="eyebrow">GUÍA DE PLANTAS</p><h1>Descubrí el mundo de las plantas</h1><p>Explorá nuestra colección, conocé sus características y encontrá la información que necesitás para cuidarlas.</p></div></section><main className="container section"><div className="section-heading"><div><p className="eyebrow">EXPLORAR</p><h2>Nuestra colección</h2><p className="muted">Encontrá tu próxima planta favorita.</p></div><span className="count">{visible.length} plantas</span></div><div className="filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por nombre..." aria-label="Buscar plantas"/><select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filtrar categoría">{categories.map(c=><option key={c} value={c}>{c==='todas'?'Todas las categorías':c}</option>)}</select></div>{loading?<p>Cargando plantas...</p>:error?<p className="alert error">{error}</p>:visible.length?<div className="plant-grid">{visible.map(p=><PlantCard key={p._id} plant={p}/>)}</div>:<div className="empty"><h3>No encontramos plantas</h3><p>Probá con otro nombre o categoría.</p></div>}</main></>;
}
