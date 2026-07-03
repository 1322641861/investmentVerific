<template>
  <div class="app-container">
    <el-form :model="q" :inline="true" class="mb8">
      <el-form-item label="年度"><el-date-picker v-model="q.planYear" type="year" value-format="YYYY" clearable style="width:150px" @change="getList" /></el-form-item>
      <el-form-item label="折现率"><el-input-number v-model="discountRate" :min="1" :max="30" :precision="1" style="width:120px" /> %</el-form-item>
      <el-form-item><el-button type="primary" @click="batchCalc">批量计算NPV/IRR</el-button></el-form-item>
    </el-form>

    <el-row :gutter="20" class="mb8">
      <el-col :span="6" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" style="border-left:4px solid" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>

    <el-card shadow="hover">
      <template #header><span>财务指标分析</span></template>
      <el-table :data="list" v-loading="loading" @row-click="handleRowClick">
        <el-table-column prop="projectName" label="项目" min-width="160" />
        <el-table-column prop="investAmount" label="投资额" width="110" align="right"><template #default="s">{{fmt(s.row.investAmount)}}万</template></el-table-column>
        <el-table-column prop="expectedProfit" label="年利润" width="110" align="right"><template #default="s">{{fmt(s.row.expectedProfit)}}万</template></el-table-column>
        <el-table-column prop="roi" label="ROI(%)" width="90" align="center" />
        <el-table-column prop="paybackPeriod" label="回收期(月)" width="110" align="center" />
        <el-table-column label="操作" width="120" align="center">
          <template #default="{row}"><el-button link type="primary" @click.stop="handleCalc(row)">计算NPV/IRR</el-button></template>
        </el-table-column>
      </el-table>
      <pagination v-show="total>0" :total="total" v-model:page="q.pageNum" v-model:limit="q.pageSize" @pagination="getList" />
    </el-card>

    <el-dialog v-model="resultOpen" title="财务指标计算结果" width="600px" append-to-body>
      <el-descriptions :column="2" border v-if="result">
        <el-descriptions-item label="NPV(净现值)"><el-tag :type="result.npv>=0?'success':'danger'">{{fmt(result.npv)}} 万元</el-tag></el-descriptions-item>
        <el-descriptions-item label="IRR(内部收益率)"><el-tag type="warning">{{result.irr}}%</el-tag></el-descriptions-item>
        <el-descriptions-item label="折现率">{{result.discountRate}}%</el-descriptions-item>
        <el-descriptions-item label="动态回收期">{{result.dynamicPaybackPeriod??'-'}} 年</el-descriptions-item>
        <el-descriptions-item label="投资额">{{fmt(result.investAmount)}} 万元</el-descriptions-item>
        <el-descriptions-item label="年利润">{{fmt(result.annualProfit)}} 万元</el-descriptions-item>
        <el-descriptions-item label="ROI">{{result.roi}}%</el-descriptions-item>
        <el-descriptions-item label="回收期">{{result.period}} 年</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { listFinancial, calculateNpvIrr, batchCalculate } from '@/api/invest/benefit/financial'
defineOptions({ name: 'FinancialAnalysis' })
const loading=ref(false), total=ref(0), list=ref<any[]>([]), resultOpen=ref(false), result=ref<any>(null), discountRate=ref(8)
const q=reactive<any>({pageNum:1,pageSize:10,planYear:undefined})
const cards=ref<any[]>([{key:'avgNpv',title:'平均NPV',color:'#409EFF',value:0,unit:'万元'},{key:'avgIrr',title:'平均IRR',color:'#67C23A',value:0,unit:'%'},{key:'total',title:'测算数量',color:'#E6A23C',value:0,unit:'个'}])
function fmt(v:any){return v==null?'0':Number(v).toLocaleString('zh-CN',{minimumFractionDigits:2})}
function getList(){loading.value=true;listFinancial(q).then((r:any)=>{list.value=r.rows||[];total.value=r.total||0;loading.value=false})}
async function handleCalc(row:any){const r:any=await calculateNpvIrr(row.calcId, discountRate.value);result.value=r.data;resultOpen.value=true}
async function batchCalc(){ElMessage.info('计算中...');const r:any=await batchCalculate(discountRate.value);const d=r.data||{};if(d.summary){cards.value[0].value=d.summary.avgNpv||0;cards.value[1].value=d.summary.avgIrr||0;cards.value[2].value=d.summary.total||0}ElMessage.success('批量计算完成')}
function handleRowClick(row:any){handleCalc(row)}
onMounted(()=>{getList()})
</script>
<style scoped>
.stat-card{margin-bottom:8px}.stat-content{display:flex;align-items:center}.stat-info{flex:1}.stat-title{font-size:14px;color:#909399;margin-bottom:4px}.stat-value{font-size:22px;font-weight:bold}.stat-unit{font-size:13px;color:#909399;margin-left:4px}.mb8{margin-bottom:8px}
</style>
