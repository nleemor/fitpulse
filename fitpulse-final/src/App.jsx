import { useState, useEffect, useRef } from "react";

const API_URL = "/.netlify/functions/claude";
const STORAGE_KEY = "fitpulse_pro_v2";
function loadData() { try { const r=localStorage.getItem(STORAGE_KEY); return r?JSON.parse(r):null; } catch { return null; } }
function saveData(d) { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(d)); } catch {} }
const defaultProfile = { age:"", height:"", weight:"", name:"", startWeight:"", goalWeight:"" };

const WEEKLY_PLAN = [
  { day:"ראשון", short:"א׳", type:"אירובי",      icon:"🏃", accent:"#0ea5e9", bg:"#f0f9ff", border:"#bae6fd", duration:30, exercises:[
    {name:"ריצה קלה",         sets:"30 דקות",  videoId:"kZDvg92tTMc", desc:"ריצה בקצב נוח, שמור על נשימה סדירה"},
    {name:"קפיצה בחבל",      sets:"3×2 דקות", videoId:"FJmRQ5iTXKE", desc:"קצב בינוני, ידיים קרוב לגוף"},
    {name:"הליכה מהירה",     sets:"10 דקות",  videoId:"njeZ29umqVE", desc:"סיום קריר עם הליכה נוחה"},
  ]},
  { day:"שני",    short:"ב׳", type:"כוח עליון",   icon:"💪", accent:"#6366f1", bg:"#f5f3ff", border:"#c7d2fe", duration:40, exercises:[
    {name:"שכיבות סמיכה",    sets:"4×12",     videoId:"IODxDxX7oi4", desc:"ידיים ברוחב כתפיים, גוף ישר"},
    {name:"מתח",              sets:"3×8",      videoId:"eGo4IYlbE5g", desc:"אחיזה רחבה, עלייה עד לסנטר"},
    {name:"כפיפות זרועות",   sets:"3×15",     videoId:"ykJmrZ5v0Oo", desc:"מרפק קבוע, תנועה מלאה"},
  ]},
  { day:"שלישי", short:"ג׳", type:"בטן וליבה",   icon:"🎯", accent:"#f43f5e", bg:"#fff1f2", border:"#fecdd3", duration:20, exercises:[
    {name:"כפיפות בטן",      sets:"4×20",     videoId:"jDwoBqPH0jk", desc:"ידיים מאחורי ראש, עלייה מבוקרת"},
    {name:"פלאנק",            sets:"3×45 שנ׳", videoId:"pSHjTRCQxIw", desc:"גוף קווי ישר, נשימה סדירה"},
    {name:"ריסת רגליים",     sets:"3×15",     videoId:"l4kQd9eWclE", desc:"גב שטוח ברצפה, ירידה מבוקרת"},
  ]},
  { day:"רביעי", short:"ד׳", type:"מנוחה פעילה", icon:"🧘", accent:"#10b981", bg:"#f0fdf4", border:"#bbf7d0", duration:20, exercises:[
    {name:"מתיחות כלליות",   sets:"15 דקות",  videoId:"sTANio_2E0Q", desc:"תנועות איטיות ועדינות"},
    {name:"יוגה בסיסית",     sets:"20 דקות",  videoId:"v7AYKMP6rOE", desc:"נשימה עמוקה, נוכחות בגוף"},
    {name:"הליכה רגועה",     sets:"10 דקות",  videoId:"njeZ29umqVE", desc:"אוויר צח, הרגעה"},
  ]},
  { day:"חמישי", short:"ה׳", type:"כוח תחתון",   icon:"🦵", accent:"#f59e0b", bg:"#fffbeb", border:"#fde68a", duration:40, exercises:[
    {name:"סקוואט",           sets:"4×15",     videoId:"aclHkVaku9U", desc:"ברכיים מעל בהונות, גב ישר"},
    {name:"לאנג׳",            sets:"3×12 לכל", videoId:"QOVaHwm-Q6U", desc:"צעד גדול, ברך אחורית קרובה לרצפה"},
    {name:"גשר ישבן",        sets:"4×20",     videoId:"OUgsJ8-Vi0E", desc:"גוף ישר בשיא, כיווץ בשיא"},
  ]},
  { day:"שישי",  short:"ו׳", type:"HIIT",         icon:"⚡", accent:"#f97316", bg:"#fff7ed", border:"#fed7aa", duration:25, exercises:[
    {name:"בורפי",            sets:"4×10",     videoId:"dZgVxmf6jkA", desc:"קצב מהיר, נפילה מבוקרת"},
    {name:"ג׳אמפינג ג׳ק",    sets:"3×30 שנ׳", videoId:"c4DAnQ6DtF8", desc:"תנועה מלאה, אנרגטי"},
    {name:"ריצת מקום גבוהה", sets:"4×20 שנ׳", videoId:"ZZZoCNMU48U", desc:"ברכיים גבוהות, קצב מהיר"},
  ]},
  { day:"שבת",   short:"ש׳", type:"מנוחה",        icon:"😴", accent:"#94a3b8", bg:"#f8fafc", border:"#e2e8f0", duration:0,  exercises:[
    {name:"מנוחה מוחלטת",    sets:"היום שלך", videoId:null,          desc:"הגוף מתחזק בזמן המנוחה!"},
    {name:"שינה מספקת",      sets:"7–9 שעות", videoId:null,          desc:"שינה היא חלק בלתי נפרד מהאימון"},
  ]},
];

const DAILY_CHALLENGES = [
  "10 דקות הליכה אחרי הארוחה",
  "שתה כוס מים לפני כל ארוחה",
  "50 קפיצות מקום לפני הקפה",
  "מתיחות 5 דקות לפני השינה",
  "3 סטים של 20 סקוואט היום",
  "צא לאוויר צח לפחות 15 דקות",
  "לא מתוקים עד הארוחה הבאה",
];

// Fake step history for the bar chart (last 7 days)
const STEP_GOAL = 10000;

// ── DESIGN TOKENS ────────────────────────────────────────────────
const C = {
  bg:"#ffffff", bgPage:"#f2f4f7",
  text:"#1a1d23", textSec:"#565c6e", textMuted:"#a8afc0",
  mint:"#2dd4a0", mintDk:"#1aad7e", mintLt:"#c5f5e5", mintXlt:"#edfaf5",
  sky:"#3db8f5",  skyLt:"#ddf1fd",
  red:"#e8516a",  redLt:"#fdeaed",
  amber:"#f0a030", amberLt:"#fef5e0", green:"#18b860",
  // Apple Health colours
  appleRed:"#FF3B30",  appleRedLt:"#fff0ef",
  appleOrange:"#FF9500", appleOrangeLt:"#fff6e8",
  appleGreen:"#34C759", appleGreenLt:"#edfaf0",
  coachBg:"#fff7f2", coachBdr:"#fddcc8", coachText:"#8a4030", coachLbl:"#d05030",
  // Shadows
  sCard:  "0 2px 8px rgba(0,0,0,0.04), 0 10px 30px rgba(0,0,0,0.06)",
  sFloat: "0 4px 20px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.07)",
  sBtn:   "0 4px 18px rgba(45,212,160,0.42), 0 2px 6px rgba(45,212,160,0.22), inset 0 1px 0 rgba(255,255,255,0.28)",
  sBtnSky:"0 4px 18px rgba(61,184,245,0.40), 0 2px 6px rgba(61,184,245,0.20), inset 0 1px 0 rgba(255,255,255,0.28)",
  sBtnAmb:"0 4px 18px rgba(240,160,48,0.40), 0 2px 6px rgba(240,160,48,0.20), inset 0 1px 0 rgba(255,255,255,0.28)",
  sBtnRed:"0 4px 18px rgba(255,59,48,0.40),  0 2px 6px rgba(255,59,48,0.20),  inset 0 1px 0 rgba(255,255,255,0.28)",
};

