// Illustrative outcomes only; task progress/status never enters the conversion formula.
const rows={
 '0-0':['듀레이션 매칭 비율','%',75,85,81,85,77,'kics',15,'ALM 재배분 목표 85% 달성 시 향후 K-ICS +15%p라는 가상 선형 환산 가정','remaining','alm-capital'],
 '0-2':['위험 익스포저 지수','지수',100,90,96,90,99,'kics',5,'위험 익스포저 10포인트 축소 시 향후 K-ICS +5%p라는 가상 환산 가정','remaining','risk-capital'],
 '1-0':['캠페인 응답률 지수','지수',100,120,112,120,104,'dm',1.8,'응답률 지수 +20 개선 시 향후 DM CMIP +1.8십억원 · 고객 DB 지원 과제와 같은 효과를 중복 합산하지 않음','remaining','dm-campaign'],
 '1-1':['유효 고객 DB','건',0,100000,60000,100000,30000,'dm',.4,'고객 DB 정제는 캠페인의 선행·지원 성과로 표시 · 캠페인 효과와 중복되므로 합산 제외','support','dm-db-support'],
 '2-0':['신인 설계사 채용','명',0,50,30,50,10,'lp',1.5,'채용 목표 50명 달성 시 향후 LP CMIP +1.5십억원이라는 가상 환산 가정','remaining','lp-recruitment'],
 '3-0':['고위험 계약 유지','건',0,1000,650,1000,300,'csm',120,'고위험 계약 1000건 유지 시 향후 CSM 잔액 +120십억원이라는 가상 환산 가정 · 확정 재무 평가 아님','remaining','retention-csm']
};
export function sampleOutcome(id){const r=rows[id];if(!r)return {};const [performanceName,performanceUnit,performanceBaseline,performanceTarget,performanceActual,performanceUp,performanceDown,effectMetric,effectFull,effectBasis,effectTreatment,effectId]=r;return Object.fromEntries(Object.entries({performanceName,performanceUnit,performanceBaseline,performanceTarget,performanceActual,performanceUp,performanceDown,performanceExpected:'',effectMetric,effectFull,effectBasis,effectTreatment,effectId,effectPeriod:'2025-10'}).map(([k,v])=>[k,String(v)]))}
