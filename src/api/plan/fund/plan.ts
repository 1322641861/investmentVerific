import request from '@/utils/request'

export function listFundPlan(query: any) { return request({ url: '/plan/fund/plan/list', method: 'get', params: query }) }
export function getFundPlan(planId: number) { return request({ url: `/plan/fund/plan/${planId}`, method: 'get' }) }
export function getFundPlanByProject(projectId: number) { return request({ url: `/plan/fund/plan/project/${projectId}`, method: 'get' }) }
export function addFundPlan(data: any) { return request({ url: '/plan/fund/plan', method: 'post', data }) }
export function updateFundPlan(data: any) { return request({ url: '/plan/fund/plan', method: 'put', data }) }
export function delFundPlan(planIds: number[]) { return request({ url: `/plan/fund/plan/${planIds}`, method: 'delete' }) }
export function listFundPlanItems(planId: number) { return request({ url: `/plan/fund/plan/${planId}/items`, method: 'get' }) }
export function saveFundPlanItems(planId: number, data: any[]) { return request({ url: `/plan/fund/plan/${planId}/items`, method: 'post', data }) }
export function validateFundPlan(planId: number) { return request({ url: `/plan/fund/plan/${planId}/validate`, method: 'post' }) }
export function submitFundPlan(planId: number) { return request({ url: `/plan/fund/plan/submit/${planId}`, method: 'post' }) }
