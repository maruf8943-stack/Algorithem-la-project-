// Same data and Dijkstra logic as main.c
const names=["Chashara","Fatullah","Signboard","Siddhirganj","Kanchpur","Bandar","Sonargaon","Rupganj"];
const risk=[3,6,4,7,8,2,1,3];
const pos=[[170,230],[70,310],[110,110],[270,140],[390,140],[230,330],[470,310],[530,70]];
const roads=[[0,1,4],[0,2,6],[0,3,5],[0,5,3],[1,2,5],[2,3,4],[2,4,7],[3,4,4],[5,6,11],[4,6,8],[4,7,14],[6,7,16]];
const $=id=>document.getElementById(id), avoid=new Set();

function route(s,d,pen){
  const cost=names.map(()=>Infinity), parent=[], done=new Set();
  cost[s]=0;
  while(true){
    let u=-1;
    cost.forEach((c,i)=>{if(!done.has(i)&&c<Infinity&&(u<0||c<cost[u]))u=i;});
    if(u<0)break;
    done.add(u);
    for(const [a,b,km] of roads){
      const v=a===u?b:b===u?a:-1;
      if(v<0||done.has(v)||avoid.has(v))continue;
      const nc=cost[u]+km+pen*risk[v];
      if(nc<cost[v]){cost[v]=nc;parent[v]=u;}
    }
  }
  if(cost[d]===Infinity)return null;
  const path=[d];
  while(path[0]!==s)path.unshift(parent[path[0]]);
  return path;
}
const has=(p,a,b)=>p&&p.some((x,i)=>(x===a&&p[i+1]===b)||(x===b&&p[i+1]===a));
function info(title,p){
  if(!p)return `<p><b>${title}:</b> no route. Untick an area to avoid.</p>`;
  const km=roads.filter(r=>has(p,r[0],r[1])).reduce((t,r)=>t+r[2],0);
  const top=Math.max(0,...p.slice(1).map(i=>risk[i]));
  return `<p><b>${title}:</b> ${p.map(i=>names[i]).join(" → ")}<br>${km} km, highest risk entered: ${top}</p>`;
}
function quickSort(a){
  if(a.length<2)return a;
  const [p,...rest]=a;
  return [...quickSort(rest.filter(i=>risk[i]>risk[p])),p,...quickSort(rest.filter(i=>risk[i]<=risk[p]))];
}
function kruskal(){
  const p=names.map((_,i)=>i), find=x=>p[x]===x?x:(p[x]=find(p[x]));
  return [...roads].sort((x,y)=>x[2]-y[2]).filter(([a,b])=>{
    const x=find(a),y=find(b);
    if(x===y)return false;
    p[x]=y;return true;
  });
}
function draw(){
  const s=+$("from").value,d=+$("to").value,pen=+$("penalty").value;
  $("pv").textContent=pen;
  // start and destination can never be blocked
  const held=[s,d].filter(i=>avoid.delete(i));
  const safe=route(s,d,pen), short=route(s,d,0);
  held.forEach(i=>avoid.add(i));
  let lines="",top="",labels="";
  for(const [a,b,km] of roads){
    const c=`x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}"`;
    lines+=`<line ${c}/>`;
    if(has(safe,a,b))top+=`<line class="safe" ${c}/>`;
    if(has(short,a,b))top+=`<line class="short" ${c}/>`;
    labels+=`<text class="km" x="${(pos[a][0]+pos[b][0])/2}" y="${(pos[a][1]+pos[b][1])/2-7}">${km} km</text>`;
  }
  const tree=$("mst").checked?kruskal():[];
  for(const [a,b] of tree)top+=`<line class="tree" x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}"/>`;
  $("total").textContent=tree.length?`Blue network: ${tree.reduce((t,r)=>t+r[2],0)} km`:"";
  $("rank").innerHTML=quickSort(names.map((_,i)=>i)).map(i=>`<li>${names[i]} (${risk[i]})</li>`).join("");
  const nodes=pos.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="17" class="${avoid.has(i)?"off":""}" style="${avoid.has(i)?"":`fill:hsl(355 75% ${98-risk[i]*5}%)`}"/><text x="${x}" y="${y+34}">${names[i]}</text>`).join("");
  $("map").innerHTML=lines+top+labels+nodes;
  $("result").innerHTML=info("Safer road",safe)+info("Shortest road",short);
}
names.forEach((n,i)=>{
  $("from").add(new Option(n,i)); $("to").add(new Option(n,i));
  const row=document.createElement("div");
  row.className="area";
  row.innerHTML=`<label><input type="checkbox"> ${n}</label><input type="number" min="0" max="10" value="${risk[i]}" aria-label="${n} risk">`;
  const [box,num]=row.querySelectorAll("input");
  box.onchange=()=>{box.checked?avoid.add(i):avoid.delete(i);draw();};
  num.oninput=()=>{risk[i]=Math.min(10,Math.max(0,+num.value||0));draw();};
  $("areas").append(row);
});
$("to").value=4;
["from","to","penalty","mst"].forEach(id=>$(id).oninput=draw);
draw();
