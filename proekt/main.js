"use strict";
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const paths = {
  up:"M5 19 19 5M6 5h13v13",right:"M3 12h18m-8-8 8 8-8 8",
  left:"M21 12H3m8-8-8 8 8 8",menu:"M3 6h18M3 12h18M3 18h18",
  sliders:"M2 7h3m5 0h12M2 17h12m5 0h3 M10 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  shield:"M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z M8 12l3 3 5-6",
  cpu:"M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
  pulse:"M2 12h5l4-9 4 18 3-9h4",
  truck:"M5 18H2V5h13v13H9m6-10h4l3 5v5h-2m-5 0h1M9 18a2 2 0 1 0-4 0 2 2 0 0 0 4 0m11 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0",
  reset:"M4 10a8 8 0 1 1 2 8 M4 4v6h6",pause:"M9 5v14m6-14v14",play:"M7 4v16l12-8Z",
  gpu:"M2 6h20v12H2zM11 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0m8 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  ram:"M2 7h20v10H2zM6 10v3m4-3v3m4-3v3m4-3v3M6 17v2m4-2v2m4-2v2m4-2v2",
  disk:"M3 12l3-8h12l3 8v7H3zM3 12h18M7 15.5h2"
};
function icon(key){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
}
all("[data-icon]").forEach(el => el.innerHTML = icon(el.dataset.icon));

// Меню и выпадающие разделы
function menu(open){
  $("nav").classList.toggle("open",open);
  $(".burger").setAttribute("aria-expanded",String(open));
  if(!open) all("nav details").forEach(el=>el.open=false);
}
$(".burger").onclick=()=>menu(!$("nav").classList.contains("open"));
document.addEventListener("click",event=>{
  if(!event.target.closest("header") || event.target.closest("a")) menu(false);
  all("nav details").forEach(item=>{if(!item.contains(event.target)) item.open=false;});
});
document.addEventListener("keydown",event=>{if(event.key==="Escape") menu(false);});

// Цены компонентов в рублях. Базовая стоимость модели включает корпус,
// плату AM5, охлаждение, блок питания, сборку и тестирование.
const parts=[
  {label:"Процессор",icon:"cpu",list:[["Ryzen 5 7500F",12900],["Ryzen 5 9600X",19900],["Ryzen 7 7800X3D",34900],["Ryzen 7 9800X3D",46900]]},
  {label:"Видеокарта",icon:"gpu",list:[["GeForce RTX 5060",35900],["GeForce RTX 5070",64900],["GeForce RTX 5070 Ti",94900],["GeForce RTX 5080",138900]]},
  {label:"Оперативная память",icon:"ram",list:[["32 ГБ DDR5",12000],["64 ГБ DDR5",24000]]},
  {label:"Накопитель",icon:"disk",list:[["SSD 1 ТБ NVMe",7100],["SSD 2 ТБ NVMe",13100],["SSD 4 ТБ NVMe",26100]]}
];
const models=[
  {id:"air",resolution:"Full HD",base:22000,options:[0,0,0,0],description:"Матовый корпус с сетчатой передней панелью. Для соревновательных игр и повседневных задач в Full HD.",fps:[220,90,68]},
  {id:"ice",resolution:"2K",base:30000,options:[1,1,0,0],description:"Светлая сборка для монитора 2560 × 1440. Подойдёт для сюжетных игр и монтажа коротких видео.",fps:[295,128,96]},
  {id:"pulse",resolution:"2K",base:35000,options:[2,2,0,1],description:"Панорамный корпус, фиолетовая подсветка и процессор с большим объёмом кэша. Для игр на мониторе с высокой частотой обновления и стримов.",fps:[395,161,125]},
  {id:"core",resolution:"4K",base:49000,options:[3,3,1,1],description:"Старшая модель с жидкостным охлаждением. Для игр в 4K, тяжёлых 3D-сцен и работы с видео.",fps:[455,198,154]}
];
const title=m=>"NEON "+m.id.toUpperCase();
const money=n=>n.toLocaleString("ru-RU")+" ₽";
const components=options=>options.map((n,i)=>parts[i].list[n]);
function cost(model,options=model.options){
  return money(components(options).reduce((sum,item)=>sum+item[1],model.base));
}
function extras(options){
  return "AM5 · "+(options[1]>1?"850":"750")+" Вт · "+(options[0]>1?"Жидкостное":"Воздушное")+" охлаждение";
}
function specs(m,detailed){
  return "<dl>"+components(m.options).map(([name],i)=>
    '<div><dt>'+(detailed?parts[i].label:'<i aria-label="'+parts[i].label+'">'+icon(parts[i].icon)+'</i>')+'</dt><dd>'+name+'</dd></div>'
  ).join("")+"</dl>";
}
let slide=0;
const sequence=[2,0,1,3];
function changeSlide(delta){
  slide=(slide+delta+sequence.length)%sequence.length;
  const m=models[sequence[slide]];
  $(".showcase").className="showcase "+m.id;
  $(".showcase").setAttribute("aria-label",title(m));
  $("#featured span").textContent=title(m);
  $("#num").textContent="0"+(slide+1);
  $(".track div").style.width=(slide+1)*25+"%";
}
$("#prev").onclick=()=>changeSlide(-1);
$("#next").onclick=()=>changeSlide(1);
$("#featured").onclick=()=>details(sequence[slide]);
function swipe(el,move){
  let x,y;
  el.addEventListener("touchstart",e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;},{passive:true});
  el.addEventListener("touchend",e=>{
    const dx=e.changedTouches[0].clientX-x;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)) move(dx>0?-1:1);
  });
}
swipe($(".hero"),changeSlide);

