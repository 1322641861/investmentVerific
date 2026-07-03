<template>
  <div class="app-container">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="资金来源" name="source">
        <el-form :model="sourceQuery" inline label-width="88px">
          <el-form-item label="来源名称"><el-input v-model="sourceQuery.sourceName" clearable placeholder="请输入来源名称" /></el-form-item>
          <el-form-item label="来源类型"><el-select v-model="sourceQuery.sourceType" clearable placeholder="请选择"><el-option v-for="d in invest_fund_source_type" :key="d.value" :label="d.label" :value="d.value" /></el-select></el-form-item>
          <el-form-item><el-button type="primary" icon="Search" @click="getSourceList">搜索</el-button><el-button type="primary" icon="Plus" @click="openSource">新增</el-button></el-form-item>
        </el-form>
        <el-table :data="sourceList" v-loading="sourceLoading">
          <el-table-column label="编号" prop="sourceCode" width="140" /><el-table-column label="名称" prop="sourceName" /><el-table-column label="类型" prop="sourceType"><template #default="s"><dict-tag :options="invest_fund_source_type" :value="s.row.sourceType" /></template></el-table-column><el-table-column label="出资主体" prop="subjectName" /><el-table-column label="状态" prop="status"><template #default="s"><dict-tag :options="invest_fund_source_status" :value="s.row.status" /></template></el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="配套计划" name="plan">
        <el-form :model="planQuery" inline label-width="88px">
          <el-form-item label="项目名称"><el-input v-model="planQuery.projectName" clearable placeholder="请输入项目名称" /></el-form-item>
          <el-form-item label="状态"><el-select v-model="planQuery.planStatus" clearable placeholder="请选择"><el-option v-for="d in invest_fund_plan_status" :key="d.value" :label="d.label" :value="d.value" /></el-select></el-form-item>
          <el-form-item><el-button type="primary" icon="Search" @click="getPlanList">搜索</el-button><el-button type="primary" icon="Plus" @click="openPlan">新增</el-button></el-form-item>
        </el-form>
        <el-table :data="planList" v-loading="planLoading">
          <el-table-column label="计划编号" prop="planCode" width="160" /><el-table-column label="项目" prop="projectName" /><el-table-column label="预算金额" prop="budgetAmount" /><el-table-column label="计划配套" prop="planTotal" /><el-table-column label="到账" prop="arrivedTotal" /><el-table-column label="支付" prop="paidTotal" /><el-table-column label="配套率" prop="matchRate"><template #default="s"><el-progress :percentage="Number(s.row.matchRate || 0)" /></template></el-table-column><el-table-column label="状态" prop="planStatus"><template #default="s"><dict-tag :options="invest_fund_plan_status" :value="s.row.planStatus" /></template></el-table-column><el-table-column label="操作" width="310"><template #default="s"><el-button link @click="openItems(s.row)">明细</el-button><el-button link type="warning" @click="validatePlan(s.row)">校验</el-button><el-button link type="primary" icon="DataAnalysis" @click="handleMatching(s.row)">配套分析</el-button><el-button link type="success" @click="submitPlan(s.row)">提交</el-button></template></el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="到账登记" name="arrival">
        <el-form :model="arrivalQuery" inline label-width="88px"><el-form-item label="计划ID"><el-input-number v-model="arrivalQuery.planId" /></el-form-item><el-form-item><el-button type="primary" @click="getArrivalList">搜索</el-button><el-button type="primary" @click="openArrival">新增</el-button></el-form-item></el-form>
        <el-table :data="arrivalList"><el-table-column label="计划ID" prop="planId" width="80" /><el-table-column label="明细ID" prop="itemId" width="80" /><el-table-column label="来源ID" prop="sourceId" width="80" /><el-table-column label="金额" prop="arrivedAmount" width="110" align="right" /><el-table-column label="日期" prop="arrivedDate" width="100" /><el-table-column label="凭证号" prop="voucherNo" width="140" /><el-table-column label="状态" prop="arrivalStatus" width="110"><template #default="s"><dict-tag :options="invest_fund_arrival_status" :value="s.row.arrivalStatus" /></template></el-table-column><el-table-column label="操作" width="160"><template #default="s"><el-button v-if="s.row.arrivalStatus==='0'" link type="success" @click="verifyArrival(s.row)">核验</el-button><el-button v-if="s.row.arrivalStatus==='0'" link type="danger" @click="voidArrival(s.row)">冲销</el-button></template></el-table-column></el-table>
      </el-tab-pane>

      <el-tab-pane label="支付申请" name="payment">
        <el-form :model="paymentQuery" inline label-width="88px"><el-form-item label="计划ID"><el-input-number v-model="paymentQuery.planId" /></el-form-item><el-form-item><el-button type="primary" @click="getPaymentList">搜索</el-button><el-button type="primary" @click="openPayment">新增</el-button></el-form-item></el-form>
        <el-table :data="paymentList"><el-table-column label="支付编号" prop="paymentCode" width="160" /><el-table-column label="计划ID" prop="planId" width="80" /><el-table-column label="项目" prop="projectName" min-width="150" /><el-table-column label="申请" prop="applyAmount" width="100" align="right" /><el-table-column label="实付" prop="paidAmount" width="100" align="right" /><el-table-column label="状态" prop="payStatus" width="100"><template #default="s"><dict-tag :options="invest_fund_pay_status" :value="s.row.payStatus" /></template></el-table-column><el-table-column label="操作" width="200"><template #default="s"><el-button v-if="s.row.payStatus==='0'" link type="success" @click="submitPayment(s.row)">提交</el-button><el-button v-if="s.row.payStatus==='2'" link type="primary" @click="payPayment(s.row)">支付</el-button><el-button v-if="s.row.payStatus==='3'" link type="warning" @click="writeOffPayment(s.row)">核销</el-button></template></el-table-column></el-table>
      </el-tab-pane>

      <el-tab-pane label="校验日志" name="check"><el-table :data="checkList"><el-table-column label="计划ID" prop="planId" /><el-table-column label="项目ID" prop="projectId" /><el-table-column label="结果" prop="checkResult"><template #default="s"><dict-tag :options="invest_fund_check_result" :value="s.row.checkResult" /></template></el-table-column><el-table-column label="时间" prop="createTime" /></el-table></el-tab-pane>
    </el-tabs>

    <el-dialog title="资金来源" v-model="sourceOpen" width="600px"><el-form :model="sourceForm" label-width="100px"><el-form-item label="编号"><el-input v-model="sourceForm.sourceCode" /></el-form-item><el-form-item label="名称"><el-input v-model="sourceForm.sourceName" /></el-form-item><el-form-item label="类型"><el-select v-model="sourceForm.sourceType"><el-option v-for="d in invest_fund_source_type" :key="d.value" :label="d.label" :value="d.value" /></el-select></el-form-item><el-form-item label="出资主体"><el-input v-model="sourceForm.subjectName" /></el-form-item></el-form><template #footer><el-button type="primary" @click="saveSource">保存</el-button></template></el-dialog>
    <el-dialog title="配套计划" v-model="planOpen" width="700px"><el-form :model="planForm" label-width="110px"><el-form-item label="项目ID"><el-input-number v-model="planForm.projectId" /></el-form-item><el-form-item label="项目名称"><el-input v-model="planForm.projectName" /></el-form-item><el-form-item label="预算金额"><el-input-number v-model="planForm.budgetAmount" :precision="2" :min="0" /></el-form-item></el-form><template #footer><el-button type="primary" @click="savePlan">保存</el-button></template></el-dialog>
    <el-dialog title="配套明细" v-model="itemOpen" width="820px"><el-button type="primary" @click="addItem">添加来源</el-button><el-table :data="itemList" border><el-table-column label="来源ID" prop="sourceId"><template #default="s"><el-input-number v-model="s.row.sourceId" /></template></el-table-column><el-table-column label="来源名称" prop="sourceName" /><el-table-column label="计划金额"><template #default="s"><el-input-number v-model="s.row.plannedAmount" :precision="2" :min="0" /></template></el-table-column><el-table-column label="计划到账日"><template #default="s"><el-date-picker v-model="s.row.expectArrivalDate" value-format="YYYY-MM-DD" /></template></el-table-column><el-table-column label="操作"><template #default="s"><el-button link type="danger" @click="itemList.splice(s.$index,1)">删除</el-button></template></el-table-column></el-table><template #footer><el-button type="primary" @click="saveItems">保存</el-button></template></el-dialog>
    <el-dialog title="到账登记" v-model="arrivalOpen" width="640px"><el-form :model="arrivalForm" label-width="100px"><el-form-item label="计划ID"><el-input-number v-model="arrivalForm.planId" /></el-form-item><el-form-item label="明细ID"><el-input-number v-model="arrivalForm.itemId" /></el-form-item><el-form-item label="来源ID"><el-input-number v-model="arrivalForm.sourceId" /></el-form-item><el-form-item label="到账金额"><el-input-number v-model="arrivalForm.arrivedAmount" :precision="2" /></el-form-item><el-form-item label="到账日期"><el-date-picker v-model="arrivalForm.arrivedDate" value-format="YYYY-MM-DD" /></el-form-item><el-form-item label="凭证号"><el-input v-model="arrivalForm.voucherNo" /></el-form-item></el-form><template #footer><el-button type="primary" @click="saveArrival">保存</el-button></template></el-dialog>
    <el-dialog title="支付申请" v-model="paymentOpen" width="700px"><el-form :model="paymentForm" label-width="110px"><el-form-item label="计划ID"><el-input-number v-model="paymentForm.planId" /></el-form-item><el-form-item label="申请金额"><el-input-number v-model="paymentForm.applyAmount" :precision="2" /></el-form-item><el-form-item label="收款方"><el-input v-model="paymentForm.payeeName" /></el-form-item><el-form-item label="用途"><el-input v-model="paymentForm.purpose" /></el-form-item><el-form-item label="拆分明细ID"><el-input-number v-model="splitForm.itemId" /></el-form-item><el-form-item label="资金来源ID"><el-input-number v-model="splitForm.sourceId" /></el-form-item></el-form><template #footer><el-button type="primary" @click="savePayment">保存</el-button></template></el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listFundSource, addFundSource } from '@/api/plan/fund/source'
