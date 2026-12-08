/// <reference types="vite/client" />
import {initializeApp} from 'firebase/app';import {getAuth} from 'firebase/auth';
import {getFirestore,collection,doc,onSnapshot} from 'firebase/firestore';import {useEffect,useState} from 'react';
import {GITHUB} from './config';
const e=import.meta.env;
const app=e.VITE_FB_API_KEY?initializeApp({apiKey:e.VITE_FB_API_KEY,authDomain:e.VITE_FB_AUTH_DOMAIN,projectId:e.VITE_FB_PROJECT_ID,storageBucket:e.VITE_FB_STORAGE_BUCKET,appId:e.VITE_FB_APP_ID}):null;
export const fb=app?{auth:getAuth(app),db:getFirestore(app)}:null;
export type Platform='android'|'pc-setup'|'pc-portable';
export type Release={id:string;platform:Platform;version:string;date:string;notes:string;requirements:string;fileName:string;size:number;url:string;path:string};
export type Media={id:string;type:'screenshot'|'promo'|'video';caption:string;url:string;path:string;at:number};
export type Content={tagline?:string;about?:string;features?:string;socials?:string;heroUrl?:string;heroPath?:string};
export const PLATFORM_LABEL:Record<Platform,string>={android:'Android APK','pc-setup':'Windows installer','pc-portable':'Windows portable'};
export const fmtSize=(b:number)=>b>=1073741824?(b/1073741824).toFixed(2)+' GB':(b/1048576).toFixed(1)+' MB';
export const fmtDate=(d:string)=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
export const lines=(s='')=>s.split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(p=>p[0]);
export const latest=(rs:Release[],p:Platform)=>rs.filter(r=>r.platform===p).sort((a,b)=>b.date.localeCompare(a.date)||b.version.localeCompare(a.version))[0];
export function useCol<T>(name:string):T[]|null{const[d,setD]=useState<T[]|null>(null);
 useEffect(()=>{if(!fb){setD([]);return}return onSnapshot(collection(fb.db,name),s=>setD(s.docs.map(x=>({id:x.id,...x.data()}) as T)),()=>setD([]))},[name]);return d}
export function useContent():Content{const[c,setC]=useState<Content>({});
 useEffect(()=>{if(!fb)return;return onSnapshot(doc(fb.db,'site','content'),s=>setC((s.data()||{}) as Content),()=>{})},[]);return c}

export async function checkAsset(link:string){
  const m=link.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/releases\/download\/([^/]+)\/([^/?#]+)$/);
  if(!m)throw new Error('Use a GitHub release file link: https://github.com/OWNER/REPO/releases/download/TAG/FILE');
  const[,o,r,tag,file]=m;const res=await fetch(`https://api.github.com/repos/${o}/${r}/releases/tags/${tag}`);
  if(!res.ok)throw new Error(res.status===404?'Release not found. It must be published (not a draft) in a public repo.':'GitHub check failed ('+res.status+'). Try again later.');
  const j=await res.json() as {assets:{name:string;size:number;browser_download_url:string}[]};
  const a=j.assets.find(x=>x.name===decodeURIComponent(file));
  if(!a)throw new Error('That file is not attached to the release.');
  return{name:a.name,size:a.size,url:a.browser_download_url}}

type Gh={tag_name:string;draft:boolean;body:string|null;published_at:string|null;assets:{id:number;name:string;size:number;browser_download_url:string}[]};
const kind=(n:string):Platform|null=>/\.apk$/i.test(n)?'android':/\.exe$/i.test(n)?(/portable/i.test(n)?'pc-portable':/setup|install/i.test(n)?'pc-setup':null):null;
const CK='af-gh-releases';
const readCache=():Release[]|null=>{try{const c=JSON.parse(localStorage.getItem(CK)||'null');return c&&Date.now()-c.t<6e5?c.d:null}catch{return null}};
/** Real builds read live from the repo's published GitHub Releases. Null while loading. */
export function useGithubReleases():Release[]|null{
  const[d,setD]=useState<Release[]|null>(readCache);
  useEffect(()=>{if(d)return;let live=true;
    fetch(`https://api.github.com/repos/${GITHUB.owner}/${GITHUB.repo}/releases?per_page=30`,{headers:{Accept:'application/vnd.github+json'}})
      .then(r=>r.ok?r.json():Promise.reject(new Error('gh')))
      .then((j:Gh[])=>{const out:Release[]=[];for(const r of j){if(r.draft)continue;for(const a of r.assets){const p=kind(a.name);if(p)out.push({id:'gh-'+a.id,platform:p,version:r.tag_name.replace(/^v/i,''),date:(r.published_at||'').slice(0,10),notes:r.body||'',requirements:'',fileName:a.name,size:a.size,url:a.browser_download_url,path:''})}}
        try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),d:out}))}catch{}if(live)setD(out)})
      .catch(()=>{if(live)setD([])});
    return()=>{live=false}},[]);
  return d}
