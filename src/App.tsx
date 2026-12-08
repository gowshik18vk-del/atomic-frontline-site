import {useEffect,useState} from 'react';
import {useGithubReleases,useCol,useContent,latest,lines,fmtSize,fmtDate,PLATFORM_LABEL} from './lib';
import type {Release,Media,Content} from './lib';
import Admin from './Admin';

const btn='inline-flex items-center justify-center h-12 px-7 font-display font-bold uppercase tracking-wider text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber';
export const primary=btn+' bg-amber text-ink hover:bg-[#e6b55c]';
export const ghost=btn+' border border-bone/40 text-bone hover:bg-bone hover:text-ink';
export const off=btn+' bg-panel text-mute cursor-not-allowed';
const h2='font-display font-bold uppercase leading-[.9] text-5xl md:text-7xl';
const NAV:[string,string][]=[['/','Home'],['/about','About the Game'],['/features','Features'],['/media','Media'],['/updates','Updates'],['/download','Download']];
const Empty=({children}:{children:string})=><p className="bg-panel text-mute p-8 max-w-xl">{children}</p>;

function DL({r,label}:{r?:Release;label:string}){
  const [s,set]=useState(false);
  if(!r)return <button disabled className={off}>Not available yet</button>;
  return <a href={r.url} download={r.fileName} onClick={()=>{set(true);setTimeout(()=>set(false),6000)}} className={primary}>{s?'Starting download…':label}</a>;
}

