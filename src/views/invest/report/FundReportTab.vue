<template>
  <div class="tab-container">
    <el-form :inline="true" class="mb8">
      <el-form-item label="规划年度"><el-date-picker v-model="queryYear" type="year" value-format="YYYY" placeholder="全部" style="width:150px" clearable @change="loadData" /></el-form-item>
    </el-form>
    <el-row :gutter="20" class="mb8">
      <el-col :span="6" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>
    <el-row :gutter="20" class="mb8">
      <el-col :span="12"><el-card shadow="hover"><template #header>资金来源统计</template><div ref="sourceChartRef" class="chart-container"></div></el-card></el-col>
      <el-col :span="12"><el-card shadow="hover"><template #header>配套率分布</template><div ref="rateChartRef" class="chart-container"></div></el-card></el-col>
    </el-row>
    <el-card shadow="hover"><template #header>配套计划</template><el-table :data="list" v-loading="loading" max-height="300"><el-table-column prop="planCode" label="编号" width="160" /><el-table-column prop="projectName" label="项目" min-width="160" /><el-table-column prop="planTotal" label="计划" width="110"><template #default="s">{{fmt(s.row.planTotal)}}万</template></el-table-column><el-table-column prop="arrivedTotal" label="到账" width="110"><template #default="s">{{fmt(s.row.arrivedTotal)}}万</template></el-table-column><el-table-column prop="paidTotal" label="支付" width="110"><template #default="s">{{fmt(s.row.paidTotal)}}万</template></el-table-column><el-table-column prop="matchRate" label="配套率" width="100"><template #default="s">{{s.row.matchRate}}%</template></el-table-column></el-table></el-card>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getFundReport } from '@/api/invest/report/report-data'
import * as echarts from 'echarts'
const loading=ref(false), queryYear=ref(undefined), list=ref<any[]>([])
const cards=ref<any[]>([{key:'planCount',title:'计划数',color:'#409EFF',value:0,unit:'个'},{key:'totalPlan',title:'计划总额',color:'#67C23A',value:0,unit:'万元'},{key:'totalArrived',title:'累计到账',color:'#E6A23C',value:0,unit:'万元'},{key:'totalPaid',title:'累计支付',color:'#F56C6C',value:0,unit:'万元'}])
const sourceChartRef=ref<HTMLElement|null>(null), rateChartRef=ref<HTMLElement|null>(null)
let soc:any=null, rc:any=null
function fmt(v:any){return v==null?'0':Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2})}
async function loadData(){loading.value=true;try{const r:any=await getFundReport(queryYear.value);const d=r.data||{};if(d.stats){cards.value[0].value=d.stats.planCount||0;cards.value[1].value=d.stats.totalPlan||0;cards.value[2].value=d.stats.totalArrived||0;cards.value[3].value=d.stats.totalPaid||0}list.value=d.list||[];renderCharts(d)}catch(e){}finally{loading.value=false}}
function renderCharts(d:any){if(soc)soc.dispose();if(rc)rc.dispose();if(sourceChartRef.value){soc=echarts.init(sourceChartRef.value);const sd=d.bySource||[];soc.setOption({tooltip:{trigger:'item'},series:[{type:'pie',radius:['30%','60%'],data:sd.map((i:any)=>({name:i.source_name||i.source_type,value:i.planned})),label:{formatter:'{b}\n{d}%'}}]})}if(rateChartRef.value){rc=echarts.init(rateChartRef.value);const rd=d.byRate||[];rc.setOption({tooltip:{trigger:'item'},series:[{type:'pie',radius:['30%','60%'],data:rd.map((i:any)=>({name:i.rate_level,value:i.cnt})),label:{formatter:'{b}\n{d}%'}}]})}}
function resize(){soc?.resize();rc?.resize()}
onMounted(()=>{loadData();window.addEventListener('resize',resize)})
onUnmounted(()=>{soc?.dispose();rc?.dispose();window.removeEventListener('resize',resize)})
</script>