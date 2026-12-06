export function achievement(target,actual,direction='up') {
 if(actual===null||actual===undefined)return null;
 if(direction==='down'){if(actual===0)return 100;if(target===0)return null;return target/actual*100}
 return target===0?null:actual/target*100;
}
export function signal(kpi,record){if(!record||record.actual===null)return '미입력';const r=achievement(record.target,record.actual,record.direction);if(r===null)return '판정 제외';return r>=100?'달성':r>=80?'주의':'미달'}
export function overdue(task,today){return task.status!=='완료'&&!!task.due&&task.due<today}
const str=(x,n=3000)=>typeof x==='string'&&x.length<=n;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const month=x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x);
export function validate(d){
 if(!d||d.version!==1||!Array.isArray(d.plans)||d.plans.length>50)throw Error('지원하는 KPI 백업 형식이 아닙니다.');
 const ids=new Set();
 for(const p of d.plans){
  if(!p||!str(p.id,100)||!p.id||ids.has(p.id)||!str(p.name,120)||!p.name.trim()||!str(p.owner,120)||!str(p.intent)||!month(p.start)||!month(p.end)||p.end<p.start||!['검토중','확정'].includes(p.status)||!Array.isArray(p.kpis)||p.kpis.length>100||!Array.isArray(p.tasks)||p.tasks.length>500||!Array.isArray(p.reviews)||p.reviews.length>200||!Array.isArray(p.checks)||p.checks.length>500)throw Error('계획 필드를 확인하세요.');ids.add(p.id);
  const ks=new Set();for(const k of p.kpis){if(!str(k.id,100)||!k.id||ks.has(k.id)||!str(k.name,120)||!k.name.trim()||!str(k.owner,120)||!str(k.unit,30)||!Number.isFinite(k.target)||k.target<0||!['up','down'].includes(k.direction)||!k.records||typeof k.records!=='object'||Array.isArray(k.records)||Object.keys(k.records).length>240)throw Error('KPI 목표 또는 실적 필드를 확인하세요.');ks.add(k.id);
   for(const [m,r] of Object.entries(k.records)){if(!month(m)||m<p.start||m>p.end||!r||!Number.isFinite(r.target)||r.target<0||!(r.actual===null||(Number.isFinite(r.actual)&&r.actual>=0))||!['up','down'].includes(r.direction)||!str(r.note)||!str(r.evidence)||!str(r.at,100))throw Error('월별 실적 형식을 확인하세요.')}
  }
  const ts=new Set();for(const t of p.tasks){if(!str(t.id,100)||!t.id||ts.has(t.id)||!str(t.title,200)||!t.title.trim()||!str(t.owner,120)||!(t.due===''||date(t.due))||!['대기','진행','차단','완료'].includes(t.status)||!str(t.kpi,100)||(t.kpi&&!ks.has(t.kpi))||!str(t.evidence)||!str(t.blocker))throw Error('실행 과제 형식을 확인하세요.');ts.add(t.id)}
  for(const r of p.reviews){if(!str(r.at,100)||!str(r.owner,120)||!str(r.note)||(r.basis!==undefined&&!str(r.basis,60000))||!['확정','재검토'].includes(r.action))throw Error('검토 이력 형식을 확인하세요.')}
  for(const c of p.checks){if(!month(c.period)||c.period<p.start||c.period>p.end||!str(c.at,100)||!str(c.owner,120)||!str(c.cause)||!str(c.action)||!['정상 유지','보완 실행','계획 재검토','종료'].includes(c.decision)||!Array.isArray(c.summary)||c.summary.length>100)throw Error('점검 기록 형식을 확인하세요.');for(const r of c.summary){if(!str(r.name,120)||!str(r.unit,30)||!Number.isFinite(r.target)||r.target<0||!(r.actual===null||(Number.isFinite(r.actual)&&r.actual>=0))||!['up','down'].includes(r.direction))throw Error('점검 시점 지표 형식을 확인하세요.')}}
 }
 return d;
}
