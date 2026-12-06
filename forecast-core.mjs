import {actionEffects,impactAt} from './outcome-core.mjs?v=20261206-multiscenario1';
export const METRICS=[
{id:'profit',name:'당기순이익',unit:'십억원',kind:'flow',actual:164.3,dept:'재무본부',source:'SEE · 전사 KPI · 2025년 상반기'},
{id:'cmip',name:'전사 CMIP',unit:'십억원',kind:'flow',actual:37.8,dept:'전사',source:'SEE · 전사 KPI · 2025년 상반기'},
{id:'share',name:'시장점유율 M/S',unit:'%',kind:'ratio',actual:4.7,dept:'전사',source:'SEE · 전사 KPI · 2025년 상반기'},
{id:'csm',name:'재무CSM잔액',unit:'십억원',kind:'stock',actual:2714,dept:'전사',source:'SEE · 전사 KPI · 2025년 상반기'},
{id:'kics',name:'K-ICS 비율',unit:'%',kind:'ratio',actual:247.8,dept:'재무본부',issue:0,reference:'CHECK 단기 회복 목표 250% (연말 목표로 자동 사용하지 않음)',source:'SEE · 이슈 1 · 2025년 상반기'},
{id:'ga',name:'GA채널 CMIP',unit:'십억원',kind:'flow',actual:24.6,dept:'영업본부(GA)',source:'SEE · 채널별 CMIP · 2025년 상반기'},
{id:'ba',name:'BA채널 CMIP',unit:'십억원',kind:'flow',actual:7.6,dept:'방카본부',source:'SEE · 채널별 CMIP · 2025년 상반기'},
{id:'lp',name:'LP채널 CMIP',unit:'십억원',kind:'flow',actual:4.5,dept:'LP영업본부',issue:2,source:'SEE · 이슈 3 · 2025년 상반기'},
{id:'dm',name:'DM/온라인 CMIP',unit:'십억원',kind:'flow',actual:1,dept:'디지털혁신본부',issue:1,target:3.8,source:'SEE · 이슈 2 · 상반기 실적 1.0 / 2025년 연간 목표 3.8'},
{id:'retention',name:'13회차 유지율',unit:'%',kind:'ratio',actual:null,dept:'고객경영본부',issue:3,reference:'CHECK 개선 목표 86.5% · 기준 실적값 미제공',source:'원자료는 감소폭만 제시 · 기준 실적 미입력'}
];
// Explicitly user-requested illustrative year-end goals, never historical plan facts.
export const VIRTUAL_TARGETS={profit:300,cmip:80,share:5,csm:3100,kics:260,ga:50,ba:16,lp:10.2,retention:86.5};
export const TARGET_NOTES={profit:'상반기 164.3의 단순 연환산 328.6보다 보수적인 300을 가정',cmip:'상반기 37.8의 단순 연환산 75.6 대비 약 5.8% 상향한 80 가정',share:'상반기 4.7%에서 0.3%p 개선 가정',csm:'상반기 잔액 2,714 대비 약 14.2% 증가 가정',kics:'상반기 247.8%에서 12.2%p 회복 가정',ga:'상반기 연환산 49.2 대비 약 1.6% 상향',ba:'상반기 연환산 15.2 대비 약 5.3% 상향',lp:'상반기 연환산 9.0 대비 약 13.3% 상향',dm:'원자료에 제시된 2025년 연간 목표 3.8 유지',retention:'원자료의 개선 기준 86.5%를 가상 연말 목표로 전용 · 기준 실적은 미입력'};
export const VIRTUAL_SCENARIOS={
 profit:{up:20,down:30,note:'수익 방어·사업비 절감 정착 / 투자손익 악화·집행 지연'},
 cmip:{up:0,down:0,note:'전사에 채널 효과를 합산 · 별도 중복 효과 없음'},
 share:{up:.4,down:.5,note:'채널 전환·신인 육성 정착 / 경쟁 심화·전환 지연'},
 csm:{up:250,down:200,note:'상품 믹스·유지 개선 / 해지 증가·신계약 부진'},
 kics:{up:15,down:20,note:'ALM 재배분·리스크 축소 적기 실행 / 승인 지연·금리 충격'},
 ga:{up:3.2,down:3,note:'건강보험 믹스 개선 / 생산성 둔화'},
 ba:{up:1.2,down:1,note:'제휴 채널 확대 / 제휴 실행 지연'},
 lp:{up:1.5,down:1.2,note:'신인 육성 정착 / 교육·채용 지연'},
 dm:{up:1.8,down:.8,note:'DM 플랫폼 전환·캠페인 적기 집행 / 심사·집행 지연'},
 retention:{up:.8,down:1.2,note:'통합 유지 캠페인 정착 / 대응 지연 · 기준 실적 입력 후 계산'}
};
export function scenarioEffects(data,year,m){const c=config(data,year,m.id),hasTasks=(data.actions||[]).some(t=>(t.effectMetric===m.id||(m.id==='cmip'&&CHANNELS.includes(t.effectMetric)))&&t.effectTreatment==='remaining'&&t.effectPeriod?.startsWith(year+'-')),v=Number(year)===2025&&!hasTasks?VIRTUAL_SCENARIOS[m.id]:null;return {taskLinked:hasTasks,configured:['upEffect','downEffect','range','delta'].some(k=>Object.hasOwn(c,k)),up:c.upEffect??c.range??v?.up??0,down:c.downEffect??c.range??v?.down??0,note:c.reason||(hasTasks?'과제별 성과·환산 규칙을 자동 반영':v?.note)||'효과 가정 미입력',virtual:!Object.hasOwn(c,'upEffect')&&!Object.hasOwn(c,'downEffect')&&!Object.hasOwn(c,'range')&&!!v}}
export function targetOrigin(data,year,m){const c=config(data,year,m.id);if(Object.hasOwn(c,'target'))return c.target===null?'목표 미설정':'직접 입력 목표';if(Number(year)!==2025)return '목표 미설정';return m.target!==undefined?'원자료 연간 목표':'가상 연말 목표 · 추정 예시'}
export const CHANNELS=['ga','ba','lp','dm'];
export const monthValid=x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x);
export function config(data,year,id){return data.years?.[String(year)]?.[id]||{}}
export function observations(data,year,m){const out={};if(Number(year)===2025&&m.actual!==null)out['2025-06']={value:m.actual,note:m.source,source:true};for(const[k,v]of Object.entries(config(data,year,m.id).actuals||{}))if(k.startsWith(year+'-'))out[k]=v;return Object.entries(out).sort(([a],[b])=>a.localeCompare(b)).map(([period,v])=>({period,...v}))}
export function target(data,year,m){const c=config(data,year,m.id);return Object.hasOwn(c,'target')?c.target:(Number(year)===2025?m.target??VIRTUAL_TARGETS[m.id]??null:null)}
export function project(data,year,m){const points=observations(data,year,m),last=points.at(-1),c=config(data,year,m.id);if(!last)return {points,last:null,base:null,up:null,down:null,pace:null,target:target(data,year,m)};
 const month=Number(last.period.slice(-2)),remaining=12-month,pace=m.kind==='flow'?last.value/month:0,continuation=m.kind==='flow'?pace*remaining:0;
 // Endpoint changes apply only after the last actual; no remaining period means no forecast effect.
 const task=actionEffects(data,year,m,last.period),taskBase=remaining?task.base:0,taskUp=remaining?task.up:0,taskDown=remaining?task.down:0;const effect=scenarioEffects(data,year,m),delta=remaining?(c.delta||0)+taskBase:0,upWidth=remaining?effect.up+taskUp-taskBase:0,downWidth=remaining?effect.down+taskBase-taskDown:0;
 let linkedDelta=0,linkedUp=0,linkedDown=0,linkedActual=0;const taskEffects=remaining?[...task.included]:[];
 if(m.id==='cmip'&&remaining){for(const id of CHANNELS){const child=METRICS.find(x=>x.id===id),cp=project(data,year,child);if(cp.last){const ref=cp.points.find(x=>x.period===last.period);const past=cp.taskEffects.filter(t=>t.effectPeriod<=last.period),pastBase=past.reduce((s,t)=>s+t.base,0);const difference=(ref&&cp.last.period>=last.period?cp.base-ref.value/month*12:cp.delta)-pastBase;linkedDelta+=difference;linkedActual+=difference-(cp.delta-pastBase);linkedUp+=cp.upWidth-past.reduce((s,t)=>s+t.up-t.base,0);linkedDown+=cp.downWidth-past.reduce((s,t)=>s+t.base-t.down,0);taskEffects.push(...cp.taskEffects.filter(t=>t.effectPeriod>last.period))}}}
 const base=last.value+continuation+delta+linkedDelta,upTotal=upWidth+linkedUp,downTotal=downWidth+linkedDown;
 return {points,last,base,up:base+upTotal,down:base-downTotal,pace,target:target(data,year,m),delta:delta+linkedDelta,range:Math.max(upTotal,downTotal),upWidth:upTotal,downWidth:downTotal,ownDelta:delta,linkedDelta,linkedActual,remaining,taskEffects,excludedEffects:task.excluded,taskBase:taskEffects.reduce((s,t)=>s+t.base,0),taskUp:taskEffects.reduce((s,t)=>s+t.up,0),taskDown:taskEffects.reduce((s,t)=>s+t.down,0)};
}
export function series(data,year,m){const p=project(data,year,m),actual=Array(12).fill(null),base=Array(12).fill(null),up=Array(12).fill(null),down=Array(12).fill(null),plan=Array(12).fill(null);for(const x of p.points)actual[Number(x.period.slice(-2))-1]=x.value;if(p.last){const n=Number(p.last.period.slice(-2))-1;for(let i=n;i<12;i++){const f=n===11?0:(i-n)/(11-n);base[i]=p.last.value+(p.base-p.last.value-p.taskBase)*f+p.taskEffects.reduce((s,t)=>s+impactAt(t,i+1,'base'),0);up[i]=p.last.value+(p.up-p.last.value-p.taskUp)*f+p.taskEffects.reduce((s,t)=>s+impactAt(t,i+1,'up'),0);down[i]=p.last.value+(p.down-p.last.value-p.taskDown)*f+p.taskEffects.reduce((s,t)=>s+impactAt(t,i+1,'down'),0);if(i===n){base[i]=up[i]=down[i]=p.last.value}if(p.target!==null)plan[i]=n===11?p.target:p.last.value+(p.target-p.last.value)*f}}return {...p,actualLine:actual,baseLine:base,upLine:up,downLine:down,targetLine:plan}}
export function validate(d){if(!d||d.version!==1||!d.years||typeof d.years!=='object'||Array.isArray(d.years)||Object.keys(d.years).length>30)throw Error('전망 백업 형식을 확인하세요.');for(const [y,items]of Object.entries(d.years)){if(!/^20\d{2}$/.test(y)||!items||typeof items!=='object'||Array.isArray(items))throw Error('분석 연도를 확인하세요.');for(const[id,c]of Object.entries(items)){if(!METRICS.some(m=>m.id===id)||!c||typeof c!=='object')throw Error('지표를 확인하세요.');for(const f of ['delta','range','upEffect','downEffect'])if(c[f]!==undefined&&(!Number.isFinite(c[f])||Math.abs(c[f])>1e12||(f!=='delta'&&c[f]<0)))throw Error('효과·범위 숫자를 확인하세요.');if(c.target!==undefined&&c.target!==null&&(!Number.isFinite(c.target)||Math.abs(c.target)>1e12))throw Error('목표를 확인하세요.');for(const f of ['owner','reason','at'])if(c[f]!==undefined&&(typeof c[f]!=='string'||c[f].length>3000))throw Error('가정 근거를 확인하세요.');if(c.issue!==undefined&&c.issue!==null&&(!Number.isInteger(c.issue)||c.issue<0||c.issue>3))throw Error('연결 계획을 확인하세요.');if(c.actuals!==undefined){if(!c.actuals||typeof c.actuals!=='object'||Array.isArray(c.actuals)||Object.keys(c.actuals).length>12)throw Error('실적 형식을 확인하세요.');for(const [month,r]of Object.entries(c.actuals)){if(!monthValid(month)||!month.startsWith(y+'-')||!r||!Number.isFinite(r.value)||Math.abs(r.value)>1e12||typeof r.note!=='string'||r.note.length>3000||typeof r.at!=='string')throw Error('실적 숫자·기준월·근거를 확인하세요.')}}if(c.history!==undefined&&(!Array.isArray(c.history)||c.history.length>40||c.history.some(h=>typeof h!=='string'||h.length>3000)))throw Error('변경 이력을 확인하세요.');}}return d}
