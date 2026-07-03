<template>
  <div class="tab-container">
    <el-form :inline="true" class="mb8">
      <el-form-item label="规划年度"><el-date-picker v-model="queryYear" type="year" value-format="YYYY" placeholder="全部年度" style="width:150px" clearable @change="loadData" /></el-form-item>
    </el-form>
    <el-row :gutter="20" class="mb8">
      <el-col :span="8" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>
    <el-row :gutter="20" class="mb8">
      <el-col :span="12"><el-card shadow="hover"><template #header>按年度统计</template><div ref="yearChartRef" class="chart-container"></div></el-card></el-col>
      <el-col :span="12"><el-card shadow="hover"><template #header>按状态分布</template><div ref="statusChartRef" class="chart-container"></div></el-card></el-col>
    </el-row>
    <el-card shadow="hover"><template #header>近期方案</template><el-table :data="list" v-loading="loading" max-height="300"><el-table-column prop="schemeCode" label="编号" width="160" /><el-table-column prop="schemeName" label="名称" min-width="180" /><el-table-column prop="planYear" label="年度" width="80" /><el-table-column prop="totalAmount" label="金额" width="130"><template #default="s">{{fmt(s.row.totalAmount)}}万</template></el-table-column><el-table-column prop="leaderName" label="负责人" width="100" /></el-table></el-card>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getSchemeReport } from '@/api/invest/report/report-data'
import * as echarts from 'echarts'
const loading=ref(false), queryYear=ref<any>(undefined), list=ref<any[]>([])
const cards=ref<any[]>([{key:'total',title:'方案总数',color:'#409EFF',value:0,unit:'个'},{key:'totalAmount',title:'总投资额',color:'#67C23A',value:0,unit:'万元'},{key:'avgAmount',title:'平均投资额',color:'#E6A23C',value:0,unit:'万元'}])
const yearChartRef=ref<HTMLElement|null>(null), statusChartRef=ref<HTMLElement|null>(null)
let yc:any=null, sc:any=null
function fmt(v:any){return v==null?'0':Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2})}
async function loadData(){loading.value=true;try{const r:any=await getSchemeReport(queryYear.value);const d=r.data||{};if(d.stats){cards.value[0].value=d.stats.total||0;cards.value[1].value=d.stats.totalAmount||0;cards.value[2].value=d.stats.avgAmount||0}list.value=d.list||[];renderCharts(d)}catch(e){}finally{loading.value=false}}
function renderCharts(d:any){if(yc)yc.dispose();if(sc)sc.dispose();if(yearChartRef.value){yc=echarts.init(yearChartRef.value);const yd=d.byYear||[];yc.setOption({tooltip:{trigger:'axis'},xAxis:{type:'category',data:yd.map((i:any)=>String(i.plan_year))},yAxis:{type:'value'},series:[{type:'bar',data:yd.map((i:any)=>i.amt),itemStyle:{color:'#409EFF'}}]})}if(statusChartRef.value){sc=echarts.init(statusChartRef.value);const sd=d.byStatus||[];sc.setOption({tooltip:{trigger:'item'},series:[{type:'pie',radius:['30%','60%'],data:sd.map((i:any)=>({name:i.scheme_status,value:i.cnt})),label:{formatter:'{b}\n{d}%'}}]})}}
function resize(){yc?.resize();sc?.resize()}
onMounted(()=>{loadData();window.addEventListener('resize',resize)})
onUnmounted(()=>{yc?.dispose();sc?.dispose();window.removeEventListener('resize',resize)})
</script>