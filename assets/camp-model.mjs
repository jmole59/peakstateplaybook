export const CAMP_CAPACITY=10;
export const CAMP_VENUES={christmas:'Doncaster Secondary College',refresh:'Mullum Mullum Stadium',tournament:'Doncaster Secondary College'};
export const GROUPS=[{id:'u12-u14',label:'U12 & U14'},{id:'u16-u18',label:'U16 & U18'}];
export const CAMPS=[{id:'refresh',number:'02',name:'New Year Refresh',dates:['2027-01-11','2027-01-12','2027-01-13'],times:{'u12-u14':'10:00 AM–12:00 PM','u16-u18':'12:30–2:30 PM'},price:25000},{id:'tournament',number:'03',name:'Ultimate Tournament Prep',dates:['2027-01-18','2027-01-19','2027-01-20'],times:{'u12-u14':'10:00 AM–12:00 PM','u16-u18':'12:30–2:30 PM'},price:25000}];
export const money=cents=>new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD',maximumFractionDigits:0}).format(cents/100).replace('$','A$');
export const dateLabel=date=>new Intl.DateTimeFormat('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'Australia/Melbourne'}).format(new Date(date+'T12:00:00+11:00'));
export function quote(input){
 if(!input||!GROUPS.some(g=>g.id===input.group)||!Array.isArray(input.selections)||input.selections.length<1||input.selections.length>CAMPS.length)throw Error('INVALID_SELECTION');
 const quantity=input.quantity??1;if(!Number.isInteger(quantity)||quantity<1||quantity>CAMP_CAPACITY)throw Error('INVALID_QUANTITY');
 const seen=new Set(),items=[],dates=[];
 for(const s of input.selections){const c=CAMPS.find(c=>c.id===s.camp);if(!c||seen.has(s.camp)||!['full','days'].includes(s.mode))throw Error('INVALID_SELECTION');seen.add(s.camp);
 let chosen;if(s.mode==='full')chosen=c.dates;else{if(!Array.isArray(s.days)||!s.days.length||new Set(s.days).size!==s.days.length||s.days.some(d=>!c.dates.includes(d)))throw Error('INVALID_DAYS');chosen=[...s.days].sort();}
 const mode=chosen.length===c.dates.length?'full':s.mode;
 items.push({camp:c.id,name:c.name,mode,dates:chosen,amount:mode==='full'?c.price:chosen.length*10000});dates.push(...chosen);
 }
 items.sort((a,b)=>CAMPS.findIndex(c=>c.id===a.camp)-CAMPS.findIndex(c=>c.id===b.camp));
 const subtotal=items.reduce((n,i)=>n+i.amount,0);
 return {group:input.group,items,dates:dates.sort(),subtotal:subtotal*quantity,total:subtotal*quantity,...(quantity>1?{quantity,unitTotal:subtotal}:{})};
}
export function availabilityFor(camp,group,remaining,quantity=1){const days=Object.fromEntries(camp.dates.map(d=>[d,remaining[`${group}:${d}`]??null]));return {days,full:Object.values(days).every(n=>Number.isInteger(n)&&n>=quantity),known:Object.values(days).every(n=>Number.isInteger(n))};}

const historicalSessionTimes={christmas:{'u12-u14':'12:30–2:30 PM','u16-u18':'3:00–5:00 PM'}};
export function sessionTime(camp,group){
 const id=typeof camp==='string'?camp:camp.id;
 return CAMPS.find(c=>c.id===id)?.times?.[group]||historicalSessionTimes[id]?.[group]||'To be confirmed';
}
