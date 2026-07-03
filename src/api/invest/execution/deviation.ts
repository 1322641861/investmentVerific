import request from '@/utils/request'
export function getProjectDeviation(projectId:number){return request({url:`/invest/execution/deviation/project/${projectId}`,method:'get'})}
