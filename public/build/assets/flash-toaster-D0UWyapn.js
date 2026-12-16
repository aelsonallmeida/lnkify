import{K as p,r as a,j as s}from"./app-Bd9ThhZO.js";import{C as m}from"./circle-check-D3V4SNH5.js";import{c as n}from"./createLucideIcon-Bc5zqoI8.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]],u=n("TriangleAlert",d);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],f=n("X",x);function k(){const{flash:t}=p().props,[c,r]=a.useState([]);return a.useEffect(()=>{const e=[];if(t!=null&&t.sucesso&&e.push({id:Date.now(),tipo:"sucesso",texto:t.sucesso}),t!=null&&t.erro&&e.push({id:Date.now()+1,tipo:"erro",texto:t.erro}),!e.length)return;r(o=>[...o,...e]);const i=setTimeout(()=>r(o=>o.filter(l=>!e.includes(l))),6e3);return()=>clearTimeout(i)},[t]),s.jsx("div",{"aria-live":"polite",className:"pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2",children:c.map(e=>s.jsxs("div",{role:e.tipo==="erro"?"alert":"status",className:"surface animate-in slide-in-from-bottom-2 fade-in pointer-events-auto flex items-start gap-3 p-4 text-sm",children:[e.tipo==="sucesso"?s.jsx(m,{className:"text-success mt-0.5 size-5 shrink-0"}):s.jsx(u,{className:"text-destructive mt-0.5 size-5 shrink-0"}),s.jsx("p",{className:"flex-1 leading-relaxed",children:e.texto}),s.jsx("button",{type:"button","aria-label":"Fechar aviso",className:"text-muted-foreground hover:text-foreground",onClick:()=>r(i=>i.filter(o=>o.id!==e.id)),children:s.jsx(f,{className:"size-4"})})]},e.id))})}export{k as F,u as T,f as X};
