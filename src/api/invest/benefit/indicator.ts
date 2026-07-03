import request from '@/utils/request'
export function listIndicator(query:any){return request({url:'/invest/benefit/indicator/list',method:'get',params:query})}
export function getIndicator(id:number){return request({url:`/invest/benefit/indicator/${id}`,method:'get'})}
export function addIndicator(data:any){return request({url:'/invest/benefit/indicator',method:'post',data})}
export function updateIndicator(data:any){return request({url:'/invest/benefit/indicator',method:'put',data})}
export function delIndicator(ids:number[]){return request({url:`/invest/benefit/indicator/${ids}`,method:'delete'})}
