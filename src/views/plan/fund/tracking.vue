<template>
  <div class="app-container">
    <el-form :model="q" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="项目" prop="projectName"><el-input v-model="q.projectName" clearable style="width:160px" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="收款方" prop="payeeName"><el-input v-model="q.payeeName" clearable style="width:160px" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="来源" prop="sourceName"><el-input v-model="q.sourceName" clearable style="width:160px" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="开始" prop="startDate"><el-date-picker v-model="q.startDate" type="date" value-format="YYYY-MM-DD" style="width:150px" /></el-form-item>
      <el-form-item label="结束" prop="endDate"><el-date-picker v-model="q.endDate" type="date" value-format="YYYY-MM-DD" style="width:150px" /></el-form-item>
      <el-form-item><el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></el-form-item>
    </el-form>

    <el-row :gutter="20" class="mb8">
      <el-col :span="6" v-for="c in cards" :key="c.key"><el-card shadow="hover" class="stat-card" :style="{borderLeftColor:c.color}"><div class="stat-content"><div class="stat-info"><div class="stat-title">{{c.title}}</div><div class="stat-value">{{fmt(c.value)}}<span class="stat-unit">{{c.unit}}</span></div></div></div></el-card></el-col>
    </el-row>

    <el-card shadow="hover">
      <template #header><span>支付台账</span></template>
      <el-table :data="list" v-loading="loading" @row-click="handleRowClick">
        <el-table-column prop="paymentCode" label="编号" width="180" />
        <el-table-column prop="projectName" label="项目" min-width="160" />
        <el-table-column prop="payeeName" label="收款方" width="150" />
        <el-table-column prop="paidAmount" label="金额" width="120" align="right"><template #default="s">{{fmt(s.row.paidAmount)}}万</template></el-table-column>
        <el-table-column prop="purpose" label="用途" min-width="200" show-overflow-tooltip />
        <el-table-column prop="payDate" label="支付日期" width="120" />
        <el-table-column prop="splitSourceName" label="资金来源" width="150" />
        <el-table-column prop="splitAmount" label="来源金额" width="110" align="right"><template #default="s">{{fmt(s.row.splitAmount)}}万</template></el-table-column>
      </el-table>
      <pagination v-show="total>0" :total="total" v-model:page="q.pageNum" v-model:limit="q.pageSize" @pagination="getList" />
    </el-card>

    <el-drawer v-model="drawerVisible" :title="'资金来源拆分 - ' + (drawerPaymentCode||'')" size="400px" direction="rtl" destroy-on-close>
      <el-table :data="splitList" v-loading="splitLoading">
        <el-table-column prop="sourceName" label="来源" min-width="120" />
        <el-table-column prop="sourceType" label="类型" width="80" />
        <el-table-column prop="splitAmount" label="金额" width="120" align="right"><template #default="s">{{fmt(s.row.splitAmount)}}万</template></el-table-column>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { listTracking, getTrackingDashboard, getPaymentSplits } from '@/api/plan/fund/tracking'

defineOptions({ name: 'FundTracking' })
const loading = ref(false), showSearch = ref(true), total = ref(0), list = ref<any[]>([]), drawerVisible = ref(false), splitLoading = ref(false), splitList = ref<any[]>([]), drawerPaymentCode = ref('')
const q = reactive<any>({ pageNum: 1, pageSize: 10, projectName: undefined, payeeName: undefined, sourceName: undefined, startDate: undefined, endDate: undefined })
const cards = ref<any[]>([
  { key: 'totalPayments', title: '支付笔数', color: '#409EFF', value: 0, unit: '笔' },
  { key: 'totalPaid', title: '支付总额', color: '#67C23A', value: 0, unit: '万元' },
  { key: 'projectCount', title: '涉及项目', color: '#E6A23C', value: 0, unit: '个' },
  { key: 'payeeCount', title: '收款方数', color: '#F56C6C', value: 0, unit: '个' }
])
function fmt(v: any) { return v == null ? '0' : Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }
function getList() { loading.value = true; listTracking(q).then((r: any) => { list.value = r.rows || []; total.value = r.total || 0; loading.value = false }).catch(() => { loading.value = false }) }
function loadDashboard() { getTrackingDashboard({ startDate: q.startDate, endDate: q.endDate }).then((r: any) => { if (r.data?.stats) { const s = r.data.stats; cards.value[0].value = s.totalPayments || 0; cards.value[1].value = s.totalPaid || 0; cards.value[2].value = s.projectCount || 0; cards.value[3].value = s.payeeCount || 0 } }) }
function handleQuery() { q.pageNum = 1; getList(); loadDashboard() }
function resetQuery() { Object.assign(q, { projectName: undefined, payeeName: undefined, sourceName: undefined, startDate: undefined, endDate: undefined }); handleQuery() }
function handleRowClick(row: any) { if (row.paymentId) { drawerPaymentCode.value = row.paymentCode; splitLoading.value = true; drawerVisible.value = true; getPaymentSplits(row.paymentId).then((r: any) => { splitList.value = r.data || [] }).finally(() => { splitLoading.value = false }) } }
onMounted(() => { getList(); loadDashboard() })
</script>
<style scoped>
.stat-card { border-left: 4px solid; margin-bottom: 8px; }
.stat-content { display: flex; align-items: center; }
.stat-info { flex: 1; }
.stat-title { font-size: 14px; color: #909399; margin-bottom: 4px; }
.stat-value { font-size: 22px; font-weight: bold; color: #303133; }
.stat-unit { font-size: 13px; font-weight: normal; color: #909399; margin-left: 4px; }
.mb8 { margin-bottom: 8px; }
</style>
