import { readFile, writeFile } from 'node:fs/promises'
const projects = [
  {
    "name": "Micromouse",
    "repo": "fcte-pi1/2026.2_PI1_Grupo2_Diogo"
  },
  {
    "name": "Oficina Chat",
    "repo": "Jvezyk/oficina_chat"
  },
  {
    "name": "GoStudy",
    "repo": "FGA0138-MDS-Ajax/2026.1-T03-Turing"
  },
  {
    "name": "VidaXP",
    "repo": "Jvezyk/VidaXp---analytics"
  },
  {
    "name": "NEXO",
    "repo": "Jvezyk/N.E.X.O"
  }
]
const themes = {
  "light": {
    "paper": "#f2f0ea",
    "ink": "#181d1b",
    "muted": "#53635c",
    "line": "#a9b6ad",
    "blue": "#235fa7",
    "pale": "#dce6e9",
    "grid": "#b1beb1"
  },
  "dark": {
    "paper": "#181f20",
    "ink": "#f2f0ea",
    "muted": "#b3c4c0",
    "line": "#536d70",
    "blue": "#83c0ff",
    "pale": "#293d48",
    "grid": "#546b6a"
  }
}
function svg(w,h,c,body,style=""){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><defs><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="${c.grid}" opacity=".36"/></pattern></defs><style>text{font-family:Arial,sans-serif}.mono{font-family:monospace;letter-spacing:1.1px}.serif{font-family:Georgia,serif;font-weight:bold}${style}</style><rect width="${w}" height="${h}" rx="3" fill="${c.paper}"/>${body}</svg>`}
function cleanTitle(s){return s.replace(/[\r\n\t]/g," ").replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:ghp_|sk-|github_pat_)\S+/gi,"[omitido]").replace(/[\[\]<>|`*_\\]/g," ").trim().slice(0,112)||"Atualização de código";}
function logBlock(rows,day){const sorted=[...rows].sort((a,b)=>b.date.localeCompare(a.date));const recent=sorted.slice(0,6);return ["<!-- ENGINEERING_LOG:START -->",`<sub>Última coleta: ${day} UTC · commits públicos de autoria identificada, sem merges.</sub>`,"",...recent.map(x=>`- **${x.project}** · ${cleanTitle(x.title)} · [${x.sha.slice(0,7)}](https://github.com/${x.repo}/commit/${x.sha}) · ${x.date.slice(0,10)}`),...(recent.length?[]:["Nenhuma atividade pública encontrada na coleta."]),"<!-- ENGINEERING_LOG:END -->"].join("\n")}
function activitySvg(rows,day,projects,c){const end=Date.parse(day+"T00:00:00Z"),start=end-83*86400000;const w=1000,h=274;let body=`<title>Atividade pública selecionada — últimas 12 janelas de sete dias</title><text x="30" y="31" class="mono" font-size="12" fill="${c.muted}">03 / TRAÇOS DE DESENVOLVIMENTO</text><text x="970" y="31" text-anchor="end" class="mono" font-size="11" fill="${c.muted}">${day} UTC</text>`;const totals=Array(12).fill(0);projects.forEach((p,i)=>{const counts=Array(12).fill(0);rows.filter(r=>r.repo===p.repo).forEach(r=>{const t=Date.parse(r.date),idx=Math.floor((t-start)/604800000);if(idx>=0&&idx<12)counts[idx]++});body+=`<text x="30" y="${72+i*31}" font-size="14" fill="${c.ink}">${p.name}</text>`;counts.forEach((n,j)=>{totals[j]+=n;const x=240+j*58;body+=`<rect x="${x}" y="${54+i*31}" width="45" height="23" rx="2" fill="${n?c.blue:c.pale}" fill-opacity="${n?Math.min(.96,.32+n*.15):.8}" stroke="${c.line}" stroke-opacity=".55"><title>${p.name}: ${n} commits, janela ${j+1}</title></rect>`;if(n)body+=`<text x="${x+22.5}" y="${70+i*31}" text-anchor="middle" font-size="11" fill="${c.paper}" font-weight="bold">${n}</text>`})});body+=`<path d="M30 220H970" stroke="${c.line}"/><text x="30" y="242" class="mono" font-size="10" fill="${c.muted}">12 JANELAS DE 7 DIAS / RAMO PADRÃO / ATÉ 100 COMMITS POR REPOSITÓRIO</text><text x="30" y="259" font-size="11" fill="${c.muted}">Sem atividade não significa ausência de trabalho. Repositórios privados e merges excluídos.</text>`;return svg(w,h,c,body)}
const esc = s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const token=process.env.GITHUB_TOKEN
async function api(path){
 const response=await fetch('https://api.github.com'+path,{headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(token?{Authorization:'Bearer '+token}:{})}})
 if(!response.ok)throw new Error('GitHub API returned '+response.status+' for '+path)
 return response.json()
}
const rows=[]
for(const p of projects){
 const info=await api('/repos/'+p.repo)
 if(info.private!==false||info.visibility!=='public')throw new Error('Public visibility check failed for '+p.repo)
 const commits=await api('/repos/'+p.repo+'/commits?author=Jvezyk&per_page=100')
 if(!Array.isArray(commits))throw new Error('Invalid commit response')
 for(const c of commits){if(c.parents?.length!==1||c.author?.login?.toLowerCase()!=='jvezyk')continue; if(!/^[a-f0-9]{40}$/.test(c.sha)||!Number.isFinite(Date.parse(c.commit.author.date)))continue;rows.push({repo:p.repo,project:p.name,sha:c.sha,date:c.commit.author.date,title:c.commit.message.split('\n')[0]})}
}
const day=new Date().toISOString().slice(0,10)
const readme=await readFile('README.md','utf8')
const marker=/<!-- ENGINEERING_LOG:START -->[\s\S]*?<!-- ENGINEERING_LOG:END -->/
if(!marker.test(readme))throw new Error('Engineering log markers missing')
const updated=readme.replace(marker,()=>logBlock(rows,day))
const assets=Object.entries(themes).map(([theme,c])=>['assets/activity-'+theme+'.svg',activitySvg(rows,day,projects,c)])
await writeFile('README.md',updated)
for(const [path,body] of assets)await writeFile(path,body)
console.log('Updated public engineering snapshot:',rows.length,'observed non-merge commits')
