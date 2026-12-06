import {METRICS,CHANNELS,series} from './forecast-core.mjs?v=20261206-multiscenario1';
import {calculateOutcome,validateOutcome} from './outcome-core.mjs?v=20261206-multiscenario1';
export function compareTask(model,year,taskId,value){if(value===''||value===null||!Number.isFinite(Number(value))||Math.abs(Number(value))>1e12)throw Error('비교할 성과값을 숫자로 입력하세요.');const before=structuredClone(model),after=structuredClone(model),task=after.actions?.find(t=>t.id===taskId);if(!task)throw Error('성과가 연결된 과제를 선택하세요.');validateOutcome(task);const baseline=calculateOutcome(task);if(!baseline)throw Error('성과 기준과 환산 근거가 필요합니다.');const previous=structuredClone(task);
 // Temporary single-point comparison. No actual record or optimistic/pessimistic envelope is saved.
 task.performanceActual=String(Number(value));task.performanceExpected='';task.performanceUp=String(Number(value));task.performanceDown=String(Number(value));validateOutcome(task);
 const metric=METRICS.find(m=>m.id===task.effectMetric),enterprise=METRICS.find(m=>m.id===(CHANNELS.includes(metric.id)?'cmip':metric.id));const a=series(before,year,metric),b=series(after,year,metric),c=series(before,year,enterprise),d=series(after,year,enterprise);const change=(x,y)=>x===null||y===null?null:y-x;
 return {task:previous,trialTask:task,metric,enterprise,before:a,after:b,enterpriseBefore:c,enterpriseAfter:d,departmentDelta:change(a.base,b.base),enterpriseDelta:change(c.base,d.base),effectBefore:baseline.base,effectAfter:calculateOutcome(task).base,changedValue:Number(value),beforeValue:baseline.expected};
}
