"use strict";
const $ = (id) => document.getElementById(id);
const symbols = {"+":"+", "-":"−", "*":"×", "/":"÷"};
let current = "0", left = null, operation = null, waiting = false, finished = false, busy = false;
let caption = "Pronto para calcular", history = [];
try { const saved = JSON.parse(localStorage.getItem("calc-history") || "[]"); if (Array.isArray(saved)) history = saved.filter(x => x && typeof x.expression === "string" && typeof x.result === "string").slice(0,30); } catch {}
function format(value) {
  if (/[eE]/.test(value)) {
    const [coefficient, exponent] = value.toLowerCase().split("e");
    const n = Number(exponent);
    if (Math.abs(n) > 12) return coefficient.replace(".", ",") + "e" + exponent;
    const [whole, fraction = ""] = coefficient.replace("-", "").split(".");
    const digits = whole + fraction, point = whole.length + n;
    value = (coefficient.startsWith("-") ? "-" : "") + (point <= 0 ? "0." + "0".repeat(-point) + digits : point >= digits.length ? digits + "0".repeat(point - digits.length) : digits.slice(0,point) + "." + digits.slice(point));
  }
  const [whole, fraction] = value.split(".");
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (fraction === undefined ? "" : "," + fraction);
}
function render() {
  const text = format(current);
  $("display").textContent = text;
  $("display").classList.toggle("compact", text.length > 15);
  $("expression").textContent = operation ? format(left) + " " + symbols[operation] : caption;
  document.querySelectorAll(".operator").forEach(btn=>btn.classList.toggle("active",waiting && btn.dataset.key===operation));
}
function saveHistory() { try { localStorage.setItem("calc-history", JSON.stringify(history)); } catch {} }
function renderHistory() {
  $("history").replaceChildren();
  if (!history.length) {
    const empty = document.createElement("div"); empty.className="empty";
    empty.innerHTML='<span class="empty-icon" aria-hidden="true">◷</span><strong>Nenhum cálculo ainda</strong><span>Os resultados aparecerão aqui.</span>';
    $("history").append(empty);
  }
  for (const entry of history) {
    const button=document.createElement("button");button.className="history-entry";
    const label=document.createElement("small");label.textContent=entry.expression;
    const result=document.createElement("strong");result.textContent=format(entry.result);
    button.append(label,result);button.onclick=()=>{if(busy)return;reset();current=entry.result;finished=true;caption="Resultado do histórico";render();};
    $("history").append(button);
  }
  $("clear-history").disabled=!history.length;
}
function reset() { current="0";left=null;operation=null;waiting=false;finished=false;caption="Pronto para calcular";$("error").textContent=""; }
async function calculate(a, op, b) {
  const response=await fetch("/api/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({a,operation:op,b})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error || "Falha no cálculo.");
  return data.result;
}
async function resolve() {
  const expression=format(left)+" "+symbols[operation]+" "+format(current)+" =";
  const result=await calculate(left,operation,current);
  history.unshift({expression,result});history=history.slice(0,30);saveHistory();renderHistory();
  current=result;operation=null;left=null;waiting=false;finished=true;caption=expression;
}
async function press(key) {
  if (busy) return;
  $("error").textContent="";
  if(key==="clear"){reset();render();return;}
  if(/^\d$/.test(key)||key==="."){
    if(waiting || finished || /[eE]/.test(current)){current="0";waiting=false;if(finished){caption="Pronto para calcular";}finished=false;}
    if(key==="."&&!current.includes(".")&&!/[eE]/.test(current)) current+=".";
    else if(key!=="."&&current.replace(/[-.]/g,"").length<16)current=current==="0"?key:current+key;
    render();return;
  }
  if(key==="backspace"){if(!waiting){current=/[eE]/.test(current)?"0":current.slice(0,-1)||"0";if(current==="-")current="0";finished=false;}render();return;}
  if(key==="sign"){if(waiting){current="0";waiting=false;}if(current!=="0") current=current.startsWith("-")?current.slice(1):"-"+current;finished=false;render();return;}
  if(key==="="&&(!operation||waiting))return;
  busy=true;$("keys").setAttribute("aria-busy","true");
  try {
    if(key==="percent"){
      if(waiting){current="0";waiting=false;}
      current=await calculate(current,"/","100");finished=!operation;
    }else if(key==="="){
      await resolve();
    }else if(key in symbols){
      if(operation&&!waiting)await resolve();
      operation=key;left=current;waiting=true;finished=false;
    }
  }catch(error){$("error").textContent=error instanceof TypeError?"Não foi possível conectar ao motor Python. Tente novamente.":error.message;left=null;operation=null;waiting=false;finished=true;caption="Revise o cálculo";}
  finally{busy=false;$("keys").removeAttribute("aria-busy");render();}
}
$("keys").addEventListener("click",event=>{const key=event.target.closest("button")?.dataset.key;if(key)press(key);});
document.addEventListener("keydown",event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))return;
  if((event.key==="Enter"||event.key===" ")&&event.target.closest("button,a")){if(event.key===" "||!event.target.closest("#keys"))return;}
  const key=({Enter:"=",Escape:"clear",Backspace:"backspace",Delete:"clear",",":".","%":"percent"})[event.key]||event.key;
  if(/^\d$/.test(key)||key in symbols||[".","=","clear","backspace","percent"].includes(key)){event.preventDefault();press(key);}
});
$("clear-history").onclick=()=>{history=[];saveHistory();renderHistory();};
function setTheme(theme){document.documentElement.dataset.theme=theme;$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label",theme==="dark"?"Ativar tema claro":"Ativar tema escuro");try{localStorage.setItem("calc-theme",theme);}catch{}}
let theme="dark";try{theme=localStorage.getItem("calc-theme")==="light"?"light":"dark";}catch{}
setTheme(theme);$("theme").onclick=()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");
render();renderHistory();
