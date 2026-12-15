import{K as d,r as a,j as s}from"./app-DgRyS5uN.js";import{c}from"./createLucideIcon-D-VuTezB.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]],p=c("CircleCheck",m);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]],x=c("TriangleAlert",u);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],f=c("X",h);function g(){const{flash:t}=d().props,[n,i]=a.useState([]);return a.useEffect(()=>{const e=[];if(t!=null&&t.sucesso&&e.push({id:Date.now(),tipo:"sucesso",texto:t.sucesso}),t!=null&&t.erro&&e.push({id:Date.now()+1,tipo:"erro",texto:t.erro}),!e.length)return;i(o=>[...o,...e]);const r=setTimeout(()=>i(o=>o.filter(l=>!e.includes(l))),6e3);return()=>clearTimeout(r)},[t]),s.jsx("div",{"aria-live":"polite",className:"pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2",children:n.map(e=>s.jsxs("div",{role:e.tipo==="erro"?"alert":"status",className:"surface animate-in slide-in-from-bottom-2 fade-in pointer-events-auto flex items-start gap-3 p-4 text-sm",children:[e.tipo==="sucesso"?s.jsx(p,{className:"text-success mt-0.5 size-5 shrink-0"}):s.jsx(x,{className:"text-destructive mt-0.5 size-5 shrink-0"}),s.jsx("p",{className:"flex-1 leading-relaxed",children:e.texto}),s.jsx("button",{type:"button","aria-label":"Fechar aviso",className:"text-muted-foreground hover:text-foreground",onClick:()=>i(r=>r.filter(o=>o.id!==e.id)),children:s.jsx(f,{className:"size-4"})})]},e.id))})}export{p as C,g as F,f as X};
