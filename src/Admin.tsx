import {useEffect,useRef,useState} from 'react';import type {FormEvent,ReactNode} from 'react';
import {signInWithPopup,GoogleAuthProvider,signOut,onAuthStateChanged} from 'firebase/auth';import type {User} from 'firebase/auth';
import {addDoc,collection,deleteDoc,doc,getDoc,setDoc} from 'firebase/firestore';
import {fb,PLATFORM_LABEL,fmtSize,checkAsset} from './lib';import type {Release,Media,Content,Platform} from './lib';
import {primary,off} from './App';

const inp='w-full bg-panel text-bone h-11 px-3 focus-visible:outline-2 focus-visible:outline-amber';
const F=({l,children}:{l:string;children:ReactNode})=><label className="block mb-4"><span className="block text-mute text-sm mb-1">{l}</span>{children}</label>;
const msgOf=(e:unknown)=>(e as Error).message||'Unknown error';

function ReleaseForm(){
  const [st,setSt]=useState('');const [busy,setBusy]=useState(false);
  async function go(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget,f=new FormData(form);setBusy(true);setSt('Checking the file on GitHub…');
    try{const platform=f.get('platform') as Platform,version=String(f.get('version')).trim();const a=await checkAsset(String(f.get('link')).trim());
      await addDoc(collection(fb!.db,'releases'),{platform,version,date:f.get('date'),notes:f.get('notes'),requirements:f.get('requirements'),fileName:a.name,size:a.size,url:a.url,path:''});
      setSt(`Published. Verified ${a.name}, ${fmtSize(a.size)}.`);form.reset()}catch(err){setSt('Not published: '+msgOf(err))}setBusy(false)}
  return <form onSubmit={go}><h2 className="font-display uppercase text-3xl mb-4">Publish a release</h2>
    <F l="Build"><select name="platform" className={inp}>{(Object.keys(PLATFORM_LABEL) as Platform[]).map(p=><option key={p} value={p}>{PLATFORM_LABEL[p]}</option>)}</select></F>
    <F l="Version"><input name="version" required className={inp} placeholder="1.0.0"/></F>
    <F l="Release date"><input name="date" type="date" required defaultValue={new Date().toISOString().slice(0,10)} className={inp}/></F>
    <F l="Requirements (shown on the download page)"><textarea name="requirements" rows={3} className={inp+' h-auto py-2'}/></F>
    <F l="Release notes"><textarea name="notes" rows={4} className={inp+' h-auto py-2'}/></F>
    <F l="GitHub release file link. Name and size are verified from GitHub."><input name="link" type="url" required className={inp} placeholder="https://github.com/…/releases/download/v1.0.0/file.exe"/></F>
    <button disabled={busy} className={busy?off:primary}>{busy?'Checking…':'Verify and publish'}</button><p className="mt-3 text-mute" role="status">{st}</p></form>;
}

function MediaForm(){
  const [st,setSt]=useState('');const [busy,setBusy]=useState(false);
  async function go(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget,f=new FormData(form);setBusy(true);setSt('Checking link…');
    try{const raw=String(f.get('link')).trim();const url=raw.startsWith('https://github.com/')?(await checkAsset(raw)).url:raw;if(!/^https:\/\//.test(url))throw new Error('Use an https link.');
      await addDoc(collection(fb!.db,'media'),{type:f.get('type'),caption:f.get('caption'),url,path:'',at:Date.now()});
      setSt('Added.');form.reset()}catch(err){setSt('Not added: '+msgOf(err))}setBusy(false)}
  return <form onSubmit={go}><h2 className="font-display uppercase text-3xl mb-4">Add media</h2>
    <F l="Type (promotional artwork is labelled as such on the site)"><select name="type" className={inp}><option value="screenshot">Gameplay screenshot</option><option value="promo">Promotional artwork</option><option value="video">Video</option></select></F>
    <F l="Caption"><input name="caption" className={inp}/></F>
    <F l="Image or video link (https). Files attached to a GitHub release work."><input name="link" type="url" required className={inp}/></F>
    <button disabled={busy} className={busy?off:primary}>{busy?'Checking…':'Add to gallery'}</button><p className="mt-3 text-mute" role="status">{st}</p></form>;
}

function ContentForm({c}:{c:Content}){
  const [st,setSt]=useState('');
  async function go(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);setSt('Saving…');
    try{const d:Content={tagline:String(f.get('tagline')),about:String(f.get('about')),features:String(f.get('features')),socials:String(f.get('socials'))};
      const hero=String(f.get('hero')||'').trim();if(hero)d.heroUrl=hero;
      await setDoc(doc(fb!.db,'site','content'),d,{merge:true});setSt('Saved.')}catch(err){setSt('Save failed: '+msgOf(err))}}
  return <form onSubmit={go} key={JSON.stringify(c)}><h2 className="font-display uppercase text-3xl mb-4">Site content</h2>
    <F l="Hero tagline"><input name="tagline" defaultValue={c.tagline} className={inp}/></F>
    <F l="Game overview (About page)"><textarea name="about" rows={6} defaultValue={c.about} className={inp+' h-auto py-2'}/></F>
    <F l="Features, one per line: Title | Description | planned (add “planned” for coming-soon features)"><textarea name="features" rows={6} defaultValue={c.features} className={inp+' h-auto py-2'}/></F>
    <F l="Official links, one per line: Name | URL"><textarea name="socials" rows={3} defaultValue={c.socials} className={inp+' h-auto py-2'}/></F>
    <F l="Hero artwork link (optional, https)"><input name="hero" type="url" defaultValue={c.heroUrl} className={inp}/></F>
    <button className={primary}>Save content</button><p className="mt-3 text-mute" role="status">{st}</p></form>;
}

