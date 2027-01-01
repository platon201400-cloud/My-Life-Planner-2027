"use strict";

/* MY LIFE PLANNER V3.0 */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyT5IrWxONsT8_b5eegtQJeP3EZFGszmlYHFE8oH5Yq0BO04WNN5D4blrKZ_h05ZnVK/exec";
const $ = id => document.getElementById(id);
const DAY_KEYS = ["sun","mon","tue","wed","thu","fri","sat"];
const DAY_NAMES = {
  uk:["Неділя","Понеділок","Вівторок","Середа","Четвер","П’ятниця","Субота"],
  ru:["Воскресенье","Понедельник","Вторник","Среда","Четверг","Пятница","Суббота"],
  en:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
};
const TIMES = [["09:00","09:45"],["10:05","10:50"],["11:10","11:55"],["12:15","13:00"],["13:20","14:00"],["14:15","15:00"],["15:05","15:50"]];
const SUBJECTS = {
  1:["Географія","Українська мова","Геометрія","Англійська мова","Інформатика","Фізика","Українська література"],
  2:["Англійська мова","Мистецтво","Алгебра","Фізкультура","Українська мова","Географія","Біологія"],
  3:["Українська мова","Хімія","Алгебра","Фізкультура","Технології","Українська література"],
  4:["Алгебра","Українська література","Геометрія","Біологія","Англійська мова","Історія України","Громадянська освіта"],
  5:["Фізика","Всесвітня історія","Фізкультура","Англійська мова","Українська мова","ЗБТД"]
};
const TUTORS = {
  2:[{name:"Математика · репетитор",start:"19:00",end:"20:00"}],
  3:[{name:"English tutor",start:"18:20",end:"19:05"}]
};
const TRAINING = ["Warm-up","Mechanics practice","Aim training","Editing practice","1v1 / realistic practice","Review mistakes"];
const I18N = {
 uk:{yourDay:"ТВІЙ ДЕНЬ",openSchedule:"Відкрити розклад",overview:"ОГЛЯД",school:"Школа",schoolSub:"Уроки та репетитори",todaySchedule:"Сьогоднішній розклад",all:"Усі",dailyProgress:"Щоденний прогрес",openTraining:"Відкрити Fortnite-тренування",nextTournament:"Найближчий турнір",schoolWeek:"ШКІЛЬНИЙ ТИЖДЕНЬ",schedule:"Розклад",scheduleHint:"Обери день, щоб переглянути заняття.",kyivTime:"ЧАС КИЄВА",schoolNote:"Шкільний розклад",schoolNoteText:"Фізкультура відображається як звичайний шкільний урок. Тренування Fortnite — в окремому розділі.",settings:"Налаштування",language:"Мова інтерфейсу",appearance:"Зовнішній вигляд",font:"Шрифт",accent:"Основний колір",background:"Власний фон",removeBackground:"Прибрати власний фон",reminders:"Нагадування",leaveTime:"Час виходу до школи",save:"Зберегти",enableNotifications:"Увімкнути сповіщення",home:"Головна",noEvents:"На сьогодні занять немає.",schoolTag:"Школа",tutorTag:"Репетитор",trainingSaved:"Ціль збережено!",trainingReset:"Чек-лист скинуто.",loading:"Підключення до календаря турнірів…",noTournaments:"Наразі немає відповідних майбутніх турнірів EU.",refresh:"Оновити",updated:"Оновлено",starts:"Початок",ends:"Завершення",in:"До початку",today:"Сьогодні",tomorrow:"Завтра"},
 ru:{yourDay:"ТВОЙ ДЕНЬ",openSchedule:"Открыть расписание",overview:"ОБЗОР",school:"Школа",schoolSub:"Уроки и репетиторы",todaySchedule:"Сегодняшнее расписание",all:"Все",dailyProgress:"Ежедневный прогресс",openTraining:"Открыть Fortnite-тренировку",nextTournament:"Ближайший турнир",schoolWeek:"ШКОЛЬНАЯ НЕДЕЛЯ",schedule:"Расписание",scheduleHint:"Выбери день, чтобы посмотреть занятия.",kyivTime:"ВРЕМЯ КИЕВА",schoolNote:"Школьное расписание",schoolNoteText:"Физкультура отображается как обычный школьный урок. Тренировки Fortnite находятся отдельно.",settings:"Настройки",language:"Язык интерфейса",appearance:"Внешний вид",font:"Шрифт",accent:"Основной цвет",background:"Свой фон",removeBackground:"Убрать свой фон",reminders:"Напоминания",leaveTime:"Время выхода в школу",save:"Сохранить",enableNotifications:"Включить уведомления",home:"Главная",noEvents:"На сегодня занятий нет.",schoolTag:"Школа",tutorTag:"Репетитор",trainingSaved:"Цель сохранена!",trainingReset:"Чек-лист сброшен.",loading:"Подключение к календарю турниров…",noTournaments:"Сейчас нет подходящих будущих турниров EU.",refresh:"Обновить",updated:"Обновлено",starts:"Начало",ends:"Окончание",in:"До начала",today:"Сегодня",tomorrow:"Завтра"},
 en:{yourDay:"YOUR DAY",openSchedule:"Open schedule",overview:"OVERVIEW",school:"School",schoolSub:"Lessons and tutors",todaySchedule:"Today's schedule",all:"All",dailyProgress:"Daily progress",openTraining:"Open Fortnite training",nextTournament:"Next tournament",schoolWeek:"SCHOOL WEEK",schedule:"Schedule",scheduleHint:"Choose a day to view your classes.",kyivTime:"KYIV TIME",schoolNote:"School schedule",schoolNoteText:"Physical education is a regular school lesson. Fortnite training is in its own section.",settings:"Settings",language:"Interface language",appearance:"Appearance",font:"Font",accent:"Accent color",background:"Custom background",removeBackground:"Remove custom background",reminders:"Reminders",leaveTime:"Time to leave for school",save:"Save",enableNotifications:"Enable notifications",home:"Home",noEvents:"No classes today.",schoolTag:"School",tutorTag:"Tutor",trainingSaved:"Goal saved!",trainingReset:"Checklist reset.",loading:"Connecting to tournament calendar…",noTournaments:"No matching upcoming EU tournaments right now.",refresh:"Refresh",updated:"Updated",starts:"Starts",ends:"Ends",in:"Starts in",today:"Today",tomorrow:"Tomorrow"}
};
let language = localStorage.getItem("plannerLanguage") || "uk";
let selectedDay = new Date().getDay();
let tournaments = [];
let notified = new Set();

