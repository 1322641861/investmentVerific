import request from '@/utils/request'
export function listReport(query:any){return request({url:'/invest/execution/report/list',method:'get',params:query})}
export function getReport(reportId:number){return request({url:`/invest/execution/report/${reportId}`,method:'get'})}
export function addReport(data:any){return request({url:'/invest/execution/report',method:'post',data})}
export function updateReport(data:any){return request({url:'/invest/execution/report',method:'put',data})}
export function delReport(ids:number[]){return request({url:`/invest/execution/report/${ids}`,method:'delete'})}
export function submitReport(id:number){return request({url:`/invest/execution/report/submit/${id}`,method:'post'})}
export function reviewReport(id:number,data:any){return request({url:`/invest/execution/report/review/${id}`,method:'post',data})}