import { listFundPlan, addFundPlan, listFundPlanItems, saveFundPlanItems, validateFundPlan, submitFundPlan } from '@/api/plan/fund/plan'
import { listFundArrival, addFundArrival, voidFundArrival, verifyFundArrival } from '@/api/plan/fund/arrival'
import { listFundPayment, addFundPayment, submitFundPayment, payFundPayment, writeOffFundPayment } from '@/api/plan/fund/payment'
import { listFundCheck } from '@/api/plan/fund/check'

defineOptions({ name: 'InvestFund' })
const { invest_fund_source_type, invest_fund_source_status, invest_fund_plan_status, invest_fund_arrival_status, invest_fund_pay_status, invest_fund_check_result } = useDict('invest_fund_source_type','invest_fund_source_status','invest_fund_plan_status','invest_fund_arrival_status','invest_fund_pay_status','invest_fund_check_result')
const activeTab=ref('source')
const sourceLoading=ref(false), planLoading=ref(false), sourceOpen=ref(false), planOpen=ref(false), itemOpen=ref(false), arrivalOpen=ref(false), paymentOpen=ref(false)
const sourceList=ref<any[]>([]), planList=ref<any[]>([]), checkList=ref<any[]>([]), itemList=ref<any[]>([]), arrivalList=ref<any[]>([]), paymentList=ref<any[]>([])
const sourceQuery=reactive<any>({pageNum:1,pageSize:10}), planQuery=reactive<any>({pageNum:1,pageSize:10}), arrivalQuery=reactive<any>({pageNum:1,pageSize:10}), paymentQuery=reactive<any>({pageNum:1,pageSize:10})
const sourceForm=reactive<any>({}), planForm=reactive<any>({}), arrivalForm=reactive<any>({}), paymentForm=reactive<any>({}), splitForm=reactive<any>({}), currentPlan=ref<any>(null)
function getSourceList(){sourceLoading.value=true;listFundSource(sourceQuery).then((r:any)=>{sourceList.value=r.rows||[];sourceLoading.value=false})}
function getPlanList(){planLoading.value=true;listFundPlan(planQuery).then((r:any)=>{planList.value=r.rows||[];planLoading.value=false})}
function getCheckList(){listFundCheck({pageNum:1,pageSize:20}).then((r:any)=>{checkList.value=r.rows||[]})}
function getArrivalList(){listFundArrival(arrivalQuery).then((r:any)=>{arrivalList.value=r.rows||[]})}
function getPaymentList(){listFundPayment(paymentQuery).then((r:any)=>{paymentList.value=r.rows||[]})}
function openSource(){Object.keys(sourceForm).forEach(k=>delete sourceForm[k]);sourceOpen.value=true}
function saveSource(){addFundSource(sourceForm).then(()=>{ElMessage.success('保存成功');sourceOpen.value=false;getSourceList()})}
function openPlan(){Object.keys(planForm).forEach(k=>delete planForm[k]);planOpen.value=true}
function savePlan(){addFundPlan(planForm).then(()=>{ElMessage.success('保存成功');planOpen.value=false;getPlanList()})}
function openItems(row:any){currentPlan.value=row;listFundPlanItems(row.planId).then((r:any)=>{itemList.value=r.data||[];itemOpen.value=true})}
function addItem(){itemList.value.push({sourceId:undefined,plannedAmount:0,arrivedAmount:0,paidAmount:0})}
function saveItems(){saveFundPlanItems(currentPlan.value.planId,itemList.value).then(()=>{ElMessage.success('保存成功');itemOpen.value=false;getPlanList()})}
function validatePlan(row:any){validateFundPlan(row.planId).then(()=>{ElMessage.success('校验完成');getPlanList();getCheckList()})}
function submitPlan(row:any){submitFundPlan(row.planId).then(()=>{ElMessage.success('提交成功');getPlanList()})}
const router=useRouter();function handleMatching(row:any){router.push({path:'/plan/fund/matching',query:{projectName:row.projectName}})}
function openArrival(){Object.keys(arrivalForm).forEach(k=>delete arrivalForm[k]);arrivalOpen.value=true}
function saveArrival(){addFundArrival(arrivalForm).then(()=>{ElMessage.success('保存成功');arrivalOpen.value=false;getArrivalList();getPlanList()})}
function voidArrival(row:any){voidFundArrival(row.arrivalId).then(()=>{ElMessage.success('冲销成功');getArrivalList();getPlanList()})}
function verifyArrival(row:any){verifyFundArrival(row.arrivalId).then(()=>{ElMessage.success('核验成功');getArrivalList();getPlanList()})}
function openPayment(){Object.keys(paymentForm).forEach(k=>delete paymentForm[k]);Object.keys(splitForm).forEach(k=>delete splitForm[k]);paymentOpen.value=true}
function savePayment(){paymentForm.splitList=[{itemId:splitForm.itemId,sourceId:splitForm.sourceId,splitAmount:paymentForm.applyAmount}];addFundPayment(paymentForm).then(()=>{ElMessage.success('保存成功');paymentOpen.value=false;getPaymentList()})}
function submitPayment(row:any){submitFundPayment(row.paymentId).then(()=>{ElMessage.success('提交成功');getPaymentList()})}
function payPayment(row:any){payFundPayment(row.paymentId).then(()=>{ElMessage.success('支付成功');getPaymentList();getPlanList()})}
function writeOffPayment(row:any){writeOffFundPayment(row.paymentId).then(()=>{ElMessage.success('核销成功');getPaymentList()})}
onMounted(()=>{getSourceList();getPlanList();getCheckList();getArrivalList();getPaymentList()})
</script>