function Nav({route,solid}:{route:string;solid:boolean}){
  const [open,setOpen]=useState(false);
  const bg=solid||open||route!=='/'?'bg-ink':'bg-transparent';
  return <header className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${bg}`}>
    <div className="mx-auto max-w-7xl px-5 h-20 flex items-center justify-between">
      <a href="#/" className="flex items-center gap-3" aria-label="Atomic Frontline home"><img src="/brand/logo-256.webp" alt="" className="size-11 object-cover object-[50%_30%]"/><span className="font-display font-bold uppercase tracking-widest text-xl whitespace-nowrap max-[479px]:sr-only">Atomic Frontline</span></a>
      <nav className="hidden lg:flex items-center gap-8" aria-label="Main">
        {NAV.slice(0,-1).map(([p,l])=><a key={p} href={'#'+p} aria-current={route===p?'page':undefined} className={`font-display uppercase tracking-wider text-lg py-2 border-b-2 transition-colors ${route===p?'border-amber text-bone':'border-transparent text-mute hover:text-bone'}`}>{l}</a>)}
        <a href="#/download" className={primary+' !h-10 !px-5 !text-base'}>Download</a>
      </nav>
      <a href="#/download" className={primary+' lg:hidden !h-10 !px-4 !text-base ml-auto mr-3'}>Download</a>
      <button className="lg:hidden size-11 grid place-items-center" aria-expanded={open} aria-label="Menu" onClick={()=>setOpen(!open)}>
        <span className="block w-6 space-y-1.5"><i className="block h-0.5 bg-bone"/><i className="block h-0.5 bg-bone"/><i className="block h-0.5 bg-bone"/></span></button>
    </div>
    {open&&<nav className="lg:hidden bg-ink px-5 pb-8 flex flex-col" aria-label="Mobile">
      {NAV.map(([p,l])=><a key={p} href={'#'+p} onClick={()=>setOpen(false)} className={`font-display uppercase text-3xl py-3 ${route===p?'text-amber':'text-bone'}`}>{l}</a>)}</nav>}
  </header>;
}

function Footer({c,rs}:{c:Content;rs:Release[]}){
  const soc=lines(c.socials);
  return <footer className="bg-panel mt-32"><div className="mx-auto max-w-7xl px-5 py-16 grid gap-12 md:grid-cols-4">
    <div><img src="/brand/logo-256.webp" alt="Atomic Frontline" className="size-20 object-cover object-[50%_30%]"/></div>
    <div><h3 className="font-display uppercase text-xl mb-3">Explore</h3>{NAV.map(([p,l])=><a key={p} href={'#'+p} className="block text-mute hover:text-bone py-1">{l}</a>)}</div>
    <div><h3 className="font-display uppercase text-xl mb-3">Download</h3>
      {(['pc-setup','pc-portable','android'] as const).map(p=>{const r=latest(rs,p);return r?<a key={p} href={r.url} download={r.fileName} className="block text-mute hover:text-bone py-1">{PLATFORM_LABEL[p]} {r.version}</a>:<span key={p} className="block text-mute/50 py-1">{PLATFORM_LABEL[p]} (not available)</span>})}</div>
    <div><h3 className="font-display uppercase text-xl mb-3">Official channels</h3>
      {soc.length?soc.map(([n,u])=><a key={n} href={u} rel="noopener" className="block text-mute hover:text-bone py-1">{n}</a>):<p className="text-mute/60">No channels added yet.</p>}</div>
  </div><p className="mx-auto max-w-7xl px-5 pb-10 text-mute text-sm">© {new Date().getFullYear()} Atomic Frontline. All rights reserved.</p></footer>;
}

function Home({c,rs,media}:{c:Content;rs:Release[];media:Media[]}){
  const feats=lines(c.features).slice(0,4),pc=latest(rs,'pc-setup')||latest(rs,'pc-portable'),and=latest(rs,'android');
  const newest=[...rs].sort((a,b)=>b.date.localeCompare(a.date))[0];
  return <>
    <section className="relative min-h-[100svh] overflow-hidden flex items-end">
      <img src={c.heroUrl||'/brand/key-visual.webp'} alt="Soldier in Atomic Frontline armour" fetchPriority="high" className="drift absolute right-0 top-0 h-full w-full lg:w-[62%] object-cover object-[60%_30%] lg:[mask-image:linear-gradient(to_right,transparent,#000_30%)]"/>
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent lg:via-ink/40"/><div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent"/>
      <div className="relative mx-auto max-w-7xl w-full px-5 pb-20 lg:pb-28">
        <h1 className="font-display font-bold uppercase leading-[.85] text-[22vw] sm:text-[15vw] lg:text-[10rem]">Atomic<br/>Frontline</h1>
        <p className="mt-6 max-w-md text-lg text-bone/85">{c.tagline||'The official Atomic Frontline website.'}</p>
        <div className="mt-8 flex flex-wrap gap-4"><a href="#/download" className={primary}>Download game</a><a href="#/about" className={ghost}>Explore game</a></div>
      </div></section>
    <section className="mx-auto max-w-7xl px-5 pt-32 grid lg:grid-cols-12 gap-12">
      <h2 className={h2+' lg:col-span-5'}>The game</h2>
      <div className="lg:col-span-6 lg:col-start-7">{c.about?<p className="text-xl leading-relaxed text-bone/85 whitespace-pre-line line-clamp-6">{c.about}</p>:<Empty>The game introduction has not been published yet.</Empty>}
        <a href="#/about" className="inline-block mt-6 text-amber font-display uppercase tracking-wider text-lg">Read the full overview</a></div></section>
    <section className="mx-auto max-w-7xl px-5 pt-32"><h2 className={h2}>Features</h2>
      <div className="mt-12 grid md:grid-cols-2 gap-x-16 gap-y-10">{feats.length?feats.map(([t,d,s])=><div key={t}><h3 className="font-display uppercase text-3xl">{t}{s?.toLowerCase()==='planned'&&<span className="ml-3 text-sm text-amber tracking-wider">Coming soon</span>}</h3><p className="mt-2 text-mute max-w-md">{d}</p></div>):<Empty>Features will be listed here once added in the admin dashboard.</Empty>}</div></section>
    <section className="mx-auto max-w-7xl px-5 pt-32"><div className="flex items-end justify-between"><h2 className={h2}>Media</h2><a href="#/media" className="text-amber font-display uppercase tracking-wider text-lg">Open gallery</a></div>
      <div className="mt-12">{media.length?<div className="grid md:grid-cols-3 gap-2">{media.slice(0,3).map(m=><Tile key={m.id} m={m} onOpen={()=>{location.hash='/media'}}/>)}</div>:<Empty>No screenshots yet. Real gameplay screenshots will appear here once uploaded.</Empty>}</div></section>
    <section className="mx-auto max-w-7xl px-5 pt-32 grid lg:grid-cols-12 gap-12">
      <div className="lg:col-span-5"><h2 className={h2}>Platforms</h2></div>
      <div className="lg:col-span-6 lg:col-start-7 divide-y divide-bone/10">
        <p className="py-5 flex justify-between font-display uppercase text-2xl"><span>Windows PC</span><span className={pc?'text-bone':'text-mute'}>{pc?`Version ${pc.version}`:'Coming soon'}</span></p>
        <p className="py-5 flex justify-between font-display uppercase text-2xl"><span>Android</span><span className={and?'text-bone':'text-mute'}>{and?`Version ${and.version}`:'Coming soon'}</span></p></div></section>
    <section className="mx-auto max-w-7xl px-5 pt-32"><h2 className={h2}>Latest update</h2>
      <div className="mt-10">{newest?<div className="max-w-2xl"><p className="font-display uppercase text-3xl text-amber">Version {newest.version}</p><p className="text-mute">{fmtDate(newest.date)}</p><p className="mt-4 whitespace-pre-line text-bone/85 line-clamp-5">{newest.notes||'No release notes provided.'}</p></div>:<Empty>No releases have been published yet.</Empty>}</div></section>
    <section className="mx-auto max-w-7xl px-5 pt-32 text-center"><h2 className={h2}>Get Atomic Frontline</h2><div className="mt-10"><a href="#/download" className={primary}>Go to download centre</a></div></section></>;
}

function Tile({m,onOpen}:{m:Media;onOpen:()=>void}){
  return <button onClick={onOpen} className="group relative block aspect-video overflow-hidden bg-panel text-left focus-visible:outline-2 focus-visible:outline-amber">
    {m.type==='video'?<video src={m.url} preload="metadata" muted className="size-full object-cover"/>:<img src={m.url} alt={m.caption||'Atomic Frontline media'} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105"/>}
    {m.type!=='screenshot'&&<span className="absolute left-3 top-3 bg-ink/90 px-2 py-1 text-xs uppercase tracking-wider text-amber">{m.type==='promo'?'Promotional artwork':'Video'}</span>}</button>;
}

function Gallery({media}:{media:Media[]}){
  const [i,setI]=useState<number|null>(null);const list=[...media].sort((a,b)=>b.at-a.at);
  useEffect(()=>{if(i===null)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setI(null);if(e.key==='ArrowRight')setI(x=>x===null?x:(x+1)%list.length);if(e.key==='ArrowLeft')setI(x=>x===null?x:(x-1+list.length)%list.length)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[i,list.length]);
  const cur=i===null?null:list[i];
  return <Page title="Media">{list.length?<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">{list.map((m,n)=><Tile key={m.id} m={m} onOpen={()=>setI(n)}/>)}</div>:<Empty>The gallery is empty. Screenshots and videos appear here after they are uploaded in the admin dashboard.</Empty>}
    {cur&&<div role="dialog" aria-modal="true" aria-label="Media viewer" className="fixed inset-0 z-50 bg-ink/95 grid place-items-center p-4" onClick={()=>setI(null)}>
      <div onClick={e=>e.stopPropagation()} className="max-w-6xl w-full">{cur.type==='video'?<video src={cur.url} controls autoPlay className="w-full max-h-[80vh]"/>:<img key={cur.id} src={cur.url} alt={cur.caption} className="w-full max-h-[80vh] object-contain"/>}
        <p className="mt-3 text-mute">{cur.caption}{cur.type==='promo'&&' (promotional artwork, not gameplay)'}</p></div>
      <button autoFocus className={ghost+' absolute top-4 right-4 !h-10 !px-4'} onClick={()=>setI(null)}>Close</button></div>}</Page>;
}

function Page({title,children}:{title:string;children:React.ReactNode}){
  return <main className="mx-auto max-w-7xl px-5 pt-36"><h1 className="font-display font-bold uppercase leading-[.85] text-5xl sm:text-7xl md:text-9xl mb-10 md:mb-14 break-words">{title}</h1>{children}</main>;
}

function Build({r,p,label}:{r?:Release;p:string;label:string}){
  return <div className="py-8 grid md:grid-cols-12 gap-6 items-start"><div className="md:col-span-8">
    <h3 className="font-display uppercase text-3xl">{p}</h3>
    {r?<dl className="mt-3 grid sm:grid-cols-2 gap-x-8 gap-y-1 text-mute"><div>Version <b className="text-bone font-semibold">{r.version}</b></div><div>Released <b className="text-bone font-semibold">{fmtDate(r.date)}</b></div><div>Size <b className="text-bone font-semibold">{fmtSize(r.size)}</b></div><div className="break-all">File <b className="text-bone font-semibold">{r.fileName}</b></div></dl>:<p className="mt-3 text-mute">No file has been uploaded for this build.</p>}
    {r?.requirements&&<p className="mt-4 text-mute whitespace-pre-line"><b className="text-bone font-semibold">Requirements</b>{'\n'}{r.requirements}</p>}</div>
    <div className="md:col-span-4 md:text-right"><DL r={r} label={label}/></div></div>;
}

function Download({rs}:{rs:Release[]}){
  const hist=[...rs].sort((a,b)=>b.date.localeCompare(a.date));
  return <Page title="Download centre">
    <section className="grid lg:grid-cols-12 gap-10"><h2 className={h2+' lg:col-span-4'}>PC</h2><div className="lg:col-span-8 divide-y divide-bone/10">
      <Build r={latest(rs,'pc-setup')} p="Windows installer" label="Download for PC"/><Build r={latest(rs,'pc-portable')} p="Windows portable" label="Download portable"/></div></section>
    <section className="grid lg:grid-cols-12 gap-10 mt-24"><h2 className={h2+' lg:col-span-4'}>Android</h2><div className="lg:col-span-8"><Build r={latest(rs,'android')} p="Android APK" label="Download APK"/>{!latest(rs,'android')&&<p className="text-amber font-display uppercase tracking-wider text-lg">Coming soon</p>}</div></section>
    <Updates hist={hist} embedded/></Page>;
}

function Updates({hist,embedded}:{hist:Release[];embedded?:boolean}){
  const groups=Object.values(hist.reduce((m,r)=>{const k=r.version+'|'+r.date;(m[k]??=[]).push(r);return m},{} as Record<string,Release[]>));
  const body=<div className="divide-y divide-bone/10">{groups.length?groups.map(g=><article key={g[0].id} className="py-8 grid md:grid-cols-12 gap-4"><div className="md:col-span-3"><p className="font-display uppercase text-3xl text-amber">{g[0].version}</p><p className="text-mute">{g[0].date?fmtDate(g[0].date):''}</p><p className="text-mute text-sm">{g.map(x=>PLATFORM_LABEL[x.platform]).join(' · ')}</p></div><p className="md:col-span-8 whitespace-pre-line text-bone/85">{g.find(x=>x.notes)?.notes||'No release notes provided.'}</p></article>):<Empty>No versions have been published yet.</Empty>}</div>;
  return embedded?<section className="mt-28"><h2 className={h2+' mb-8'}>Version history</h2>{body}</section>:<Page title="Updates">{body}</Page>;
}

function Text({title,text,empty}:{title:string;text?:string;empty:string}){
  return <Page title={title}>{text?<p className="max-w-3xl text-xl leading-relaxed text-bone/85 whitespace-pre-line">{text}</p>:<Empty>{empty}</Empty>}</Page>;
}

export default function App(){
  const [route,setRoute]=useState(location.hash.slice(1)||'/');const [solid,setSolid]=useState(false);
  const c=useContent(),rs=useCol<Release>('releases'),media=useCol<Media>('media'),gh=useGithubReleases();
  useEffect(()=>{const h=()=>{setRoute(location.hash.slice(1)||'/');scrollTo(0,0)};const s=()=>setSolid(scrollY>40);addEventListener('hashchange',h);addEventListener('scroll',s,{passive:true});return()=>{removeEventListener('hashchange',h);removeEventListener('scroll',s)}},[]);
  useEffect(()=>{document.title=(NAV.find(n=>n[0]===route)?.[1]||'Admin')+' | Atomic Frontline'},[route]);
  const R=[...(rs||[]),...(gh||[])].filter((r,i,a)=>a.findIndex(x=>x.url===r.url)===i),M=media||[],loading=rs===null||gh===null;
  const feats=lines(c.features);
  return <div className="min-h-screen"><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-amber focus:text-ink focus:p-3">Skip to content</a>
    <Nav route={route} solid={solid}/><div id="main">
    {route==='/'&&<Home c={c} rs={R} media={M}/>}
    {route==='/about'&&<Text title="About the game" text={c.about} empty="The game overview has not been published yet."/>}
    {route==='/features'&&<Page title="Features">{feats.length?<div className="divide-y divide-bone/10">{feats.map(([t,d,s])=><div key={t} className="py-8 grid md:grid-cols-12 gap-4"><h3 className="md:col-span-4 font-display uppercase text-4xl">{t}</h3><p className="md:col-span-7 text-bone/85 text-lg">{d}{s?.toLowerCase()==='planned'&&<span className="block mt-2 text-amber font-display uppercase tracking-wider">Coming soon</span>}</p></div>)}</div>:<Empty>No features have been published yet.</Empty>}</Page>}
    {route==='/media'&&<Gallery media={M}/>}
    {route==='/updates'&&(loading?<Page title="Updates"><p className="text-mute">Loading…</p></Page>:<Updates hist={[...R].sort((a,b)=>b.date.localeCompare(a.date))}/>)}
    {route==='/download'&&(loading?<Page title="Download centre"><p className="text-mute">Loading…</p></Page>:<Download rs={R}/>)}
    {route==='/admin'&&<Admin rs={R} media={M} c={c}/>}
    {!NAV.some(n=>n[0]===route)&&route!=='/admin'&&<Page title="Not found"><p className="text-mute mb-6">That page does not exist.</p><a href="#/" className={primary}>Back to home</a></Page>}
    </div><Footer c={c} rs={R}/></div>;
}