function tr(key){return I18N[language]?.[key] || I18N.en[key] || key;}
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function mins(t){const [h,m]=t.split(":").map(Number);return h*60+m;}
function currentMins(){const d=new Date();return d.getHours()*60+d.getMinutes();}
function todayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function getEvents(day){
 const lessons=(SUBJECTS[day]||[]).map((name,i)=>({name,start:TIMES[i][0],end:TIMES[i][1],kind:"school"}));
 return [...lessons,...(TUTORS[day]||[])].sort((a,b)=>mins(a.start)-mins(b.start));
}
function translatedSubject(name){
 if(language==="uk")return name;
 const dict={
 "Географія":["Geography","География"],"Українська мова":["Ukrainian language","Украинский язык"],"Геометрія":["Geometry","Геометрия"],"Англійська мова":["English","Английский"],"Інформатика":["Computer science","Информатика"],"Фізика":["Physics","Физика"],"Українська література":["Ukrainian literature","Украинская литература"],"Мистецтво":["Art","Искусство"],"Алгебра":["Algebra","Алгебра"],"Фізкультура":["Physical education","Физкультура"],"Біологія":["Biology","Биология"],"Хімія":["Chemistry","Химия"],"Технології":["Technology","Технологии"],"Історія України":["History of Ukraine","История Украины"],"Громадянська освіта":["Civic education","Гражданское образование"],"Всесвітня історія":["World history","Всемирная история"],"ЗБТД":["Health and safety","ЗБТД"]
 };
 return dict[name]?.[language==="en"?0:1] || name;
}
function eventHTML(e){
 const active=currentMins()>=mins(e.start)&&currentMins()<mins(e.end);
 const name=e.kind==="school"?translatedSubject(e.name):e.name;
 const tag=e.kind==="school"?tr("schoolTag"):tr("tutorTag");
 return `<div class="event ${active?"current":""}"><span class="event-time">${e.start}–${e.end}</span><div><div class="event-name">${escapeHTML(name)}</div><div class="event-kind">${tag}</div></div></div>`;
}
function showPage(id){
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));
 document.querySelectorAll(".nav-button").forEach(b=>b.classList.toggle("active",b.dataset.page===id));
 if(id==="schedule")renderWeek(); if(id==="fortnite")renderTraining();
 window.scrollTo({top:0,behavior:"smooth"});
}
function renderHome(){
 const d=new Date(),day=d.getDay(),events=getEvents(day);
 $("greeting").textContent=DAY_NAMES[language][day].toUpperCase();
 $("heroDate").textContent=new Intl.DateTimeFormat(language==="uk"?"uk-UA":language==="ru"?"ru-RU":"en-US",{weekday:"long",day:"numeric",month:"long"}).format(d);
 $("homeSchedule").innerHTML=events.map(eventHTML).join("")||`<p class="muted">${tr("noEvents")}</p>`;
 renderProgress();
 renderHomeTournament();
}
function renderWeek(){
 $("dayButtons").innerHTML=DAY_NAMES[language].map((name,day)=>`<button class="day-button ${day===selectedDay?"selected":""}" data-day="${day}">${name.slice(0,3)}</button>`).join("");
 $("selectedDayTitle").textContent=DAY_NAMES[language][selectedDay];
 const events=getEvents(selectedDay);
 $("selectedSchedule").innerHTML=events.map(eventHTML).join("")||`<p class="muted">${tr("noEvents")}</p>`;
}
function trainingState(){
 if(localStorage.getItem("fortniteDate")!==todayKey()){localStorage.setItem("fortniteDate",todayKey());localStorage.setItem("fortniteState","{}");}
 try{return JSON.parse(localStorage.getItem("fortniteState")||"{}");}catch{return {};}
}
function renderTraining(){
 const state=trainingState();
 $("trainingTasks").innerHTML=TRAINING.map((task,i)=>`<label class="task ${state[i]?"done":""}"><input type="checkbox" data-training="${i}" ${state[i]?"checked":""}><span>${task}</span></label>`).join("");
 $("weeklyGoal").value=localStorage.getItem("fortniteWeeklyGoal")||"";
 renderProgress();
}
function renderProgress(){
 const s=trainingState(),done=TRAINING.filter((_,i)=>s[i]).length,pct=Math.round(done/TRAINING.length*100);
 $("homeProgress").textContent=pct+"%";$("homeProgressBar").style.width=pct+"%";$("homeProgressText").textContent=`${done} / ${TRAINING.length} completed`;
 if($("trainingProgressBar")){$("trainingProgressBar").style.width=pct+"%";$("trainingProgressText").textContent=`${done} / ${TRAINING.length} completed today`;}
}
function updateClock(){
 const d=new Date();$("clock").textContent=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(d);
 $("todayDate").textContent=new Intl.DateTimeFormat(language==="uk"?"uk-UA":language==="ru"?"ru-RU":"en-US",{weekday:"short",day:"numeric",month:"short"}).format(d);
}
function applyLanguage(){
 document.documentElement.lang=language;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(I18N[language][k])el.textContent=I18N[language][k];});
 $("languageChoice").value=language;renderHome();renderWeek();renderTraining();updateClock();
}
function saveSettings(){
 const accent=localStorage.getItem("plannerAccent");if(accent){document.documentElement.style.setProperty("--accent",accent);$("accent").value=accent;}
 const font=localStorage.getItem("plannerFont");if(font){document.documentElement.style.setProperty("--font",font);$("fontChoice").value=font;}
 const bg=localStorage.getItem("plannerBackground");if(bg)document.body.style.backgroundImage=`linear-gradient(135deg,rgba(5,12,26,.82),rgba(6,17,34,.72)),url("${bg}")`;
 $("departure").value=localStorage.getItem("plannerDeparture")||"";
}
function parseDate(v){if(v==null||v==="")return null;if(typeof v==="number"||/^\d{10,13}$/.test(String(v))){const n=Number(v);return new Date(n<1e12?n*1000:n);}const d=new Date(v);return Number.isNaN(d.getTime())?null:d;}
function path(o,keys){for(const k of keys){let v=o;for(const p of k.split("."))v=v&&typeof v==="object"?v[p]:null;if(v!=null&&v!=="")return v;}return null;}
function startOf(t){return parseDate(path(t,["startTime","start_time","startDate","start_date","startsAt","starts_at","schedule.startTime","schedule.start","start","beginAt"]));}
function endOf(t){return parseDate(path(t,["endTime","end_time","endDate","end_date","endsAt","ends_at","schedule.endTime","end"]));}
function nameOf(t){return path(t,["name","title","displayName","eventName","tournamentName"])||"Fortnite Tournament";}
function isRanked(t){return /ranked[\s_-]*(cup|battle royale)/i.test(JSON.stringify(t));}
function isEU(t){const r=path(t,["region","regions","regionCode","region_code","platformRegion","platform_region","metadata.region"]);const s=Array.isArray(r)?r.join(" ").toLowerCase():String(r||"").toLowerCase();return s==="eu"||s.split(/[\s,;|]+/).includes("eu")||s.includes("europe");}
function extractArray(d){if(Array.isArray(d))return d;if(!d||typeof d!=="object")return[];for(const k of ["tournaments","events","items","data","results"]){if(Array.isArray(d[k]))return d[k];if(d[k]&&typeof d[k]==="object"){const a=extractArray(d[k]);if(a.length)return a;}}for(const v of Object.values(d))if(Array.isArray(v)&&v.length&&typeof v[0]==="object")return v;return[];}
function countdown(date){let ms=date-Date.now();if(ms<=0)return "Started";let m=Math.floor(ms/60000),d=Math.floor(m/1440),h=Math.floor((m%1440)/60),mm=m%60;return `${d?d+"d ":""}${h}h ${mm}m`;}
function kyiv(date){return date?date.toLocaleString("en-GB",{timeZone:"Europe/Kyiv",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—";}
function tournamentCard(t){
 const s=startOf(t),e=endOf(t);
 return `<article class="tournament-item"><strong>${escapeHTML(nameOf(t))}</strong><div class="tournament-meta">EUROPE · EU<br>${tr("starts")}: ${kyiv(s)} (Kyiv)<br>${tr("in")}: ${s?countdown(s):"—"}${e?`<br>${tr("ends")}: ${kyiv(e)} (Kyiv)`:""}</div></article>`;
}
function renderTournamentList(){
 const list=$("tournamentList");list.innerHTML="";
 const upcoming=tournaments.filter(t=>!isRanked(t)&&isEU(t)&&(!startOf(t)||startOf(t)>new Date())).sort((a,b)=>(startOf(a)?.getTime()||0)-(startOf(b)?.getTime()||0)).slice(0,8);
 if(!upcoming.length){list.innerHTML=`<p class="muted">${tr("noTournaments")}</p>`;$("homeTournament").textContent=tr("noTournaments");return;}
 list.innerHTML=upcoming.map(tournamentCard).join("");$("homeTournament").innerHTML=tournamentCard(upcoming[0]);
}
function loadTournaments(){
 $("tournamentStatus").textContent=tr("loading");$("tournamentStatus").classList.remove("error");
 const cb="plannerCallback_"+Date.now(),script=document.createElement("script");let done=false;
 const timer=setTimeout(()=>finish("Google Apps Script did not respond. Check Web App access."),20000);
 function finish(msg,error=true){if(done)return;done=true;clearTimeout(timer);try{delete window[cb];}catch{}script.remove();if(error){$("tournamentStatus").textContent=msg;$("tournamentStatus").classList.add("error");}}
 window[cb]=payload=>{
  if(done)return;done=true;clearTimeout(timer);try{delete window[cb];}catch{}script.remove();
  if(!payload||payload.success===false){finish(payload?.error||"Google Apps Script error.");return;}
  tournaments=extractArray(payload.data).filter(t=>!isRanked(t)&&isEU(t));
  localStorage.setItem("plannerTournamentCache",JSON.stringify({fetchedAt:payload.fetchedAt||new Date().toISOString(),data:tournaments}));
  $("tournamentStatus").textContent=`EU · ${tr("updated")}: ${new Date(payload.fetchedAt||Date.now()).toLocaleTimeString("en-GB")}`;
  renderTournamentList();
 };
 script.onerror=()=>finish("Could not load Google Apps Script. Check the /exec URL and public access.");
 script.src=GOOGLE_SCRIPT_URL+"?callback="+encodeURIComponent(cb)+"&_="+Date.now();document.body.appendChild(script);
}
function reminders(){
 const now=new Date(),day=now.getDay(),n=now.getHours()*60+now.getMinutes();
 getEvents(day).forEach(e=>{const lead=e.kind==="tutor"?20:3;if(n===mins(e.start)-lead){const k=todayKey()+e.name;if(notified.has(k))return;notified.add(k);if("Notification"in window&&Notification.permission==="granted")new Notification("Upcoming lesson",{body:`${e.name} starts in ${lead} minutes.`});}});
 const dep=localStorage.getItem("plannerDeparture");if(dep&&day>=1&&day<=6&&n===mins(dep)-20&&!notified.has("dep"+todayKey())){notified.add("dep"+todayKey());if("Notification"in window&&Notification.permission==="granted")new Notification("Time to get ready",{body:"School departure in 20 minutes."});}
}
document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-page]");if(nav){showPage(nav.dataset.page);return;}
 const go=e.target.closest("[data-go]");if(go){showPage(go.dataset.go);return;}
 const day=e.target.closest("[data-day]");if(day){selectedDay=Number(day.dataset.day);renderWeek();}
});
document.addEventListener("change",e=>{
 if(e.target.matches("[data-training]")){const s=trainingState();s[e.target.dataset.training]=e.target.checked;localStorage.setItem("fortniteState",JSON.stringify(s));renderTraining();}
});
$("languageChoice").addEventListener("change",e=>{language=e.target.value;localStorage.setItem("plannerLanguage",language);applyLanguage();});
$("fontChoice").addEventListener("change",e=>{document.documentElement.style.setProperty("--font",e.target.value);localStorage.setItem("plannerFont",e.target.value);});
$("accent").addEventListener("input",e=>{document.documentElement.style.setProperty("--accent",e.target.value);localStorage.setItem("plannerAccent",e.target.value);});
$("backgroundFile").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;if(f.size>3*1024*1024){alert("Choose an image smaller than 3 MB.");return;}const r=new FileReader();r.onload=()=>{try{localStorage.setItem("plannerBackground",r.result);document.body.style.backgroundImage=`linear-gradient(135deg,rgba(5,12,26,.82),rgba(6,17,34,.72)),url("${r.result}")`;}catch{alert("Could not save this image. Try a smaller file.");}};r.readAsDataURL(f);});
$("removeBackground").addEventListener("click",()=>{localStorage.removeItem("plannerBackground");document.body.style.backgroundImage="";});
$("saveGoal").addEventListener("click",()=>{$("goalStatus").textContent=tr("trainingSaved");localStorage.setItem("fortniteWeeklyGoal",$("weeklyGoal").value.trim());});
$("resetTraining").addEventListener("click",()=>{localStorage.setItem("fortniteState","{}");renderTraining();$("goalStatus").textContent=tr("trainingReset");});
$("refreshTournaments").addEventListener("click",loadTournaments);
$("saveDeparture").addEventListener("click",()=>{localStorage.setItem("plannerDeparture",$("departure").value);$("notificationStatus").textContent=tr("save");});
$("enableNotifications").addEventListener("click",async()=>{if(!("Notification"in window)){$("notificationStatus").textContent="Notifications are not supported.";return;}const p=await Notification.requestPermission();$("notificationStatus").textContent=p==="granted"?"Notifications enabled while the app is open.":"Permission not granted.";});
function init(){
 saveSettings();applyLanguage();updateClock();renderHome();renderWeek();renderTraining();
 if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
 try{const cached=JSON.parse(localStorage.getItem("plannerTournamentCache")||"null");if(cached?.data){tournaments=cached.data;renderTournamentList();}}catch{}
 loadTournaments();setInterval(loadTournaments,15*60*1000);
 setInterval(()=>{updateClock();renderHome();reminders();},1000);
}
init();