$("#cards").innerHTML=models.map((m,i)=>
  '<article class="card"><span class="badge">'+m.resolution+'</span><div class="photo '+m.id+'"></div>'+
  '<div class="content"><h3>'+title(m)+'</h3>'+specs(m,false)+
  '<div class="price">'+cost(m)+'</div><button class="btn stroke" data-index="'+i+'">Подробнее <i>'+icon("up")+'</i></button></div></article>'
).join("");
function filter(value){
  all("#filters button").forEach(b=>b.setAttribute("aria-pressed",String(b.textContent===value)));
  all(".card").forEach((el,i)=>el.hidden=value!=="Все" && models[i].resolution!==value);
}
all("#filters button").forEach(b=>b.onclick=()=>filter(b.textContent));
all('a[href="#catalog"]').forEach(a=>a.onclick=()=>filter(a.dataset.filter||"Все"));
all(".card button").forEach(b=>b.onclick=()=>details(Number(b.dataset.index)));

const modal=$("dialog");
$("#close").onclick=()=>modal.close();
modal.addEventListener("click",e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) modal.close();
});
function details(index){
  const m=models[index];
  const games=["Counter-Strike 2","Forza Horizon 5","Cyberpunk 2077"];
  $("#info").innerHTML='<h2 id="modalName">'+title(m)+'</h2><p>'+m.description+'</p>'+specs(m,true)+
    '<p>'+extras(m.options)+'</p><h3 class="gameTitle">Игры в Full HD</h3>'+
    m.fps.map((v,i)=>'<div class="game"><span>'+games[i]+'</span><b>'+v+' FPS</b></div><div class="meter"><div style="width:'+v/5+'%"></div></div>').join("")+
    '<p class="fine">Пример сравнения на высоких настройках. Значения условные, замеры не проводились.</p>'+
    '<button id="customize" class="btn">Настроить за '+cost(m)+' <i>'+icon("right")+'</i></button>';
  $("#customize").onclick=()=>{
    modal.close();
    choose(index);
    location.hash="config";
    $("#config").scrollIntoView();
  };
  modal.showModal();
  modal.scrollTop=0;
}

// Конфигуратор
const modelSelect=$("#model");
models.forEach(m=>modelSelect.add(new Option(title(m),m.id)));
$("#parts").innerHTML=parts.map(part=>'<label>'+part.label+'<select>'+
  part.list.map(item=>'<option>'+item[0]+'</option>').join("")+'</select></label>').join("");
const selectors=all("#parts select");
function store(key,value){
  try{if(value===null) localStorage.removeItem(key); else localStorage.setItem(key,JSON.stringify(value));}catch{}
}
function load(key){
  try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}
function current(){
  const m=models[modelSelect.selectedIndex];
  const options=selectors.map(s=>s.selectedIndex);
  return {m,options,price:cost(m,options)};
}
function update(){
  const {m,options,price}=current();
  $("#case").className="photo "+m.id;
  $("#name").textContent=title(m);
  $("#extras").textContent=extras(options);
  $("#total").textContent=price;
  store("neon.config",[modelSelect.selectedIndex,...options]);
}
function choose(index,options=models[index].options){
  modelSelect.selectedIndex=index;
  selectors.forEach((s,i)=>s.selectedIndex=options[i]);
  update();
}
modelSelect.onchange=()=>choose(modelSelect.selectedIndex);
selectors.forEach(s=>s.onchange=update);
$("#reset").onclick=()=>choose(modelSelect.selectedIndex);
const previous=load("neon.config");
if(Array.isArray(previous) && previous.length===5 && previous.every((v,i)=>Number.isInteger(v)&&v>=0&&v<[modelSelect,...selectors][i].length)){
  choose(previous[0],previous.slice(1));
}else choose(2);

