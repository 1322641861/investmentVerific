<template>
  <div class="tab-container">
    <el-form :inline="true" class="mb8">
      <el-form-item label="测算年度"><el-date-picker v-model="queryYear" type="year" value-format="YYYY" placeholder="全部" style="width:150px" clearable @change="loadData" /></el-form-item>
    </el-form>
    <el-row :gutter="20" class="mb8">
      <el-col :span="6" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>
    <el-row :gutter="20" class="mb8">
      <el-col :span="12"><el-card shadow="hover"><template #header>年均ROI趋势</template><div ref="roiChartRef" class="chart-container"></div></el-card></el-col>
      <el-col :span="12"><el-card shadow="hover"><template #header>测算状态分布</template><div ref="statusChartRef" class="chart-container"></div></el-card></el-col>
    </el-row>
    <el-card shadow="hover"><template #header>效益评分TOP10</template><el-table :data="topList" v-loading="loading" max-height="300"><el-table-column prop="projectName" label="项目" min-width="180" /><el-table-column prop="roi" label="ROI(%)" width="100" /><el-table-column prop="benefitScore" label="评分" width="100"><template #default="s"><el-tag :type="s.row.benefitScore>=80?'success':s.row.benefitScore>=60?'warning':'danger'">{{s.row.benefitScore}}</el-tag></template></el-table-column><el-table-column prop="expectedProfit" label="预期利润" width="120"><template #default="s">{{fmt(s.row.expectedProfit)}}万</template></el-table-column><el-table-column prop="calcYear" label="年度" width="80" /></el-table></el-card>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getBenefitReport } from '@/api/invest/report/report-data'
import * as echarts from 'echarts'
const loading=ref(false), queryYear=ref(undefined), topList=ref<any[]>([])
const cards=ref<any[]>([{key:'total',title:'测算总数',color:'#409EFF',value:0,unit:'个'},{key:'totalProfit',title:'总预期利润',color:'#67C23A',value:0,unit:'万元'},{key:'avgRoi',title:'平均ROI',color:'#E6A23C',value:0,unit:'%'},{key:'avgScore',title:'平均评分',color:'#F56C6C',value:0,unit:'分'}])
const roiChartRef=ref<HTMLElement|null>(null), statusChartRef=ref<HTMLElement|null>(null)
let rc:any=null, sc:any=null
function fmt(v:any){return v==null?'0':Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2})}
async function loadData(){loading.value=true;try{const r:any=await getBenefitReport(queryYear.value);const d=r.data||{};if(d.stats){cards.value[0].value=d.stats.total||0;cards.value[1].value=d.stats.totalProfit||0;cards.value[2].value=d.stats.avgRoi||0;cards.value[3].value=d.stats.avgScore||0}topList.value=d.topList||[];renderCharts(d)}catch(e){}finally{loading.value=false}}
function renderCharts(d:any){if(rc)rc.dispose();if(sc)sc.dispose();if(roiChartRef.value){rc=echarts.init(roiChartRef.value);const yd=d.byYear||[];rc.setOption({tooltip:{trigger:'axis'},xAxis:{type:'category',data:yd.map((i:any)=>String(i.calc_year))},yAxis:{type:'value',name:'%'},series:[{type:'line',data:yd.map((i:any)=>i.avgRoi),smooth:true,lineStyle:{color:'#E6A23C',width:2},areaStyle:{color:'rgba(230,162,60,0.15)'}}]})}if(statusChartRef.value){sc=echarts.init(statusChartRef.value);const sd=d.byStatus||[];sc.setOption({tooltip:{trigger:'item'},series:[{type:'pie',radius:['30%','60%'],data:sd.map((i:any)=>({name:i.calc_status,value:i.cnt})),label:{formatter:'{b}\n{d}%'}}]})}}
function resize(){rc?.resize();sc?.resize()}
onMounted(()=>{loadData();window.addEventListener('resize',resize)})
onUnmounted(()=>{rc?.dispose();sc?.dispose();window.removeEventListener('resize',resize)})
</script>