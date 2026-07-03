<template>
  <div class="app-container">
    <el-row :gutter="20" class="mb8">
      <el-col :span="6" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>
    <el-row :gutter="20" class="mb8">
      <el-col :span="12"><el-card shadow="hover"><template #header>ROI年度趋势</template><div ref="roiChartRef" class="chart-container"></div></el-card></el-col>
      <el-col :span="12"><el-card shadow="hover"><template #header>月度支付趋势</template><div ref="payChartRef" class="chart-container"></div></el-card></el-col>
    </el-row>
    <el-card shadow="hover">
      <template #header>
        <span>项目ROI排行</span>
        <el-radio-group v-model="orderBy" size="small" style="float:right" @change="getList">
          <el-radio-button value="roi">ROI</el-radio-button>
          <el-radio-button value="score">评分</el-radio-button>
          <el-radio-button value="profit">利润</el-radio-button>
        </el-radio-group>
      </template>
      <el-table :data="list" v-loading="loading" max-height="400">
        <el-table-column prop="projectName" label="项目" min-width="180" />
        <el-table-column prop="investAmount" label="投资额" width="120" align="right"><template #default="s">{{fmt(s.row.investAmount)}}万</template></el-table-column>
        <el-table-column prop="expectedProfit" label="预期利润" width="120" align="right"><template #default="s">{{fmt(s.row.expectedProfit)}}万</template></el-table-column>
        <el-table-column prop="roi" label="ROI(%)" width="100" align="center"><template #default="s"><el-tag :type="s.row.roi>=30?'success':s.row.roi>=10?'warning':'danger'" size="small">{{s.row.roi}}%</el-tag></template></el-table-column>
        <el-table-column prop="benefitScore" label="评分" width="80" align="center" />
        <el-table-column prop="actualPaid" label="实际支付" width="120" align="right"><template #default="s">{{fmt(s.row.actualPaid)}}万</template></el-table-column>
        <el-table-column prop="calcYear" label="年度" width="80" align="center" />
      </el-table>
      <pagination v-show="total>0" :total="total" v-model:page="q.pageNum" v-model:limit="q.pageSize" @pagination="getList" />
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { getRoiDashboard, listRoiProject, getMonthlyTrend } from '@/api/plan/fund/roi'
import * as echarts from 'echarts'
const loading=ref(false), orderBy=ref('roi'), total=ref(0), list=ref<any[]>([])
const q=reactive<any>({pageNum:1,pageSize:10,orderBy:'roi'})
const cards=ref<any[]>([{key:'total',title:'测算项目数',color:'#409EFF',value:0,unit:'个'},{key:'avgRoi',title:'平均ROI',color:'#67C23A',value:0,unit:'%'},{key:'avgScore',title:'平均评分',color:'#E6A23C',value:0,unit:'分'},{key:'turnoverRate',title:'资金周转率',color:'#F56C6C',value:0,unit:'%'}])
const roiChartRef=ref<HTMLElement|null>(null), payChartRef=ref<HTMLElement|null>(null)
let rc:any=null, pc:any=null
function fmt(v:any){return v==null?'0':Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2})}
function getList(){loading.value=true;q.orderBy=orderBy.value;listRoiProject(q).then((r:any)=>{list.value=r.rows||[];total.value=r.total||0;loading.value=false})}
async function loadDash(){try{const r:any=await getRoiDashboard();const d=r.data||{};if(d.totalRoi?.length){const s=d.totalRoi[0];cards.value[0].value=s.total||0;cards.value[1].value=s.avgRoi||0;cards.value[2].value=s.avgScore||0}if(d.turnover?.length)cards.value[3].value=d.turnover[0].turnoverRate||0;renderCharts(d)}catch(e){}}
function renderCharts(d:any){if(rc)rc.dispose();if(pc)pc.dispose();if(roiChartRef.value){rc=echarts.init(roiChartRef.value);const yd=d.roiByYear||[];rc.setOption({tooltip:{trigger:'axis'},legend:{data:['平均ROI','平均评分'],bottom:0},grid:{left:50,right:20,top:20,bottom:40},xAxis:{type:'category',data:yd.map((i:any)=>String(i.calc_year))},yAxis:{type:'value'},series:[{name:'平均ROI',type:'bar',data:yd.map((i:any)=>i.avgRoi),itemStyle:{color:'#67C23A'}},{name:'平均评分',type:'line',data:yd.map((i:any)=>i.avgScore),smooth:true,lineStyle:{color:'#409EFF'}}]})}loadPayChart()}
async function loadPayChart(){try{const r:any=await getMonthlyTrend();const d=r.data||[];if(payChartRef.value){pc=echarts.init(payChartRef.value);pc.setOption({tooltip:{trigger:'axis'},grid:{left:50,right:20,top:20,bottom:40},xAxis:{type:'category',data:d.map((i:any)=>i.month)},yAxis:{type:'value',name:'万元'},series:[{type:'bar',data:d.map((i:any)=>i.totalPaid),itemStyle:{color:'#E6A23C'}}]})}}catch(e){}}
function resize(){rc?.resize();pc?.resize()}
onMounted(()=>{getList();loadDash();window.addEventListener('resize',resize)})
onUnmounted(()=>{rc?.dispose();pc?.dispose();window.removeEventListener('resize',resize)})
</script>
<style scoped>
.stat-card{border-left:4px solid;margin-bottom:8px}.stat-content{display:flex;align-items:center}.stat-info{flex:1}.stat-title{font-size:14px;color:#909399;margin-bottom:4px}.stat-value{font-size:22px;font-weight:bold}.stat-unit{font-size:13px;color:#909399;margin-left:4px}.chart-container{width:100%;height:300px}.mb8{margin-bottom:8px}
</style>