// Ролик и примеры отзывов
const video=$("video");
function videoControl(){
  $("#pause").innerHTML='<i>'+icon(video.paused?"play":"pause")+'</i>';
  $("#pause").setAttribute("aria-label",video.paused?"Воспроизвести видео":"Остановить видео");
}
video.onpause=video.onplay=videoControl;
if(matchMedia("(prefers-reduced-motion: reduce)").matches){video.autoplay=false;video.pause();}
videoControl();
$("#pause").onclick=()=>{if(video.paused) video.play().catch(videoControl);else video.pause();};
const reviews=[
  [2,"Артём, Краснодар","Перешёл с ноутбука на монитор 165 Гц. Думал, что придётся брать самую дорогую модель, но для моих игр хватило PULSE. Попросил сделать подсветку потише вечером — настроили два профиля.",5],
  [1,"Дарья, Ростов-на-Дону","Подбирала белый компьютер для монтажа и игр. Перед сборкой мне показали, как будут смотреться кабели. Через стекло их почти не видно, на столе всё выглядит аккуратно.",5],
  [0,"Илья, Казань","Оставил старый монитор и хотел уложиться в 95 тысяч. Взял AIR и перенёс в него второй SSD. Доставка задержалась на день, зато внутри всё было хорошо закреплено.",4],
  [3,"Олег, Москва","Попросил собрать компьютер для симулятора и работы в Blender. Больше всего пригодился отчёт с температурами. Сравнил со своими после распаковки — всё в порядке.",5]
];
let active=0;
function review(delta){
  active=(active+delta+reviews.length)%reviews.length;
  const [index,author,text,rating]=reviews[active];
  $("#reviewPhoto").className="photo "+models[index].id;
  $(".stars").textContent="★".repeat(rating)+"☆".repeat(5-rating);
  $("blockquote").textContent="«"+text+"»";
  $("#author").textContent=author;
  $("#reviewPC").textContent=title(models[index])+" · 0"+(active+1)+" / 04";
}
$("#back").onclick=()=>review(-1);
$("#forward").onclick=()=>review(1);
swipe($(".review"),review);
review(0);

// Отправка запроса. В браузере сохраняется только конфигурация и черновик.
const form=$("form");
const statusLine=$("#status");
const draftKey="neon.draft";
const inputs=["name","email","phone","message"];
function report(text,type=""){
  statusLine.className=type;
  statusLine.textContent=text;
}
function save(){
  const draft={order:$("#orderText").textContent};
  inputs.forEach(key=>draft[key]=form.elements[key].value);
  store(draftKey,draft);
  report("");
}
function selectOrder(text){
  $("#orderText").textContent=text;
  $("#selection").hidden=!text;
}
const draft=load(draftKey);
if(draft){
  inputs.forEach(key=>form.elements[key].value=draft[key]||"");
  selectOrder(draft.order||"");
}
form.addEventListener("input",save);
$("#reserve").onclick=()=>{
  const {m,options,price}=current();
  selectOrder(title(m)+" — "+price+"\n"+components(options).map(c=>c[0]).join(" · ")+"\n"+extras(options));
  save();
  location.hash="contact";
  $("#contact").scrollIntoView();
};
$("#remove").onclick=()=>{selectOrder("");save();};
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const submit=form.querySelector("[type=submit]");
  if(submit.disabled) return;
  const data=new FormData(form);
  data.set("_subject","NEON PC — заявка на подбор компьютера");
  data.set("_template","table");
  data.set("Сборка",$("#orderText").textContent||"Нужна консультация");
  const controls=[...form.elements,$("#reserve")];
  controls.forEach(c=>c.disabled=true);
  report("Отправляем заявку…");
  try{
    const response=await fetch(form.action,{method:"POST",headers:{Accept:"application/json"},body:data,signal:AbortSignal.timeout(25000)});
    const result=await response.json();
    if(/activat|confirm/i.test(result.message||"")){
      report("Почта студии ещё не подтверждена. Попробуй позже или напиши нам напрямую.","error");
    }else if(response.ok && String(result.success)==="true"){
      form.reset();
      selectOrder("");
      store(draftKey,null);
      report("Спасибо! Сообщение успешно отправлено.","ok");
    }else{
      report("Сервис не принял заявку. Попробуй ещё раз или напиши на почту.","error");
    }
  }catch{
    report("Сервер не ответил. Проверь подключение и повтори отправку.","error");
  }finally{
    controls.forEach(c=>c.disabled=false);
  }
});