export default function Admin({rs,media,c}:{rs:Release[];media:Media[];c:Content}){
  const [u,setU]=useState<User|null|undefined>(undefined);const [ok,setOk]=useState<boolean|null>(null);const [err,setErr]=useState('');
  const claim=useRef(false);const [code,setCode]=useState('');
  useEffect(()=>fb?onAuthStateChanged(fb.auth,async x=>{setU(x);setOk(null);if(claim.current)return;if(x){try{setOk((await getDoc(doc(fb!.db,'admins',x.uid))).exists())}catch{setOk(false)}}}):undefined,[]);
  async function google(){setErr('');if(!code.trim()){setErr('Enter the admin code first.');return}claim.current=true;
    try{const r=await signInWithPopup(fb!.auth,new GoogleAuthProvider());
      try{await setDoc(doc(fb!.db,'admins',r.user.uid),{code:code.trim(),email:r.user.email});setOk(true)}
      catch{await signOut(fb!.auth);setErr('Access denied. The admin code is wrong or this Google account is not allowed.')}
    }catch{setErr('Google sign-in was cancelled or failed.')}claim.current=false}
  const wrap=(n:ReactNode)=><main className="mx-auto max-w-7xl px-5 pt-36"><h1 className="font-display font-bold uppercase text-7xl mb-12">Admin</h1>{n}</main>;
  if(!fb)return wrap(<p className="bg-panel p-8 max-w-xl text-mute">The backend is not configured. Copy .env.example to .env, fill in your Firebase values and restart.</p>);
  if(u===undefined)return wrap(<p className="text-mute">Checking sign-in…</p>);
  if(!u)return wrap(<div className="max-w-sm"><F l="Admin code"><input type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} className={inp}/></F>
    <button className={primary+' w-full'} onClick={google}>Sign in with Google</button><p className="mt-3 text-amber" role="alert">{err}</p></div>);
  if(ok===null)return wrap(<p className="text-mute">Checking permissions…</p>);
  if(!ok)return wrap(<div><p className="text-mute mb-4">{u.email} is signed in but is not allowed to manage this site.</p><button className={primary} onClick={()=>signOut(fb!.auth)}>Sign out</button></div>);
  const delR=async(r:Release)=>{if(confirm(`Delete ${PLATFORM_LABEL[r.platform]} ${r.version} from the site? The file stays on GitHub.`)){await deleteDoc(doc(fb!.db,'releases',r.id))}};
  const delM=async(m:Media)=>{if(confirm('Delete this media item?')){await deleteDoc(doc(fb!.db,'media',m.id))}};
  return wrap(<div className="grid lg:grid-cols-3 gap-16"><div><ReleaseForm/></div><div><MediaForm/></div><div><ContentForm c={c}/></div>
    <section className="lg:col-span-3"><h2 className="font-display uppercase text-3xl mb-4">Published releases</h2>
      {rs.length?<ul className="divide-y divide-bone/10">{rs.map(r=><li key={r.id} className="py-3 flex flex-wrap justify-between gap-3"><span>{PLATFORM_LABEL[r.platform]} {r.version} · {r.fileName} · {fmtSize(r.size)}</span><button className="text-amber" onClick={()=>delR(r)}>Delete</button></li>)}</ul>:<p className="text-mute">None yet.</p>}
      <h2 className="font-display uppercase text-3xl mt-12 mb-4">Gallery items</h2>
      {media.length?<ul className="divide-y divide-bone/10">{media.map(m=><li key={m.id} className="py-3 flex justify-between gap-3"><span>{m.type} · {m.caption||m.path}</span><button className="text-amber" onClick={()=>delM(m)}>Delete</button></li>)}</ul>:<p className="text-mute">None yet.</p>}
      <button className="mt-12 text-mute underline" onClick={()=>signOut(fb!.auth)}>Sign out</button></section></div>);
}
