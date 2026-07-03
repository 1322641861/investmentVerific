import request from '@/utils/request'
export function listWarning(query:any){return request({url:'/invest/execution/warning/list',method:'get',params:query})}
export function scanWarning(projectId?:number){return request({url:'/invest/execution/warning/scan',method:'post',params:{projectId}})}
export function resolveWarning(id:number,opinion?:string){return request({url:`/invest/execution/warning/resolve/${id}`,method:'post',params:{opinion}})}
export function ignoreWarning(id:number,opinion?:string){return request({url:`/invest/execution/warning/ignore/${id}`,method:'post',params:{opinion}})}