export default function App() {
  const saved = loadData();
  const [tab,           setTab]           = useState("home");
  const [profile,       setProfile]       = useState(saved?.profile       || defaultProfile);
  const [log,           setLog]           = useState(saved?.log            || []);
  const [weightLog,     setWeightLog]     = useState(saved?.weightLog      || []);
  const [foodInput,     setFoodInput]     = useState("");
  const [loading,       setLoading]       = useState(false);
  const [coachMsg,      setCoachMsg]      = useState("");
  const [coachLoading,  setCoachLoading]  = useState(false);
  const [coachMood,     setCoachMood]     = useState("neutral");
  const [editProfile,   setEditProfile]   = useState(false);
  const [tempProfile,   setTempProfile]   = useState(saved?.profile || defaultProfile);
  const [waterCount,    setWaterCount]    = useState(saved?.waterCount     || 0);
  const [lastReset,     setLastReset]     = useState(saved?.lastReset      || new Date().toDateString());
  const [eatStart,      setEatStart]      = useState(saved?.eatStart       || null);
  const [workoutDone,   setWorkoutDone]   = useState(saved?.workoutDone    || {});
  const [now,           setNow]           = useState(new Date());
  const [showCel,       setShowCel]       = useState(false);
  const [expandedDay,   setExpandedDay]   = useState(new Date().getDay());
  const [playingVideo,  setPlayingVideo]  = useState(null);
  const [showWeightMdl, setShowWeightMdl] = useState(false);
  const [newWtInput,    setNewWtInput]    = useState("");
  const [showGoalMdl,   setShowGoalMdl]   = useState(false);
  const [goalMsg,       setGoalMsg]       = useState("");
  const [challengeDone, setChallengeDone] = useState(saved?.challengeDone  || {});
  const [streakData,    setStreakData]    = useState(saved?.streakData      || {});
  const [animWater,     setAnimWater]     = useState(null);

  // ── PHOTO AI STATE ────────────────────────────────────────────
  const [photoLoading,  setPhotoLoading]  = useState(false);
  const [photoPreview,  setPhotoPreview]  = useState(null);
  const [photoResult,   setPhotoResult]   = useState(null);
  const [showPhotoConf, setShowPhotoConf] = useState(false);
  const photoInputRef = useRef(null);

  // ── ACTIVITY CENTER STATE ─────────────────────────────────────
  const [stepsLog,       setStepsLog]      = useState(saved?.stepsLog       || {}); // {dateStr: count}
  const [showStepsMdl,   setShowStepsMdl]  = useState(false);
  const [stepsInput,     setStepsInput]    = useState("");
  // Walk timer
  const [walkActive,     setWalkActive]    = useState(false);
  const [walkStart,      setWalkStart]     = useState(null);   // timestamp ms
  const [walkPaused,     setWalkPaused]    = useState(false);
  const [walkElapsed,    setWalkElapsed]   = useState(0);      // ms elapsed
  const walkRef = useRef(null);

  // ── CLOCK ─────────────────────────────────────────────────────
  useEffect(()=>{ const t=setInterval(()=>setNow(new Date()),1000); return()=>clearInterval(t); },[]);

  // Walk timer ticker
  useEffect(()=>{
    if(walkActive && !walkPaused) {
      walkRef.current = setInterval(()=>{
        setWalkElapsed(e=>e+1000);
      },1000);
    }
    return()=>{ if(walkRef.current) clearInterval(walkRef.current); };
  },[walkActive,walkPaused]);

  // ── PERSIST ───────────────────────────────────────────────────
  useEffect(()=>{
    saveData({profile,log,weightLog,waterCount,lastReset,eatStart,workoutDone,challengeDone,streakData,stepsLog});
  },[profile,log,weightLog,waterCount,lastReset,eatStart,workoutDone,challengeDone,streakData,stepsLog]);

  // Daily reset
  useEffect(()=>{
    const t=new Date().toDateString();
    if(lastReset!==t){setWaterCount(0);setLastReset(t);setEatStart(null);}
  },[]);

  // Morning greeting
  useEffect(()=>{
    const d=new Date().getDay(),p=WEEKLY_PLAN[d],h=new Date().getHours(),n=profile.name?`, ${profile.name}`:"";
    if(h<12){setCoachMsg(`בוקר טוב${n}! 🌅 היום ${p.day} — ${p.type} ${p.icon}${p.duration>0?` — ${p.duration} דקות. מוכן?`:" יום מנוחה!"}`);setCoachMood("fire");}
    else if(h<17){setCoachMsg(`היום ${p.day} — ${p.type} ${p.icon}. ${p.duration>0?"זמן מושלם לאימון! 💪":"יום מנוחה — תטען כוחות 🔋"}`);}
    else{setCoachMsg(`ערב טוב${n}! ${p.duration>0&&!workoutDone[new Date().toDateString()]?"עדיין יש זמן לאימון! 🌙":"כל הכבוד על היום! 🌟"}`);}
  },[]);

  // Streak update
  useEffect(()=>{
    const t=new Date().toDateString();
    if((workoutDone[t]||waterCount>=8)&&!streakData[t]) setStreakData(p=>({...p,[t]:true}));
  },[workoutDone,waterCount]);

  // ── DERIVED ───────────────────────────────────────────────────
  const todayStr      = new Date().toDateString();
  const jsDay         = new Date().getDay();
  const todayPlan     = WEEKLY_PLAN[jsDay];
  const todayDone     = workoutDone[todayStr];
  const todayChallenge= DAILY_CHALLENGES[jsDay];
  const challengeOK   = !!challengeDone[todayStr];
  const todaySteps    = stepsLog[todayStr] || 0;

  const currentWt = ()=> weightLog.length>0?parseFloat(weightLog[weightLog.length-1].weight):parseFloat(profile.weight)||null;
  const startWt   = ()=> parseFloat(profile.startWeight)||parseFloat(profile.weight)||null;
  const goalWt    = ()=>{ if(profile.goalWeight)return parseFloat(profile.goalWeight); const h=parseFloat(profile.height)/100; if(!h)return null; return parseFloat((22*h*h).toFixed(1)); };
  const progData  = ()=>{
    const sw=startWt(),cw=currentWt(),gw=goalWt();
    if(!sw||!cw||!gw)return null;
    const total=Math.abs(sw-gw); if(total<0.1)return{pct:100,remaining:0,atGoal:true};
    const lost=sw-cw,remaining=cw-gw,losing=sw>gw;
    const pct=losing?Math.min(Math.max((lost/total)*100,0),100):Math.min(Math.max(((cw-sw)/total)*100,0),100);
    return{pct:Math.round(pct),remaining:Math.abs(remaining).toFixed(1),lost:Math.abs(lost).toFixed(1),atGoal:Math.abs(remaining)<0.5};
  };
  const calcBMI   = ()=>{ const h=parseFloat(profile.height)/100,w=currentWt(); if(!h||!w)return null; return(w/(h*h)).toFixed(1); };
  const todayCals = ()=> log.filter(e=>new Date(e.date).toDateString()===todayStr).reduce((s,e)=>s+(e.calories||0),0);

  const WINDOW=8*3600*1000;
  const eatEnd=eatStart?new Date(new Date(eatStart).getTime()+WINDOW):null;
  const msLeft=eatEnd?eatEnd-now:null;
  const inWin=msLeft!==null&&msLeft>0;
  const fmt=ms=>{ if(ms<=0)return"00:00:00"; const h=Math.floor(ms/3600000),m=Math.floor((ms%3600000)/60000),s=Math.floor((ms%60000)/1000); return`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`; };
  const fmtWalk=ms=>{ const m=Math.floor(ms/60000),s=Math.floor((ms%60000)/1000); return`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`; };

  const cw=currentWt(),gw=goalWt(),sw=startWt(),bmi=calcBMI(),prog=progData(),totalToday=todayCals();
  const coachEmoji=coachMood==="celebrate"?"🏆":coachMood==="fire"?"🔥":coachMood==="happy"?"😄":"🤗";

  const streakDays=WEEKLY_PLAN.map((p,i)=>{
    const d=new Date(); d.setDate(d.getDate()-((jsDay-i+7)%7));
    const str=d.toDateString();
    return{label:p.short,str,isToday:str===todayStr,ok:!!streakData[str]};
  });
  const streakCount=streakDays.filter(d=>d.ok).length;

  // Step chart: last 7 days
  const stepHistory = Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-6+i);
    const str=d.toDateString();
    return{ label:WEEKLY_PLAN[d.getDay()].short, str, steps:stepsLog[str]||0, isToday:str===todayStr };
  });

  // Walk calorie burn: ~5 kcal/min average
  const walkMinutes = Math.floor(walkElapsed/60000);
  const walkKcal    = Math.round(walkMinutes * 5);

  // ── WALK HANDLERS ─────────────────────────────────────────────
  const startWalk = ()=>{ setWalkActive(true); setWalkPaused(false); setWalkElapsed(0); setWalkStart(Date.now()); };
  const pauseWalk = ()=>{ setWalkPaused(p=>!p); };
  const finishWalk = ()=>{
    setWalkActive(false); setWalkPaused(false);
    if(walkMinutes>0){
      // Log to food/activity log as negative (burned)
      const entry = { id:Date.now(), food:`הליכה ${walkMinutes} דקות`, calories:-walkKcal, description:`הליכה בחוץ — שרפת ${walkKcal} קק״ל`, date:new Date().toISOString(), type:"activity" };
      setLog(prev=>[entry,...prev]);
      setCoachMsg(`כל הכבוד! הלכת ${walkMinutes} דקות ושרפת ${walkKcal} קק״ל 🔥💪`);
      setCoachMood("celebrate");
      // Mark workout done if long enough
      if(walkMinutes>=15) setWorkoutDone(p=>({...p,[todayStr]:true}));
    }
    setWalkElapsed(0);
  };

  const saveSteps = ()=>{
    const n=parseInt(stepsInput); if(!n||n<0)return;
    setStepsLog(p=>({...p,[todayStr]:n}));
    setShowStepsMdl(false); setStepsInput("");
    setCoachMsg(`${n.toLocaleString("he-IL")} צעדים היום${n>=STEP_GOAL?" 🏆 הגעת ליעד!":" 💪 המשך ככה!"}`);
    setCoachMood(n>=STEP_GOAL?"celebrate":"happy");
  };

  // ── API ACTIONS ───────────────────────────────────────────────
  const askCoach = async ()=>{
    setCoachLoading(true);
    const ws=inWin?`נשאר ${fmt(msLeft)} בחלון`:eatStart?"בצום":"טרם אכל";
    const pr=progData();
    const todayLogs=log.filter(e=>new Date(e.date).toDateString()===todayStr&&e.type!=="activity");
    const totalProtein=todayLogs.reduce((s,e)=>s+(e.protein||0),0);
    const proteinGoal=cw?Math.round(cw*1.5):100;
    const proteinGap=Math.max(0,proteinGoal-totalProtein);
    const proteinNote=proteinGap>20?`חסר ${proteinGap}ג׳ חלבון מיעד ${proteinGoal}ג׳ — כדאי להוסיף גבינה, ביצים או טונה.`:`אכל ${totalProtein}ג׳ חלבון מתוך יעד ${proteinGoal}ג׳.`;
    const prompt=`מאמן כושר. ${profile.name||"חבר"}, גיל ${profile.age}, BMI ${bmi}, משקל ${cw}ק״ג, יעד ${gw}ק״ג. התקדמות: ${pr?.pct||0}%. היום ${todayPlan.day}. אימון: ${todayDone?"הושלם":"טרם"}. קלוריות: ${totalToday}. חלבון: ${proteinNote} מים: ${waterCount}. צעדים: ${todaySteps}. חלון: ${ws}. רצף: ${streakCount}/7. ${proteinGap>20?"התייחס לחוסר בחלבון ותן המלצת אוכל קונקרטית.":"עצה כללית מוטיבציה."} 2 משפטים בעברית.`;
    try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:200,messages:[{role:"user",content:prompt}]})});const d=await r.json();setCoachMsg(d.content?.[0]?.text||"אתה מדהים! 🌟");setCoachMood("happy");}
    catch{setCoachMsg("שגיאת חיבור. אתה מדהים! 🌟");}
    setCoachLoading(false);
  };

  const logFood = async ()=>{
    if(!foodInput.trim())return; setLoading(true);
    if(!eatStart)setEatStart(new Date().toISOString());
    try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:250,messages:[{role:"user",content:`הערך מאקרו לארוחה: "${foodInput}". החזר JSON בלבד ללא טקסט נוסף: {"calories":מספר,"protein":מספר,"carbs":מספר,"fat":מספר,"description":"תיאור קצר בעברית"}`}]})});
    const d=await r.json();let p={calories:0,protein:0,carbs:0,fat:0,description:foodInput};
    try{p=JSON.parse((d.content?.[0]?.text||"{}").replace(/```json|```/g,"").trim());}catch{}
    setLog(prev=>[{id:Date.now(),food:foodInput,calories:p.calories,protein:p.protein||0,carbs:p.carbs||0,fat:p.fat||0,description:p.description,date:new Date().toISOString()},...prev]);
    setFoodInput("");
    const proteinEmoji = (p.protein||0)>=20?"💪":"🥗";
    setCoachMsg(`${p.description} — ${p.calories} קק״ל | חלבון: ${p.protein||0}ג׳ ${proteinEmoji}`);
    setCoachMood(p.calories>700?"neutral":"happy");
    }catch{setCoachMsg("לא הצלחתי להעריך. נסה שוב 🙏");}
    setLoading(false);
  };

  const analyzePhoto = async (file) => {
    if(!file) return;
    setPhotoLoading(true); setPhotoPreview(null); setPhotoResult(null); setShowPhotoConf(false);
    // Convert to base64
    const base64 = await new Promise((res,rej)=>{
      const r=new FileReader();
      r.onload=()=>res(r.result.split(",")[1]);
      r.onerror=()=>rej();
      r.readAsDataURL(file);
    });
    const previewUrl = `data:${file.type};base64,${base64}`;
    setPhotoPreview(previewUrl);
    try {
      const resp = await fetch(API_URL, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:350,
          messages:[{
            role:"user",
            content:[
              { type:"image", source:{ type:"base64", media_type:file.type, data:base64 } },
              { type:"text",  text:`זהה את כל המרכיבים בצלחת. העריך כמויות. החזר JSON בלבד ללא טקסט נוסף:
{"items":["פריט1 כמות","פריט2 כמות"],"description":"תיאור קצר בעברית של הארוחה","calories":מספר,"protein":מספר,"carbs":מספר,"fat":מספר}` }
            ]
          }]
        })
      });
      const data = await resp.json();
      let parsed = {items:["לא זוהו פריטים"],description:"ארוחה לא מזוהה",calories:0,protein:0,carbs:0,fat:0};
      try { parsed = JSON.parse((data.content?.[0]?.text||"{}").replace(/```json|```/g,"").trim()); } catch {}
      setPhotoResult(parsed);
      setShowPhotoConf(true);
    } catch {
      setPhotoResult({items:["שגיאה בניתוח"],description:"שגיאת חיבור",calories:0,protein:0,carbs:0,fat:0});
      setShowPhotoConf(true);
    }
    setPhotoLoading(false);
  };

  const confirmPhotoLog = () => {
    if(!photoResult) return;
    if(!eatStart) setEatStart(new Date().toISOString());
    setLog(prev=>[{
      id:Date.now(), food:photoResult.description,
      calories:photoResult.calories, protein:photoResult.protein||0,
      carbs:photoResult.carbs||0, fat:photoResult.fat||0,
      description:photoResult.description, date:new Date().toISOString(),
      fromPhoto:true
    },...prev]);
    setCoachMsg(`📸 ${photoResult.description} — ${photoResult.calories} קק״ל | חלבון: ${photoResult.protein||0}ג׳ 💪`);
    setCoachMood("happy");
    setShowPhotoConf(false); setPhotoPreview(null); setPhotoResult(null);
  };

  const cancelPhotoLog = () => {
    setShowPhotoConf(false); setPhotoPreview(null); setPhotoResult(null);
  };

  const completeWorkout = async () => {
    setWorkoutDone(p=>({...p,[todayStr]:true}));
    setShowCel(true);setTimeout(()=>setShowCel(false),3500);
    setCoachLoading(true);setCoachMood("celebrate");
    try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:130,messages:[{role:"user",content:`${profile.name||"חבר"} סיים/ה אימון ${todayPlan.type} ${todayPlan.duration} דקות! תגובה נלהבת (2 משפטים) עם אימוג׳ים + המלצה לאכילה לשיקום.`}]})});const d=await r.json();setCoachMsg(d.content?.[0]?.text||"🏆 מדהים! חלבון לשיקום 💪");}
    catch{setCoachMsg("🏆 אימון מושלם! כל הכבוד!");}
    setCoachLoading(false);
  };

  const submitWeight = async ()=>{
    const nw=parseFloat(newWtInput); if(!nw||nw<20||nw>300)return;
    const prev=currentWt(),diff=prev?(nw-prev).toFixed(1):null;
    setWeightLog(p=>[...p,{date:new Date().toISOString(),weight:nw}]);
    const upd={...profile,weight:String(nw)};
    if(!profile.startWeight)upd.startWeight=String(nw);
    setProfile(upd);setShowWeightMdl(false);setNewWtInput("");
    if(gw&&Math.abs(nw-gw)<0.5){
      setCoachLoading(true);setCoachMood("celebrate");
      try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:200,messages:[{role:"user",content:`${profile.name||"חבר"} הגיע/ה ליעד ${gw}ק״ג! JSON: {"message":"...","newGoal":מספר}`}]})});
      const d=await r.json();let p={message:`🎉 הגעת ליעד! המשקל שלך ${nw}ק״ג. עכשיו נשמר על זה!`};
      try{p=JSON.parse((d.content?.[0]?.text||"{}").replace(/```json|```/g,"").trim());}catch{}
      setGoalMsg(p.message);setCoachMsg(p.message);setShowGoalMdl(true);}
      catch{setCoachMsg("🏆 הגעת ליעד! מדהים!");}
      setCoachLoading(false);setShowCel(true);setTimeout(()=>setShowCel(false),4000);return;
    }
    setCoachLoading(true);
    const dir=diff!==null?(parseFloat(diff)<-0.1?"ירד":parseFloat(diff)>0.1?"עלה":"נשאר"):"ראשון";
    const pr=progData();
    try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:160,messages:[{role:"user",content:`מאמן כושר. ${profile.name||"חבר"} שקל/ה ${nw}ק״ג. שינוי: ${diff!==null?`${parseFloat(diff)>0?"+":""}${diff}ק״ג (${dir})`:"ראשון"}. יעד: ${gw}ק״ג. נשאר: ${pr?.remaining||"?"}ק״ג. ${dir==="עלה"||dir==="נשאר"?"טיפ מוטיבציה.":"חגוג/י!"} 2 משפטים בעברית.`}]})});
    const d=await r.json();setCoachMsg(d.content?.[0]?.text||"כל הכבוד על המעקב! 💪");
    setCoachMood(dir==="ירד"?"celebrate":dir==="עלה"?"fire":"happy");
    }catch{setCoachMsg("כל הכבוד על הצ׳ק-אין! 💪");}
    setCoachLoading(false);
    if(dir==="ירד"){setShowCel(true);setTimeout(()=>setShowCel(false),2500);}
  };

  const saveProfile=()=>{
    const h=parseFloat(tempProfile.height)/100;
    const ag=h?parseFloat((22*h*h).toFixed(1)):null;
    const gwv=tempProfile.goalWeight?parseFloat(tempProfile.goalWeight):ag;
    setProfile({...tempProfile,goalWeight:String(gwv||""),startWeight:tempProfile.startWeight||tempProfile.weight});
    setEditProfile(false);
  };
  const acceptGoal=(g)=>{ setProfile(p=>({...p,goalWeight:String(g),startWeight:String(currentWt())})); setWeightLog([]); setShowGoalMdl(false); };
  const tapWater=(i)=>{ setWaterCount(i<waterCount?i:i+1); setAnimWater(i); setTimeout(()=>setAnimWater(null),350); };

  // ── STYLES ────────────────────────────────────────────────────
  const S={
    app:    {fontFamily:"-apple-system,'Assistant','Helvetica Neue',sans-serif",background:C.bgPage,minHeight:"100vh",maxWidth:430,margin:"0 auto",color:C.text,direction:"rtl"},
    content:{paddingBottom:110},
    hdr:    {padding:"54px 20px 18px",background:C.bg,borderBottom:"1px solid #ececec",marginBottom:6},
    title:  {fontSize:10,letterSpacing:5,color:C.mint,fontWeight:800,marginBottom:14,textTransform:"uppercase"},
    coach:  {background:C.coachBg,border:"none",borderRadius:24,padding:"15px 16px",display:"flex",gap:13,alignItems:"flex-start",boxShadow:"0 2px 14px rgba(208,80,48,0.10), 0 8px 32px rgba(0,0,0,0.06)"},
    avatar: (m)=>({width:52,height:52,borderRadius:"50%",flexShrink:0,
               background:m==="celebrate"?"linear-gradient(145deg,#fbbf24,#f59e0b)":m==="fire"?"linear-gradient(145deg,#fb923c,#f87171)":m==="happy"?"linear-gradient(145deg,#6ee7b7,#2dd4a0)":"linear-gradient(145deg,#fdba74,#fb923c)",
               display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,
               boxShadow:"0 4px 16px rgba(251,146,60,0.35)"}),
    cLbl:   {fontSize:9,letterSpacing:3,color:C.coachLbl,marginBottom:3,fontWeight:800},
    cTxt:   {fontSize:13.5,lineHeight:1.7,color:C.coachText,flex:1},
    cAsk:   {alignSelf:"flex-end",background:C.coachBdr,border:"none",borderRadius:10,padding:"6px 13px",color:C.coachLbl,fontSize:11,cursor:"pointer",fontWeight:700},
    sec:    {padding:"0 18px",marginTop:18},
    secT:   {fontSize:9,letterSpacing:4,color:C.mint,marginBottom:12,fontWeight:800,textTransform:"uppercase"},
    card:   {background:C.bg,border:"none",borderRadius:24,padding:"18px",boxShadow:C.sCard,marginBottom:14},
    row:    {display:"flex",gap:10},
    stat:   {flex:1,background:C.bg,border:"none",borderRadius:20,padding:"14px 8px",textAlign:"center",boxShadow:C.sCard},
    statV:  {fontSize:22,fontWeight:700,color:C.text,lineHeight:1},
    statL:  {fontSize:9,color:C.textMuted,marginTop:4,fontWeight:500},
    input:  {width:"100%",background:"#f4f6f9",border:"none",borderRadius:14,padding:"13px 15px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"},
    btn:    {background:`linear-gradient(175deg,${C.mint},${C.mintDk})`,border:"none",borderRadius:18,padding:"15px 22px",color:"#fff",fontSize:14,cursor:"pointer",fontWeight:700,boxShadow:C.sBtn,width:"100%",marginTop:11,letterSpacing:"0.02em"},
    btnSky: {background:`linear-gradient(175deg,${C.sky},#0284c7)`,border:"none",borderRadius:18,padding:"15px 22px",color:"#fff",fontSize:14,cursor:"pointer",fontWeight:700,boxShadow:C.sBtnSky,width:"100%",marginTop:11,letterSpacing:"0.02em"},
    btnAmb: {background:"linear-gradient(175deg,#f5a030,#d97706)",border:"none",borderRadius:18,padding:"15px 22px",color:"#fff",fontSize:14,cursor:"pointer",fontWeight:700,boxShadow:C.sBtnAmb,width:"100%",marginTop:11,letterSpacing:"0.02em"},
    btnRed: {background:`linear-gradient(175deg,${C.appleRed},#cc1100)`,border:"none",borderRadius:18,padding:"15px 22px",color:"#fff",fontSize:14,cursor:"pointer",fontWeight:700,boxShadow:C.sBtnRed,width:"100%",marginTop:11,letterSpacing:"0.02em"},
    btnG:   {background:"#f0f2f5",border:"none",borderRadius:14,padding:"10px 18px",color:C.textSec,fontSize:12,cursor:"pointer",fontWeight:600},
    btnDng: {background:C.redLt,border:"none",borderRadius:18,padding:"15px 22px",color:C.red,fontSize:14,cursor:"pointer",fontWeight:700,width:"100%",marginTop:11},
    btnSm:  {background:`linear-gradient(175deg,${C.mint},${C.mintDk})`,border:"none",borderRadius:12,padding:"7px 15px",color:"#fff",fontSize:11,cursor:"pointer",fontWeight:700,boxShadow:"0 2px 8px rgba(45,212,160,0.35)"},
    btnVid: (a)=>({background:a?C.redLt:"#fff5f0",border:"none",borderRadius:10,padding:"6px 13px",color:a?C.red:"#c2410c",fontSize:11,cursor:"pointer",fontWeight:700}),
    tBox:   (ok)=>({textAlign:"center",padding:"20px 16px",borderRadius:22,background:ok?C.mintXlt:C.redLt,border:"none",marginBottom:10,boxShadow:ok?"0 4px 20px rgba(45,212,160,0.15)":"0 4px 20px rgba(232,81,106,0.12)"}),
    tNum:   (ok)=>({fontSize:46,fontWeight:300,color:ok?C.green:C.red,letterSpacing:5,fontFamily:"ui-monospace,'SF Mono',monospace"}),
    tLbl:   {fontSize:9,color:C.textMuted,letterSpacing:3,marginBottom:8,fontWeight:600},
    wBtn:   (a,anim)=>({width:40,height:40,borderRadius:"50%",border:"none",background:a?`linear-gradient(145deg,${C.mint},${C.mintDk})`:"#f0f2f5",fontSize:a?16:14,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:a?"#fff":C.textMuted,boxShadow:a?C.sBtn:C.sCard,fontWeight:"bold",transition:"transform 0.2s",transform:anim?"scale(1.45)":"scale(1)"}),
    logRow: {padding:"12px 0",borderBottom:"1px solid #f4f4f6",display:"flex",justifyContent:"space-between",alignItems:"flex-start"},
    logN:   {fontSize:14,color:C.text,marginBottom:2,fontWeight:600},
    logC:   {fontSize:22,fontWeight:700},
    logT:   {fontSize:10,color:C.textMuted,fontWeight:500},
    bmiBar: {height:8,borderRadius:6,background:"#ebebeb",marginTop:12,overflow:"hidden"},
    bmiP:   (p)=>({height:"100%",borderRadius:6,width:`${Math.min(p,100)}%`,background:p<40?"#60a5fa":p<65?C.mint:p<80?"#f59e0b":C.red,transition:"width 1s cubic-bezier(0.4,0,0.2,1)"}),
    nav:    {position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:"rgba(255,255,255,0.78)",backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",borderTop:"1px solid rgba(0,0,0,0.07)",display:"flex",padding:"12px 0 28px",zIndex:100,boxShadow:"0 -2px 20px rgba(0,0,0,0.06)"},
    navBtn: (a)=>({flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4,background:"none",border:"none",cursor:"pointer",color:a?C.mint:"#b0b8c8",transition:"color 0.15s"}),
    cel:    {position:"fixed",inset:0,zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,0.92)",backdropFilter:"blur(8px)",flexDirection:"column"},
    modal:  {position:"fixed",inset:0,zIndex:998,display:"flex",alignItems:"flex-end",justifyContent:"center",background:"rgba(0,0,0,0.20)"},
    mCard:  {background:C.bg,borderRadius:"28px 28px 0 0",padding:"30px 22px 46px",width:"100%",maxWidth:430,boxShadow:"0 -8px 40px rgba(0,0,0,0.13)"},
    fRow:   {marginBottom:12},
    fLbl:   {fontSize:11,color:C.textSec,marginBottom:6,display:"block",fontWeight:600},
  };

  // ── SUB-COMPONENTS ────────────────────────────────────────────

  // Streak bar
  const StreakBar = ()=>(
    <div style={S.card}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13}}>
        <div>
          <div style={{fontSize:14,fontWeight:700,color:C.text}}>רצף שבועי 🔥</div>
          <div style={{fontSize:11,color:C.textMuted,marginTop:2}}>{streakCount}/7 ימי הצלחה השבוע</div>
        </div>
        <div style={{fontSize:24}}>{streakCount>=7?"🏆":streakCount>=5?"⚡":streakCount>=3?"💪":"🌱"}</div>
      </div>
      <div style={{display:"flex",gap:5}}>
        {streakDays.map((d,i)=>(
          <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
            <div style={{width:"100%",aspectRatio:"1",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:12,fontWeight:700,
              background:d.ok?`linear-gradient(145deg,${C.mint},${C.mintDk})`:d.isToday?"#edfaf5":"#f2f4f7",
              boxShadow:d.ok?`0 3px 12px rgba(45,212,160,0.42)`:"none",
              border:d.isToday&&!d.ok?`2px solid ${C.mintLt}`:"none",
              color:d.ok?"#fff":d.isToday?C.mint:C.textMuted,transition:"all 0.3s"
            }}>{d.ok?"✓":d.label}</div>
            <div style={{fontSize:8,color:d.isToday?C.mint:C.textMuted,fontWeight:d.isToday?700:400}}>{d.label}</div>
          </div>
        ))}
      </div>
      {streakCount>=5&&<div style={{marginTop:11,fontSize:11,color:C.mint,fontWeight:700,textAlign:"center"}}>מדהים! {streakCount} ימים ברצף — המשך/י ככה! 🌟</div>}
    </div>
  );

  // Daily Challenge
  const DailyChallenge = ()=>(
    <div style={{...S.card,background:challengeOK?C.mintXlt:"#fffaf5",boxShadow:challengeOK?"0 4px 20px rgba(45,212,160,0.18)":C.sCard}}>
      <div style={{display:"flex",alignItems:"flex-start",gap:11}}>
        <div style={{fontSize:26,flexShrink:0,marginTop:2}}>{challengeOK?"✅":"🎯"}</div>
        <div style={{flex:1}}>
          <div style={{fontSize:9,letterSpacing:3,color:challengeOK?C.green:C.amber,fontWeight:800,marginBottom:4}}>אתגר יומי</div>
          <div style={{fontSize:14,color:challengeOK?C.textMuted:C.text,fontWeight:600,marginBottom:challengeOK?0:10,textDecoration:challengeOK?"line-through":"none"}}>{todayChallenge}</div>
          {!challengeOK&&<button style={S.btnSm} onClick={()=>setChallengeDone(p=>({...p,[todayStr]:true}))}>בוצע ✓</button>}
          {challengeOK&&<div style={{fontSize:11,color:C.green,fontWeight:700,marginTop:4}}>כל הכבוד! אתגר הושלם 🌟</div>}
        </div>
      </div>
    </div>
  );

  // ── STEPS WIDGET (Apple Health style) ─────────────────────────
  const StepsWidget = ()=>{
    const pct     = Math.min((todaySteps/STEP_GOAL)*100,100);
    const maxSteps= Math.max(...stepHistory.map(d=>d.steps), STEP_GOAL*0.3);
    return (
      <div style={{...S.card,background:"#fff",overflow:"hidden",position:"relative"}}>
        {/* Apple Health top strip */}
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:14}}>
          <div>
            <div style={{fontSize:9,letterSpacing:3,color:C.appleRed,fontWeight:800,marginBottom:4,textTransform:"uppercase"}}>🏃 צעדים היום</div>
            <div style={{display:"flex",alignItems:"baseline",gap:5}}>
              <span style={{fontSize:40,fontWeight:800,color:C.appleRed,lineHeight:1}}>{todaySteps.toLocaleString("he-IL")}</span>
              <span style={{fontSize:12,color:C.textMuted,fontWeight:500}}>צעד</span>
            </div>
            <div style={{fontSize:11,color:C.textSec,marginTop:3}}>
              יעד: {STEP_GOAL.toLocaleString("he-IL")} {pct>=100?"✅ הגעת!":` · נשאר ${(STEP_GOAL-todaySteps).toLocaleString("he-IL")}`}
            </div>
          </div>
          {/* Circular ring */}
          <div style={{position:"relative",width:66,height:66}}>
            <svg width="66" height="66" style={{transform:"rotate(-90deg)"}}>
              <circle cx="33" cy="33" r="27" fill="none" stroke="#f5e8e8" strokeWidth="7"/>
              <circle cx="33" cy="33" r="27" fill="none" stroke={C.appleRed} strokeWidth="7"
                strokeDasharray={`${2*Math.PI*27}`}
                strokeDashoffset={`${2*Math.PI*27*(1-pct/100)}`}
                strokeLinecap="round"
                style={{transition:"stroke-dashoffset 1s ease",filter:`drop-shadow(0 0 4px ${C.appleRed}88)`}}/>
            </svg>
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:C.appleRed}}>{Math.round(pct)}%</div>
          </div>
        </div>

        {/* Bar chart — last 7 days */}
        <div style={{marginBottom:12}}>
          <div style={{fontSize:9,color:C.textMuted,letterSpacing:2,marginBottom:8,fontWeight:600}}>7 ימים אחרונים</div>
          <div style={{display:"flex",alignItems:"flex-end",gap:4,height:50}}>
            {stepHistory.map((d,i)=>{
              const h=d.steps>0?Math.max(6,Math.round((d.steps/maxSteps)*42)):4;
              const filled=d.steps>=STEP_GOAL;
              return (
                <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                  <div style={{width:"100%",height:h,borderRadius:5,
                    background:d.isToday
                      ? (filled?`linear-gradient(180deg,${C.appleRed},#cc1100)`:`linear-gradient(180deg,${C.appleOrange},${C.appleRed})`)
                      : (filled?"#ff8099":d.steps>0?"#ffb3be":"#f0f2f5"),
                    boxShadow:d.isToday?`0 2px 8px rgba(255,59,48,0.35)`:"none",
                    transition:"height 0.6s ease"}}/>
                  <div style={{fontSize:7,color:d.isToday?C.appleRed:C.textMuted,fontWeight:d.isToday?700:400}}>{d.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calories burned from steps estimate */}
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {[
            {icon:"🔥",label:"שרפת",val:Math.round(todaySteps*0.04),unit:"קק״ל",col:C.appleOrange},
            {icon:"📍",label:"מרחק",val:(todaySteps*0.0007).toFixed(1),unit:"ק״מ",col:C.sky},
            {icon:"⏱",label:"זמן הליכה",val:Math.round(todaySteps/100),unit:"דקות",col:C.green},
          ].map(({icon,label,val,unit,col})=>(
            <div key={label} style={{flex:1,background:"#f8f9fb",borderRadius:14,padding:"9px 7px",textAlign:"center"}}>
              <div style={{fontSize:14,marginBottom:2}}>{icon}</div>
              <div style={{fontSize:14,fontWeight:700,color:col}}>{val}</div>
              <div style={{fontSize:8,color:C.textMuted,marginTop:1}}>{unit}</div>
              <div style={{fontSize:8,color:C.textMuted}}>{label}</div>
            </div>
          ))}
        </div>

        <button style={{...S.btn,background:`linear-gradient(175deg,${C.appleRed},#cc1100)`,boxShadow:C.sBtnRed,marginTop:0}} onClick={()=>setShowStepsMdl(true)}>
          עדכן צעדים מהאייפון 📲
        </button>
      </div>
    );
  };

  // ── WALK TIMER WIDGET ─────────────────────────────────────────
  const WalkTimerWidget = ()=>{
    const mins = Math.floor(walkElapsed/60000);
    const secs = Math.floor((walkElapsed%60000)/1000);
    const kcal = Math.round(mins*5);
    return (
      <div style={{background:"linear-gradient(145deg,#f0fdf8,#e6faf3)",border:"none",borderRadius:24,padding:"20px 18px",boxShadow:"0 4px 24px rgba(24,184,96,0.18)",marginBottom:14}}>
        <div style={{textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:9,letterSpacing:3,color:C.appleGreen,fontWeight:800,marginBottom:8,textTransform:"uppercase"}}>🚶‍♂️ הליכה בחוץ — פעיל</div>
          {/* Live Timer Display */}
          <div style={{fontSize:60,fontWeight:200,color:C.green,letterSpacing:6,fontFamily:"ui-monospace,'SF Mono',monospace",lineHeight:1,textShadow:`0 0 20px rgba(24,184,96,0.3)`}}>
            {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
          </div>
          <div style={{fontSize:10,color:C.textMuted,letterSpacing:2,marginTop:5,fontWeight:600}}>שעות : דקות : שניות</div>
          {/* Live stats */}
          <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:14}}>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:22,fontWeight:700,color:C.appleOrange}}>{kcal}</div>
              <div style={{fontSize:9,color:C.textMuted}}>קק״ל</div>
            </div>
            <div style={{width:1,background:"#d4f0e4"}}/>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:22,fontWeight:700,color:C.sky}}>{(mins*80).toLocaleString("he-IL")}</div>
              <div style={{fontSize:9,color:C.textMuted}}>צעדים (הערכה)</div>
            </div>
            <div style={{width:1,background:"#d4f0e4"}}/>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:22,fontWeight:700,color:C.green}}>{(mins*0.056).toFixed(2)}</div>
              <div style={{fontSize:9,color:C.textMuted}}>ק״מ</div>
            </div>
          </div>
          {/* Pulse animation */}
          {!walkPaused&&(
            <div style={{marginTop:12,display:"flex",justifyContent:"center",gap:4,alignItems:"center"}}>
              {[0,1,2,3,4].map(i=>(
                <div key={i} style={{width:4,background:C.mint,borderRadius:2,
                  animation:`walkPulse 0.8s ${i*0.12}s ease-in-out infinite alternate`,
                  height:8+Math.sin(i)*4}}/>
              ))}
            </div>
          )}
        </div>
        {/* Controls */}
        <div style={{display:"flex",gap:10}}>
          <button style={{...S.btnG,flex:1,padding:"12px",fontSize:13,fontWeight:700}}
            onClick={pauseWalk}>{walkPaused?"▶ המשך":"⏸ השהה"}</button>
          <button style={{...S.btnRed,flex:1,marginTop:0,padding:"12px",fontSize:13}}
            onClick={finishWalk}>⏹ סיים הליכה</button>
        </div>
        {mins>0&&<div style={{textAlign:"center",marginTop:9,fontSize:11,color:C.green,fontWeight:600}}>כבר שרפת {kcal} קלוריות! 🔥</div>}
      </div>
    );
  };

  // Progress card
  const ProgressCard = ()=>{
    if(!prog||!cw||!gw) return(
      <div style={{...S.card,background:C.mintXlt}}>
        <div style={{textAlign:"center",padding:"6px 0"}}>
          <div style={{fontSize:32,marginBottom:10}}>⚖️</div>
          <div style={{fontSize:13,color:C.textSec,marginBottom:14}}>הזן משקל התחלתי ויעד לצפייה בהתקדמות</div>
          <button style={{...S.btn,marginTop:0}} onClick={()=>setShowWeightMdl(true)}>עדכון משקל שבועי ⚖️</button>
        </div>
      </div>
    );
    const pct=prog.pct, barCol=pct>=100?C.amber:pct>=60?C.mint:pct>=30?C.sky:"#60a5fa";
    const wTrend=weightLog.length>=2?(weightLog[weightLog.length-1].weight-weightLog[weightLog.length-2].weight).toFixed(1):null;
    return(
      <div style={{...S.card,background:pct>=100?C.amberLt:C.mintXlt,boxShadow:pct>=100?"0 4px 24px rgba(240,160,48,0.18)":"0 4px 24px rgba(45,212,160,0.14)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
          <div>
            <div style={{fontSize:9,color:C.textMuted,letterSpacing:2,marginBottom:3,fontWeight:600}}>{pct>=100?"🏆 הגעת ליעד!":"התקדמות לעומת היעד"}</div>
            <div style={{fontSize:36,fontWeight:800,color:barCol,lineHeight:1}}>{pct}%</div>
            <div style={{fontSize:11,color:C.textSec,marginTop:4,fontWeight:500}}>{pct>=100?"עכשיו ליעד חדש!":pct>0?`עברת ${pct}% מהדרך 💪`:"כל צעד קדימה חשוב!"}</div>
          </div>
          <div style={{textAlign:"left"}}>
            <div style={{fontSize:9,color:C.textMuted,marginBottom:2,fontWeight:600}}>נשאר</div>
            <div style={{fontSize:28,fontWeight:300,color:C.text}}>{prog.remaining}</div>
            <div style={{fontSize:10,color:C.textMuted}}>ק״ג</div>
          </div>
        </div>
        <div style={{height:14,background:"rgba(0,0,0,0.06)",borderRadius:9,overflow:"visible",position:"relative",marginBottom:8}}>
          <div style={{position:"absolute",top:0,right:0,height:"100%",width:`${Math.min(pct,100)}%`,borderRadius:9,
            background:`linear-gradient(90deg,${barCol}88,${barCol})`,
            boxShadow:pct>5?`0 0 14px ${barCol}88`:"none",
            transition:"width 1.2s cubic-bezier(0.4,0,0.2,1)"}}/>
          {[25,50,75].map(t=><div key={t} style={{position:"absolute",top:0,right:`${t}%`,width:1.5,height:"100%",background:"rgba(255,255,255,0.55)"}}/>)}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:C.textMuted,marginBottom:14,fontWeight:500}}>
          <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {[{l:"התחלה",v:`${sw||"?"}`,col:"#64748b"},{l:"עכשיו",v:`${cw||"?"}`,col:barCol},{l:"יעד",v:`${gw||"?"}`,col:C.green}].map(({l,v,col})=>(
            <div key={l} style={{flex:1,background:C.bg,borderRadius:14,padding:"9px 6px",textAlign:"center",boxShadow:C.sCard}}>
              <div style={{fontSize:9,color:C.textMuted,marginBottom:2,fontWeight:500}}>{l}</div>
              <div style={{fontSize:18,fontWeight:700,color:col}}>{v}</div>
              <div style={{fontSize:9,color:C.textMuted}}>ק״ג</div>
            </div>
          ))}
        </div>
        {wTrend!==null&&(
          <div style={{background:parseFloat(wTrend)<0?C.mintLt:parseFloat(wTrend)>0?C.redLt:"#f1f5f9",borderRadius:12,padding:"9px 13px",marginBottom:12,display:"flex",alignItems:"center",gap:9}}>
            <span style={{fontSize:18}}>{parseFloat(wTrend)<0?"📉":parseFloat(wTrend)>0?"📈":"➡️"}</span>
            <div>
              <div style={{fontSize:12,fontWeight:700,color:parseFloat(wTrend)<0?C.green:parseFloat(wTrend)>0?C.red:C.textSec}}>{parseFloat(wTrend)<0?`ירדת ${Math.abs(wTrend)} ק״ג 🎉`:parseFloat(wTrend)>0?`עלית ${Math.abs(wTrend)} ק״ג`:"משקל יציב"}</div>
              <div style={{fontSize:10,color:C.textMuted}}>לעומת השקילה הקודמת</div>
            </div>
          </div>
        )}
        {weightLog.length>1&&(
          <div style={{marginBottom:12}}>
            <div style={{fontSize:9,color:C.textMuted,letterSpacing:2,marginBottom:7,fontWeight:600}}>היסטוריית משקל</div>
            <div style={{display:"flex",alignItems:"flex-end",gap:3,height:44}}>
              {weightLog.slice(-8).map((entry,i,arr)=>{
                const vals=arr.map(e=>parseFloat(e.weight)),mn=Math.min(...vals),mx=Math.max(...vals),range=mx-mn||1;
                const hPct=(entry.weight-mn)/range;
                const barH=Math.max(6,Math.round((1-hPct)*36)+6);
                const isLast=i===arr.length-1;
                const p=i/(arr.length-1||1);
                return(
                  <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                    <div style={{width:"100%",height:barH,borderRadius:5,
                      background:isLast?`linear-gradient(180deg,${C.mint},${C.mintDk})`:`rgba(45,212,160,${0.20+p*0.55})`,
                      boxShadow:isLast?`0 2px 8px rgba(45,212,160,0.35)`:"none",transition:"height 0.5s ease"}}/>
                    <div style={{fontSize:7,color:C.textMuted}}>{new Date(entry.date).toLocaleDateString("he-IL",{day:"2-digit",month:"2-digit"})}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <button style={{...S.btn,marginTop:0}} onClick={()=>setShowWeightMdl(true)}>עדכון משקל שבועי ⚖️</button>
      </div>
    );
  };

  // Eating timer
  const EatTimer = ()=>{
    if(!eatStart) return(
      <div style={S.sec}><div style={S.secT}>חלון אכילה 16:8 ⏱️</div>
        <div style={S.card}><div style={{fontSize:13,color:C.textSec,marginBottom:12,textAlign:"center"}}>טרם התחלת את חלון האכילה היום</div>
          <button style={S.btn} onClick={()=>setEatStart(new Date().toISOString())}>התחל ארוחה ראשונה 🍽️</button></div></div>
    );
    return(
      <div style={S.sec}><div style={S.secT}>חלון אכילה 16:8 ⏱️</div>
        <div style={S.card}>
          {inWin?(
            <div style={S.tBox(true)}>
              <div style={S.tLbl}>זמן אכילה נותר</div>
              <div style={S.tNum(true)}>{fmt(msLeft)}</div>
              <div style={{fontSize:11,color:C.textSec,marginTop:7}}>חלון נסגר ב-{eatEnd?.toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"})}</div>
              <button style={{...S.btnG,marginTop:12,display:"block",margin:"12px auto 0"}} onClick={()=>setEatStart(null)}>אפס</button>
            </div>
          ):(
            <div style={S.tBox(false)}>
              <div style={S.tLbl}>אתה בצום 🚫</div>
              <div style={{fontSize:14,color:C.red,marginBottom:6,fontWeight:700}}>ארוחה ראשונה מחר ב-08:00</div>
              <div style={{fontSize:12,color:C.textSec}}>שתה מים, תה ירוק או קפה שחור ☕</div>
              <button style={{...S.btnG,marginTop:10,display:"block",margin:"10px auto 0"}} onClick={()=>setEatStart(null)}>אפס</button>
            </div>
          )}
        </div></div>
    );
  };

  // ── HOME TAB ──────────────────────────────────────────────────
  const HomeTab = ()=>(
    <div>
      <div style={S.hdr}>
        <div style={S.title}>FitPulse PRO · מאמן אישי</div>
        <div style={S.coach}>
          <div style={S.avatar(coachMood)}>{coachEmoji}</div>
          <div style={{flex:1}}>
            <div style={S.cLbl}>🔥 AI COACH</div>
            <div style={S.cTxt}>{coachLoading?"חושב...":coachMsg||"שלום! בואו נגיע ליעד יחד 💪"}</div>
          </div>
          <button onClick={askCoach} style={S.cAsk}>שאל</button>
        </div>
      </div>
      <div style={S.sec}><div style={S.secT}>רצף הצלחות</div><StreakBar/></div>
      <div style={S.sec}><div style={S.secT}>אתגר יומי</div><DailyChallenge/></div>
      <div style={S.sec}><div style={S.secT}>מרכז פעילות — צעדים 🏃</div><StepsWidget/></div>
      <div style={S.sec}><div style={S.secT}>התקדמות משקל</div><ProgressCard/></div>
      <EatTimer/>
      <div style={S.sec}>
        <div style={S.secT}>אימון היום</div>
        <div style={{background:todayPlan.bg,border:"none",borderRadius:22,padding:"16px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:C.sCard}}>
          <div>
            <div style={{fontSize:24}}>{todayPlan.icon}</div>
            <div style={{fontSize:15,color:C.text,fontWeight:700,marginTop:4}}>{todayPlan.type}</div>
            <div style={{fontSize:11,color:C.textMuted}}>{todayPlan.duration>0?`${todayPlan.duration} דקות · ${todayPlan.exercises.length} תרגילים`:"יום מנוחה"}</div>
          </div>
          {todayDone?<div style={{fontSize:34}}>✅</div>:<button style={{...S.btn,width:"auto",padding:"10px 18px",fontSize:12,marginTop:0}} onClick={()=>setTab("workout")}>התחל ▶</button>}
        </div>
      </div>
      <div style={S.sec}>
        <div style={S.secT}>סטטוס יומי</div>
        <div style={S.row}>
          {[{v:totalToday,l:"קלוריות"},{v:waterCount,l:"כוסות מים"},{v:todaySteps.toLocaleString("he-IL"),l:"צעדים"}].map(({v,l})=>(
            <div key={l} style={S.stat}><div style={S.statV}>{v}</div><div style={S.statL}>{l}</div></div>
          ))}
        </div>
      </div>
      <div style={S.sec}>
        <div style={S.secT}>מעקב מים 💧</div>
        <div style={S.card}>
          <div style={{fontSize:12,color:C.textSec,marginBottom:10}}>יעד: 8 כוסות ביום</div>
          <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
            {Array.from({length:8},(_,i)=>(
              <button key={i} style={S.wBtn(i<waterCount,animWater===i)} onClick={()=>tapWater(i)}>{i<waterCount?"✓":"·"}</button>
            ))}
          </div>
          <div style={{marginTop:9,fontSize:12,color:waterCount>=8?C.green:C.textSec,fontWeight:waterCount>=8?700:400}}>
            {waterCount>=8?"מדהים! הגעת ליעד המים 🏆":`עוד ${8-waterCount} כוסות ליעד`}
          </div>
        </div>
      </div>
    </div>
  );

  // ── WORKOUT TAB ───────────────────────────────────────────────
  const WorkoutTab = ()=>(
    <div>
      <div style={S.hdr}>
        <div style={S.title}>תוכנית כושר שבועית</div>
        <div style={{fontSize:12,color:C.textSec}}>היום: {todayPlan.day} · {todayPlan.type} {todayPlan.icon}</div>
      </div>
      {/* Walk Timer / Start Walk */}
      <div style={S.sec}>
        <div style={S.secT}>הליכה בחוץ 🚶‍♂️</div>
        {walkActive ? <WalkTimerWidget/> : (
          <div style={{...S.card,background:"linear-gradient(145deg,#f0fdf8,#e8faf2)"}}>
            <div style={{display:"flex",alignItems:"center",gap:13,marginBottom:14}}>
              <div style={{width:52,height:52,borderRadius:"50%",background:`linear-gradient(145deg,${C.appleGreen},#28a858)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,boxShadow:`0 4px 16px rgba(52,199,89,0.35)`}}>🚶‍♂️</div>
              <div>
                <div style={{fontSize:15,color:C.text,fontWeight:700}}>הליכה בחוץ</div>
                <div style={{fontSize:11,color:C.textMuted,marginTop:2}}>~5 קק״ל לדקה · טיימר חי</div>
              </div>
            </div>
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              {[{icon:"🔥",label:"שריפת קלוריות",val:"~5 לדקה"},{icon:"📍",label:"מרחק",val:"GPS סמלי"},{icon:"💚",label:"לב",val:"aerobic"}].map(({icon,label,val})=>(
                <div key={label} style={{flex:1,background:"rgba(255,255,255,0.7)",borderRadius:12,padding:"8px 6px",textAlign:"center"}}>
                  <div style={{fontSize:16}}>{icon}</div>
                  <div style={{fontSize:8,color:C.textMuted,marginTop:2}}>{val}</div>
                </div>
              ))}
            </div>
            <button style={{...S.btn,background:`linear-gradient(175deg,${C.appleGreen},#28a858)`,boxShadow:`0 4px 18px rgba(52,199,89,0.42), inset 0 1px 0 rgba(255,255,255,0.28)`,marginTop:0}}
              onClick={startWalk}>
              התחל הליכה בחוץ 🚶‍♂️
            </button>
          </div>
        )}
      </div>
      {/* Weekly plan */}
      <div style={S.sec}>
        <div style={S.secT}>תוכנית שבועית</div>
        {WEEKLY_PLAN.map((plan,idx)=>{
          const isToday=idx===jsDay,done=workoutDone[todayStr]&&isToday,isOpen=expandedDay===idx;
          return(
            <div key={idx} style={{marginBottom:9}}>
              <div onClick={()=>setExpandedDay(isOpen?null:idx)}
                style={{background:isToday?plan.bg:C.bg,border:"none",borderRadius:isOpen?"20px 20px 0 0":20,padding:"13px 15px",display:"flex",alignItems:"center",gap:12,cursor:"pointer",boxShadow:isToday?C.sCard:"0 1px 6px rgba(0,0,0,0.05)"}}>
                <div style={{fontSize:22}}>{done?"✅":plan.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,color:C.text,fontWeight:700,display:"flex",alignItems:"center",gap:7}}>
                    {plan.day}
                    {isToday&&<span style={{fontSize:9,background:plan.accent,borderRadius:6,padding:"2px 8px",color:"white",fontWeight:700}}>היום</span>}
                    {done&&<span style={{fontSize:9,background:C.mintLt,borderRadius:6,padding:"2px 8px",color:C.green,fontWeight:700}}>✓ הושלם</span>}
                  </div>
                  <div style={{fontSize:11,color:C.textMuted}}>{plan.type} · {plan.duration>0?`${plan.duration} דקות`:"מנוחה"}</div>
                </div>
                <span style={{fontSize:11,color:C.textMuted}}>{isOpen?"▲":"▼"}</span>
              </div>
              {isOpen&&(
                <div style={{background:"#fafbfc",borderRadius:"0 0 20px 20px",padding:"13px 15px",boxShadow:"0 4px 16px rgba(0,0,0,0.05)"}}>
                  {plan.exercises.map((ex,ei)=>(
                    <div key={ei} style={{marginBottom:14,paddingBottom:14,borderBottom:ei<plan.exercises.length-1?"1px solid #f0f0f2":"none"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:5}}>
                        <div>
                          <div style={{fontSize:14,color:C.text,fontWeight:700}}>{ex.name}</div>
                          <div style={{fontSize:11,color:C.textMuted,marginTop:1}}>{ex.sets}</div>
                        </div>
                        {ex.videoId&&<button onClick={()=>setPlayingVideo(playingVideo===ex.videoId?null:ex.videoId)} style={S.btnVid(playingVideo===ex.videoId)}>{playingVideo===ex.videoId?"✕ סגור":"▶ וידאו"}</button>}
                      </div>
                      <div style={{fontSize:12,color:C.textSec}}>{ex.desc}</div>
                      {playingVideo===ex.videoId&&(
                        <div style={{marginTop:10,borderRadius:14,overflow:"hidden",aspectRatio:"16/9",boxShadow:C.sCard}}>
                          <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${ex.videoId}?rel=0`} title={ex.name} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{display:"block"}}/>
                        </div>
                      )}
                    </div>
                  ))}
                  {isToday&&!done&&plan.duration>0&&<button style={{...S.btn,background:"linear-gradient(175deg,#16a34a,#15803d)",boxShadow:"0 4px 18px rgba(22,163,74,0.38), inset 0 1px 0 rgba(255,255,255,0.25)",marginTop:4}} onClick={completeWorkout}>✅ סיימתי את האימון!</button>}
                  {done&&<div style={{textAlign:"center",padding:"8px 0",fontSize:13,color:C.green,fontWeight:700}}>🏆 אימון זה הושלם היום!</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ── FOOD TAB ──────────────────────────────────────────────────
  const FoodTab = ()=>{
    const todayLogs = log.filter(e=>new Date(e.date).toDateString()===todayStr && e.type!=="activity");
    const totalProtein = todayLogs.reduce((s,e)=>s+(e.protein||0),0);
    const totalCarbs   = todayLogs.reduce((s,e)=>s+(e.carbs||0),0);
    const totalFat     = todayLogs.reduce((s,e)=>s+(e.fat||0),0);
    const proteinGoal  = cw ? Math.round(cw*1.5) : 100;
    const carbsGoal    = 250;
    const fatGoal      = 65;
    const MacroBar = ({label, current, goal, color, colorLt, unit="ג׳"})=>{
      const pct = Math.min(Math.round((current/goal)*100),100);
      const over = current>goal;
      return (
        <div style={{marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:6}}>
            <span style={{fontSize:12,fontWeight:700,color:C.text}}>{label}</span>
            <span style={{fontSize:11,color:C.textMuted}}><span style={{color:over?C.red:color,fontWeight:700}}>{current}{unit}</span> / {goal}{unit}</span>
          </div>
          <div style={{height:10,background:"#f0f0f3",borderRadius:6,overflow:"hidden",position:"relative"}}>
            <div style={{
              position:"absolute",top:0,right:0,
              height:"100%",
              width:`${pct}%`,
              borderRadius:6,
              background:over?`linear-gradient(90deg,${color}aa,${C.red})`:color,
              boxShadow:pct>10?`0 0 10px ${color}66`:"none",
              transition:"width 0.9s cubic-bezier(0.4,0,0.2,1)"
            }}/>
          </div>
          <div style={{fontSize:9,color:pct>=100?(over?C.red:C.green):C.textMuted,marginTop:4,fontWeight:pct>=100?700:400}}>
            {pct>=100?(over?`⚠️ עברת ב-${current-goal}${unit}`:`✅ הגעת ליעד!`):`${pct}% מהיעד · עוד ${goal-current}${unit}`}
          </div>
        </div>
      );
    };
    return (
    <div>
      <div style={S.hdr}><div style={S.title}>יומן תזונה · מאקרו</div></div>
      <EatTimer/>
      <div style={S.sec}>
        {/* ── MACROS WIDGET ── */}
        <div style={S.secT}>מאקרו יומי 📊</div>
        <div style={{...S.card,background:"#fafbff"}}>
          {/* Top summary chips */}
          <div style={{display:"flex",gap:8,marginBottom:18}}>
            {[
              {l:"חלבון",v:totalProtein,g:proteinGoal,col:"#3b82f6",icon:"💪"},
              {l:"פחמימות",v:totalCarbs, g:carbsGoal,  col:C.amber,  icon:"🌾"},
              {l:"שומנים", v:totalFat,   g:fatGoal,    col:C.red,    icon:"🥑"},
            ].map(({l,v,g,col,icon})=>{
              const pct=Math.min(Math.round((v/g)*100),100);
              return (
                <div key={l} style={{flex:1,background:C.bg,borderRadius:18,padding:"11px 8px",textAlign:"center",boxShadow:C.sCard,border:`1.5px solid ${v>g?C.red+"44":col+"22"}`}}>
                  <div style={{fontSize:14,marginBottom:3}}>{icon}</div>
                  <div style={{fontSize:18,fontWeight:800,color:v>g?C.red:col,lineHeight:1}}>{v}</div>
                  <div style={{fontSize:8,color:C.textMuted,marginTop:1}}>גרם · {l}</div>
                  <div style={{marginTop:5,height:3,background:"#eee",borderRadius:3,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${pct}%`,background:v>g?C.red:col,borderRadius:3,transition:"width 0.8s ease"}}/>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Detailed bars */}
          <MacroBar label="💪 חלבון" current={totalProtein} goal={proteinGoal} color="#3b82f6" colorLt="#dbeafe"/>
          <MacroBar label="🌾 פחמימות" current={totalCarbs} goal={carbsGoal} color={C.amber} colorLt={C.amberLt}/>
          <MacroBar label="🥑 שומנים" current={totalFat} goal={fatGoal} color={C.red} colorLt={C.redLt}/>
          {/* Protein tip */}
          {totalProtein < proteinGoal*0.7 && (
            <div style={{background:"#eff6ff",borderRadius:14,padding:"10px 13px",display:"flex",gap:10,alignItems:"flex-start",marginTop:4}}>
              <span style={{fontSize:16,flexShrink:0}}>💡</span>
              <div style={{fontSize:12,color:"#1d4ed8",lineHeight:1.6}}>
                חסר לך <strong>{proteinGoal-totalProtein}ג׳</strong> חלבון לשמירה על השריר. כדאי להוסיף גבינה, טונה, ביצים או יוגורט יווני.
              </div>
            </div>
          )}
        </div>

        {/* ── INPUT ── */}
        <div style={S.secT}>מה אכלת?</div>
        <div style={S.card}>
          {/* Camera + text row */}
          <div style={{display:"flex",gap:10,alignItems:"flex-end",marginBottom:10}}>
            {/* Hidden file input */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{display:"none"}}
              onChange={e=>{ if(e.target.files?.[0]) analyzePhoto(e.target.files[0]); e.target.value=""; }}
            />
            {/* Camera button */}
            <button
              onClick={()=>photoInputRef.current?.click()}
              disabled={photoLoading}
              style={{
                width:56,height:56,borderRadius:"50%",flexShrink:0,
                background:photoLoading?C.mintLt:`linear-gradient(145deg,${C.mint},${C.mintDk})`,
                border:"none",cursor:"pointer",
                display:"flex",alignItems:"center",justifyContent:"center",
                boxShadow:photoLoading?"none":`0 4px 18px rgba(45,212,160,0.45), 0 2px 6px rgba(45,212,160,0.25), inset 0 1px 0 rgba(255,255,255,0.3)`,
                transition:"all 0.2s",
                fontSize:22,
              }}
              title="צלם ארוחה"
            >
              {photoLoading
                ? <span style={{width:22,height:22,borderRadius:"50%",border:`3px solid ${C.mintDk}`,borderTopColor:"transparent",display:"block",animation:"spin 0.7s linear infinite"}}/>
                : "📷"
              }
            </button>
            {/* Text area */}
            <textarea
              style={{...S.input,minHeight:56,resize:"none",flex:1,padding:"14px 15px",lineHeight:1.5}}
              placeholder="תאר ארוחה, או צלם עם 📷"
              value={foodInput}
              onChange={e=>setFoodInput(e.target.value)}
            />
          </div>
          {/* Photo loading state */}
          {photoLoading&&(
            <div style={{background:C.mintXlt,borderRadius:16,padding:"13px 14px",display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
              <div style={{width:36,height:36,borderRadius:10,background:C.mintLt,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>🔍</div>
              <div>
                <div style={{fontSize:13,color:C.text,fontWeight:700}}>מנתח את הצלחת...</div>
                <div style={{fontSize:11,color:C.textSec,marginTop:2}}>ה-AI מזהה מרכיבים ומעריך מאקרו</div>
              </div>
            </div>
          )}
          {/* Photo preview thumbnail while analyzing */}
          {photoPreview&&photoLoading&&(
            <div style={{marginBottom:10,borderRadius:14,overflow:"hidden",height:120,boxShadow:C.sCard}}>
              <img src={photoPreview} alt="תצוגה מקדימה" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
            </div>
          )}
          <button style={S.btn} onClick={logFood} disabled={loading||photoLoading}>
            {loading?"מחשב מאקרו...":"הוסף ליומן ✨"}
          </button>
        </div>

        {/* ── PHOTO CONFIRMATION MODAL ── */}
        {showPhotoConf&&photoResult&&(
          <div style={{position:"fixed",inset:0,zIndex:998,display:"flex",alignItems:"flex-end",justifyContent:"center",background:"rgba(0,0,0,0.28)"}}>
            <div style={{background:C.bg,borderRadius:"28px 28px 0 0",padding:"24px 20px 44px",width:"100%",maxWidth:430,boxShadow:"0 -8px 40px rgba(0,0,0,0.15)"}}>
              {/* Drag handle */}
              <div style={{width:36,height:4,background:"#e0e2e8",borderRadius:2,margin:"0 auto 20px"}}/>
              {/* Header */}
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
                {photoPreview&&(
                  <div style={{width:64,height:64,borderRadius:14,overflow:"hidden",flexShrink:0,boxShadow:C.sCard}}>
                    <img src={photoPreview} alt="ארוחה" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                  </div>
                )}
                <div>
                  <div style={{fontSize:10,letterSpacing:3,color:C.mint,fontWeight:800,marginBottom:3}}>AI · זיהוי ארוחה 📸</div>
                  <div style={{fontSize:15,fontWeight:700,color:C.text,lineHeight:1.4}}>זיהיתי בצלחת:</div>
                  <div style={{fontSize:13,color:C.textSec,marginTop:3}}>{photoResult.description}</div>
                </div>
              </div>
              {/* Items list */}
              <div style={{background:C.bgPage,borderRadius:16,padding:"11px 14px",marginBottom:14}}>
                {(photoResult.items||[]).map((item,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:i<(photoResult.items||[]).length-1?"1px solid #ececec":"none"}}>
                    <span style={{fontSize:12,color:C.mint,fontWeight:700}}>•</span>
                    <span style={{fontSize:13,color:C.text}}>{item}</span>
                  </div>
                ))}
              </div>
              {/* Macro chips */}
              <div style={{display:"flex",gap:8,marginBottom:18}}>
                {[
                  {l:"קק״ל",v:photoResult.calories,col:C.mint},
                  {l:"חלבון",v:`${photoResult.protein}ג׳`,col:"#3b82f6"},
                  {l:"פחמימות",v:`${photoResult.carbs}ג׳`,col:C.amber},
                  {l:"שומן",v:`${photoResult.fat}ג׳`,col:C.red},
                ].map(({l,v,col})=>(
                  <div key={l} style={{flex:1,background:C.bgPage,borderRadius:14,padding:"10px 6px",textAlign:"center"}}>
                    <div style={{fontSize:16,fontWeight:800,color:col,lineHeight:1}}>{v}</div>
                    <div style={{fontSize:9,color:C.textMuted,marginTop:3}}>{l}</div>
                  </div>
                ))}
              </div>
              {/* Action buttons */}
              <button style={{...S.btn,marginTop:0}} onClick={confirmPhotoLog}>הוסף ליומן ✓</button>
              <button style={{...S.btnG,width:"100%",marginTop:9,textAlign:"center"}} onClick={cancelPhotoLog}>בטל — לא נכון</button>
            </div>
          </div>
        )}

        {/* ── DAILY SUMMARY ── */}
        <div style={S.secT}>סיכום יום</div>
        <div style={{...S.card,textAlign:"center",padding:"22px 16px"}}>
          <div style={{fontSize:48,fontWeight:800,color:totalToday>2000?C.red:C.mint}}>{totalToday}</div>
          <div style={{fontSize:10,color:C.textMuted,letterSpacing:2}}>קלוריות היום (נטו)</div>
          <div style={{marginTop:8,fontSize:12,color:totalToday>2000?C.red:C.green,fontWeight:700}}>{totalToday>2000?"עברת את היעד היומי":totalToday>1500?"קרוב ליעד — שים לב":"בטווח 🌟"}</div>
        </div>

        {/* ── LOG ── */}
        <div style={S.secT}>רשומות היום</div>
        <div style={S.card}>
          {log.filter(e=>new Date(e.date).toDateString()===todayStr).length===0
            ?<div style={{color:C.textMuted,fontSize:13,textAlign:"center",padding:"8px 0"}}>אין רשומות עדיין</div>
            :log.filter(e=>new Date(e.date).toDateString()===todayStr).map(e=>(
              <div key={e.id} style={S.logRow}>
                <div style={{flex:1}}>
                  <div style={S.logN}>{e.description||e.food}</div>
                  <div style={{display:"flex",alignItems:"center",gap:7,marginTop:3}}>
                    <div style={S.logT}>{new Date(e.date).toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"})}</div>
                    {e.protein>0&&<span style={{fontSize:9,background:"#dbeafe",color:"#1d4ed8",borderRadius:6,padding:"1px 6px",fontWeight:700}}>{e.protein}ג׳ P</span>}
                    {e.carbs>0&&<span style={{fontSize:9,background:C.amberLt,color:"#92400e",borderRadius:6,padding:"1px 6px",fontWeight:700}}>{e.carbs}ג׳ C</span>}
                    {e.fat>0&&<span style={{fontSize:9,background:C.redLt,color:"#9f1239",borderRadius:6,padding:"1px 6px",fontWeight:700}}>{e.fat}ג׳ F</span>}
                  </div>
                </div>
                <div style={{textAlign:"left",flexShrink:0}}>
                  <div style={{...S.logC,color:e.type==="activity"?C.appleGreen:C.mint}}>{e.calories}</div>
                  <div style={{fontSize:9,color:C.textMuted}}>קק״ל</div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
  };

  // ── PROFILE TAB ───────────────────────────────────────────────
  const ProfileTab = ()=>(
    <div>
      <div style={S.hdr}><div style={S.title}>פרופיל אישי</div></div>
      <div style={S.sec}>
        {!editProfile?(<>
          <div style={S.card}>
            <div style={{textAlign:"center",marginBottom:16}}>
              <div style={{width:68,height:68,borderRadius:"50%",background:`linear-gradient(145deg,${C.mint},${C.mintDk})`,margin:"0 auto 10px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,boxShadow:C.sBtn}}>{profile.name?profile.name[0]:"👤"}</div>
              <div style={{fontSize:18,color:C.text,fontWeight:700}}>{profile.name||"שם לא הוזן"}</div>
              <div style={{fontSize:11,color:C.textMuted,marginTop:2}}>רצף שבועי: {streakCount}/7 🔥</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[{l:"גיל",v:profile.age||"—",u:"שנים"},{l:"גובה",v:profile.height||"—",u:`ס״מ`},{l:"משקל",v:cw||"—",u:`ק״ג`},{l:"יעד",v:gw||"—",u:`ק״ג`}].map(({l,v,u})=>(
                <div key={l} style={{background:C.bgPage,border:"none",borderRadius:16,padding:"12px",textAlign:"center",boxShadow:C.sCard}}>
                  <div style={{fontSize:22,color:C.mint,fontWeight:700}}>{v}</div>
                  <div style={{fontSize:9,color:C.textMuted,marginTop:2}}>{u} · {l}</div>
                </div>
              ))}
            </div>
            <button style={S.btn} onClick={()=>{setTempProfile(profile);setEditProfile(true);}}>ערוך פרופיל ✏️</button>
          </div>
          <div style={S.secT}>BMI</div>
          <div style={S.card}>
            {bmi?(<div style={{textAlign:"center"}}>
              <div style={{fontSize:48,fontWeight:800,color:C.mint}}>{bmi}</div>
              <div style={S.bmiBar}><div style={S.bmiP(parseFloat(bmi)/40*100)}/></div>
              <div style={{fontSize:12,color:C.textSec,marginTop:10,fontWeight:500}}>{parseFloat(bmi)<18.5?"⚠️ תת-משקל":parseFloat(bmi)<25?"✅ משקל תקין":parseFloat(bmi)<30?"⚠️ עודף משקל":"❗ השמנה"}</div>
            </div>):(<div style={{textAlign:"center",color:C.textMuted,fontSize:13}}>הזן גובה ומשקל לחישוב</div>)}
          </div>
          <div style={S.secT}>סיכום כולל</div>
          <div style={S.card}>
            <div style={{display:"flex",justifyContent:"space-around"}}>
              {[{l:"אימונים",v:Object.values(workoutDone).filter(Boolean).length},{l:"שקילות",v:weightLog.length},{l:"אתגרים",v:Object.values(challengeDone).filter(Boolean).length}].map(({l,v})=>(
                <div key={l} style={{textAlign:"center"}}><div style={{fontSize:28,color:C.mint,fontWeight:800}}>{v}</div><div style={{fontSize:9,color:C.textMuted,marginTop:2}}>{l}</div></div>
              ))}
            </div>
          </div>
          <button style={S.btnDng} onClick={()=>{if(window.confirm("למחוק את כל הנתונים?")){setLog([]);setWaterCount(0);setProfile(defaultProfile);setWorkoutDone({});setEatStart(null);setWeightLog([]);setChallengeDone({});setStreakData({});setStepsLog({});}}}>מחק כל הנתונים</button>
        </>):(
          <div style={S.card}>
            <div style={{fontSize:15,color:C.text,fontWeight:700,marginBottom:16}}>עריכת פרופיל</div>
            {[{k:"name",l:"שם",p:"השם שלך",t:"text"},{k:"age",l:"גיל",p:"25",t:"number"},{k:"height",l:`גובה (ס״מ)`,p:"170",t:"number"},{k:"weight",l:`משקל נוכחי (ק״ג)`,p:"70",t:"number"},{k:"goalWeight",l:`יעד משקל (ריק = אוטומטי)`,p:"65",t:"number"}].map(({k,l,p,t})=>(
              <div key={k} style={S.fRow}><label style={S.fLbl}>{l}</label><input style={S.input} type={t} placeholder={p} value={tempProfile[k]||""} onChange={e=>setTempProfile(pr=>({...pr,[k]:e.target.value}))}/></div>
            ))}
            <button style={S.btn} onClick={saveProfile}>שמור ✓</button>
            <button style={{...S.btnG,width:"100%",marginTop:9,textAlign:"center"}} onClick={()=>setEditProfile(false)}>ביטול</button>
          </div>
        )}
      </div>
    </div>
  );

  // ── MODALS ────────────────────────────────────────────────────
  const WeightModal = ()=>(
    <div style={S.modal} onClick={()=>setShowWeightMdl(false)}>
      <div style={S.mCard} onClick={e=>e.stopPropagation()}>
        <div style={{fontSize:17,fontWeight:800,color:C.text,marginBottom:4}}>עדכון משקל שבועי ⚖️</div>
        <div style={{fontSize:12,color:C.textSec,marginBottom:18}}>הזן את המשקל שמדדת הבוקר, בצום</div>
        <input style={{...S.input,fontSize:24,textAlign:"center",fontWeight:300,letterSpacing:2}} type="number" step="0.1" min="30" max="300" placeholder={`${cw||70}.0`} value={newWtInput} onChange={e=>setNewWtInput(e.target.value)} autoFocus/>
        <div style={{fontSize:10,color:C.textMuted,textAlign:"center",marginTop:7,marginBottom:4}}>{cw?`משקל קודם: ${cw} ק״ג · יעד: ${gw||"?"} ק״ג`:"שקילה ראשונה"}</div>
        <button style={{...S.btn,fontSize:15,padding:"15px"}} onClick={submitWeight} disabled={!newWtInput||coachLoading}>{coachLoading?"מעבד...":"שמור ✓"}</button>
        <button style={{...S.btnG,width:"100%",marginTop:9,textAlign:"center"}} onClick={()=>setShowWeightMdl(false)}>ביטול</button>
      </div>
    </div>
  );

  const StepsModal = ()=>(
    <div style={S.modal} onClick={()=>setShowStepsMdl(false)}>
      <div style={S.mCard} onClick={e=>e.stopPropagation()}>
        <div style={{fontSize:17,fontWeight:800,color:C.text,marginBottom:4}}>עדכון צעדים 🏃</div>
        <div style={{fontSize:12,color:C.textSec,marginBottom:18}}>פתח אפליקציית בריאות באייפון → צעדים → הזן כאן</div>
        <input style={{...S.input,fontSize:26,textAlign:"center",fontWeight:300,letterSpacing:2,color:C.appleRed}} type="number" min="0" max="100000" placeholder={todaySteps||"7500"} value={stepsInput} onChange={e=>setStepsInput(e.target.value)} autoFocus/>
        <div style={{fontSize:10,color:C.textMuted,textAlign:"center",marginTop:7,marginBottom:4}}>יעד יומי: {STEP_GOAL.toLocaleString("he-IL")} צעדים · היום: {todaySteps.toLocaleString("he-IL")}</div>
        <button style={{...S.btn,background:`linear-gradient(175deg,${C.appleRed},#cc1100)`,boxShadow:C.sBtnRed,fontSize:15,padding:"15px"}} onClick={saveSteps} disabled={!stepsInput}>שמור ✓</button>
        <button style={{...S.btnG,width:"100%",marginTop:9,textAlign:"center"}} onClick={()=>setShowStepsMdl(false)}>ביטול</button>
      </div>
    </div>
  );

  const GoalModal = ()=>(
    <div style={S.modal}>
      <div style={{...S.mCard,background:"#fffbeb"}}>
        <div style={{textAlign:"center",marginBottom:18}}>
          <div style={{fontSize:58}}>🏆</div>
          <div style={{fontSize:22,fontWeight:800,color:C.text,marginTop:10}}>הגעת ליעד!</div>
          <div style={{fontSize:13,color:C.textSec,marginTop:7,lineHeight:1.65}}>{goalMsg}</div>
        </div>
        <button style={S.btnAmb} onClick={()=>{acceptGoal(parseFloat(gw)-3);setCoachMsg(`יעד חדש: ${parseFloat(gw)-3} ק״ג. בואו נמשיך! 💪`);}}>המשך לירידה נוספת 🎯</button>
        <button style={S.btnSky} onClick={()=>{acceptGoal(gw);setCoachMsg(`מצב תחזוקה! שמור/י על ${gw} ק״ג ✨`);}}>יעד תחזוקה — שמור על המשקל ✨</button>
        <button style={{...S.btnG,width:"100%",marginTop:9,textAlign:"center"}} onClick={()=>setShowGoalMdl(false)}>סגור</button>
      </div>
    </div>
  );

  // ── ROOT ──────────────────────────────────────────────────────
  return(
    <>
      <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@300;400;600;700;800&display=swap" rel="stylesheet"/>
      <style>{`
        @keyframes pop{0%{transform:scale(0.4);opacity:0}65%{transform:scale(1.18)}100%{transform:scale(1);opacity:1}}
        @keyframes slideUp{0%{transform:translateY(20px);opacity:0}100%{transform:translateY(0);opacity:1}}
        @keyframes walkPulse{0%{height:5px;opacity:0.6}100%{height:18px;opacity:1}}
        @keyframes ringPop{0%{opacity:0;transform:scale(0.7)}100%{opacity:1;transform:scale(1)}}
        @keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
        body{margin:0;background:#f2f4f7}
        textarea:focus,input:focus{background:#eaf8f3!important;outline:none}
        button:not(:disabled):active{transform:scale(0.95)!important;opacity:0.88}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#dde0e6;border-radius:3px}
      `}</style>
      <div style={S.app}>
        {showCel&&(
          <div style={S.cel}>
            <div style={{fontSize:68,animation:"pop 0.5s cubic-bezier(0.175,0.885,0.32,1.275)"}}>🏆</div>
            <div style={{fontSize:24,color:C.text,marginTop:14,fontWeight:800,animation:"pop 0.5s 0.15s cubic-bezier(0.175,0.885,0.32,1.275) both"}}>כל הכבוד!</div>
            <div style={{fontSize:14,color:C.textSec,marginTop:7,animation:"slideUp 0.4s 0.3s ease both"}}>המשיכי ככה! 🎉</div>
            <div style={{display:"flex",gap:12,marginTop:16,justifyContent:"center"}}>
              {["🌟","💪","🔥","⚡","✅"].map((e,i)=><div key={i} style={{fontSize:28,animation:`pop 0.4s ${0.1*i+0.45}s cubic-bezier(0.175,0.885,0.32,1.275) both`}}>{e}</div>)}
            </div>
          </div>
        )}
        {showWeightMdl&&<WeightModal/>}
        {showStepsMdl &&<StepsModal/>}
        {showGoalMdl  &&<GoalModal/>}
        <div style={S.content}>
          {tab==="home"    &&<HomeTab/>}
          {tab==="workout" &&<WorkoutTab/>}
          {tab==="food"    &&<FoodTab/>}
          {tab==="profile" &&<ProfileTab/>}
        </div>
        <nav style={S.nav}>
          {[{k:"home",i:"🏠",l:"בית"},{k:"workout",i:"💪",l:"אימון"},{k:"food",i:"🥗",l:"תזונה"},{k:"profile",i:"👤",l:"פרופיל"}].map(({k,i,l})=>(
            <button key={k} style={S.navBtn(tab===k)} onClick={()=>setTab(k)}>
              <span style={{fontSize:26,lineHeight:1,display:"block",transition:"transform 0.15s",transform:tab===k?"scale(1.18)":"scale(1)"}}>{i}</span>
              <span style={{fontSize:9,fontWeight:tab===k?800:500,letterSpacing:0.3}}>{l}</span>
              {tab===k&&<div style={{width:20,height:3,background:C.mint,borderRadius:2,marginTop:1,boxShadow:`0 0 8px ${C.mint}cc`}}/>}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
