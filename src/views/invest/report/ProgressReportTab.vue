<template>
  <div class="tab-container">
    <el-form :inline="true" class="mb8">
      <el-form-item label="规划年度"><el-date-picker v-model="queryYear" type="year" value-format="YYYY" placeholder="全部" style="width:150px" clearable @change="loadData" /></el-form-item>
    </el-form>
    <el-row :gutter="20" class="mb8">
      <el-col :span="8" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>
    <el-row :gutter="20" class="mb8">
      <el-col :span="12"><el-card shadow="hover"><template #header>里程碑状态分布</template><div ref="statusChartRef" class="chart-container"></div></el-card></el-col>
      <el-col :span="12"><el-card shadow="hover"><template #header>预警类型统计</template><div ref="warnChartRef" class="chart-container"></div></el-card></el-col>
    </el-row>
    <el-card shadow="hover"><template #header>近期里程碑</template><el-table :data="list" v-loading="loading" max-height="300"><el-table-column prop="milestoneName" label="里程碑" min-width="180" /><el-table-column prop="projectName" label="项目" min-width="150" /><el-table-column prop="progressRate" label="进度" width="120"><template #default="s"><el-progress :percentage="Number(s.row.progressRate||0)" /></template></el-table-column><el-table-column prop="planEndDate" label="计划完成" width="120" /><el-table-column prop="status" label="状态" width="100"><template #default="s">{{s.row.status==='0'?'未开始':s.row.status==='1'?'进行中':s.row.status==='2'?'已完成':'已延期'}}</template></el-table-column></el-table></el-card>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getProgressReport } from '@/api/invest/report/report-data'
import * as echarts from 'echarts'
const loading=ref(false), queryYear=ref(undefined), list=ref<any[]>([])
const cards=ref<any[]>([{key:'total',title:'里程碑总数',color:'#409EFF',value:0,unit:'个'},{key:'avgRate',title:'平均进度',color:'#67C23A',value:0,unit:'%'},{key:'completed',title:'已完成',color:'#E6A23C',value:0,unit:'个'}])
const statusChartRef=ref<HTMLElement|null>(null), warnChartRef=ref<HTMLElement|null>(null)
let sc:any=null, wc:any=null
function fmt(v:any){return v==null?'0':Number(v).toLocaleString()}
async function loadData(){loading.value=true;try{const r:any=await getProgressReport(queryYear.value);const d=r.data||{};if(d.stats){cards.value[0].value=d.stats.total||0;cards.value[1].value=Number(d.stats.avgRate||0).toFixed(1);cards.value[2].value=d.stats.completed||0}list.value=d.list||[];renderCharts(d)}catch(e){}finally{loading.value=false}}
function renderCharts(d:any){if(sc)sc.dispose();if(wc)wc.dispose();if(statusChartRef.value){sc=echarts.init(statusChartRef.value);const sd=d.byStatus||[];sc.setOption({tooltip:{trigger:'item'},series:[{type:'pie',radius:['30%','60%'],data:sd.map((i:any)=>({name:'状态'+i.status,value:i.cnt})),label:{formatter:'{b}\n{d}%'}}]})}if(warnChartRef.value){wc=echarts.init(warnChartRef.value);const wd=d.warningStats||[];wc.setOption({tooltip:{trigger:'axis'},xAxis:{type:'category',data:wd.map((i:any)=>'类型'+i.warning_type)},yAxis:{type:'value'},series:[{type:'bar',data:wd.map((i:any)=>i.cnt),itemStyle:{color:'#F56C6C'}}]})}}
function resize(){sc?.resize();wc?.resize()}
onMounted(()=>{loadData();window.addEventListener('resize',resize)})
onUnmounted(()=>{sc?.dispose();wc?.dispose();window.removeEventListener('resize',resize)})
</script>