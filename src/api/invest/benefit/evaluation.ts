import request from '@/utils/request'
export function listEvaluation(query:any){return request({url:'/invest/benefit/evaluation/list',method:'get',params:query})}
export function getEvaluation(id:number){return request({url:`/invest/benefit/evaluation/${id}`,method:'get'})}
export function addEvaluation(data:any){return request({url:'/invest/benefit/evaluation',method:'post',data})}
export function updateEvaluation(data:any){return request({url:'/invest/benefit/evaluation',method:'put',data})}
export function delEvaluation(ids:number[]){return request({url:`/invest/benefit/evaluation/${ids}`,method:'delete'})}
export function calculateEvaluation(id:number){return request({url:`/invest/benefit/evaluation/${id}/calculate`,method:'post'})}
