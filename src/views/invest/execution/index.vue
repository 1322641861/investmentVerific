<template>
  <div class="app-container">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="总览" name="overview">
        <el-form inline><el-form-item label="项目ID"><el-input-number v-model="currentProjectId" /></el-form-item><el-form-item><el-button type="primary" @click="loadDeviation">查看偏差</el-button></el-form-item></el-form>
        <el-descriptions v-if="deviation" :column="2" border><el-descriptions-item label="实际进度">{{ deviation.actualProgress }}%</el-descriptions-item><el-descriptions-item label="期望进度">{{ deviation.expectedProgress }}%</el-descriptions-item><el-descriptions-item label="进度偏差">{{ deviation.progressDeviation }}%</el-descriptions-item><el-descriptions-item label="摘要">{{ deviation.summary }}</el-descriptions-item></el-descriptions>
      </el-tab-pane>
      <el-tab-pane label="里程碑" name="milestone">
        <el-form :model="milestoneQuery" inline><el-form-item label="项目ID"><el-input-number v-model="milestoneQuery.projectId" /></el-form-item><el-form-item><el-button type="primary" @click="getMilestones">查询</el-button><el-button type="primary" @click="openMilestone">新增</el-button></el-form-item></el-form>
        <el-table :data="milestoneList"><el-table-column label="项目" prop="projectName" width="140" /><el-table-column label="名称" prop="milestoneName" min-width="160" /><el-table-column label="阶段" prop="stageType" width="100"><template #default="s"><dict-tag :options="invest_milestone_stage" :value="s.row.stageType" /></template></el-table-column><el-table-column label="进度" prop="progressRate" width="80" align="center" /><el-table-column label="状态" prop="status" width="80"><template #default="s"><dict-tag :options="invest_milestone_status" :value="s.row.status" /></template></el-table-column><el-table-column label="验收" prop="acceptanceStatus" width="90" align="center"><template #default="s"><el-tag v-if="s.row.acceptanceStatus==='1'" type="success" size="small">已通过</el-tag><el-tag v-else-if="s.row.acceptanceStatus==='2'" type="danger" size="small">不通过</el-tag><el-tag v-else type="info" size="small">待验收</el-tag></template></el-table-column><el-table-column label="操作" width="280"><template #default="s"><el-button link type="primary" icon="Edit" @click="handleUpdateMilestone(s.row)">编辑</el-button><el-button link @click="completeMilestone(s.row.milestoneId)">完成</el-button><el-button v-if="s.row.status==='2'&&s.row.acceptanceStatus!=='1'" link type="success" @click="acceptMilestone(s.row)">验收</el-button><el-button v-if="s.row.status==='2'&&s.row.acceptanceStatus!=='2'" link type="danger" @click="rejectMilestone(s.row)">驳回</el-button></template></el-table-column></el-table>
      </el-tab-pane>
      <el-tab-pane label="进度上报" name="report">
        <el-form :model="reportQuery" inline><el-form-item label="项目ID"><el-input-number v-model="reportQuery.projectId" /></el-form-item><el-form-item><el-button type="primary" @click="getReports">查询</el-button><el-button type="primary" @click="openReport">新增</el-button></el-form-item></el-form>
        <el-table :data="reportList"><el-table-column label="编号" prop="reportCode" /><el-table-column label="项目" prop="projectName" /><el-table-column label="进度" prop="progressRate" /><el-table-column label="状态" prop="reportStatus"><template #default="s"><dict-tag :options="invest_progress_report_status" :value="s.row.reportStatus" /></template></el-table-column><el-table-column label="操作" width="280"><template #default="s"><el-button link type="primary" icon="Edit" @click="handleUpdateReport(s.row)">编辑</el-button><el-button link @click="submitReport(s.row.reportId)">提交</el-button><el-button link type="success" @click="reviewReport(s.row.reportId,{action:'2',opinion:'通过'})">通过</el-button><el-button link type="danger" @click="reviewReport(s.row.reportId,{action:'3',opinion:'驳回'})">驳回</el-button></template></el-table-column></el-table>
      </el-tab-pane>
      <el-tab-pane label="预警" name="warning"><el-button type="primary" @click="scanWarning(currentProjectId)">扫描预警</el-button><el-table :data="warningList"><el-table-column label="项目ID" prop="projectId" /><el-table-column label="类型" prop="warningType"><template #default="s"><dict-tag :options="invest_progress_warning_type" :value="s.row.warningType" /></template></el-table-column><el-table-column label="等级" prop="warningLevel"><template #default="s"><dict-tag :options="invest_progress_warning_level" :value="s.row.warningLevel" /></template></el-table-column><el-table-column label="消息" prop="warningMsg" /><el-table-column label="状态" prop="status"><template #default="s"><dict-tag :options="invest_progress_warning_status" :value="s.row.status" /></template></el-table-column><el-table-column label="操作"><template #default="s"><el-button link @click="resolveWarning(s.row.warningId,'已处理')">处理</el-button><el-button link @click="ignoreWarning(s.row.warningId,'忽略')">忽略</el-button></template></el-table-column></el-table></el-tab-pane>
    </el-tabs>
    <el-dialog :title="milestoneTitle" v-model="milestoneOpen" width="620px" :teleported="true" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="milestoneFormRef" :model="milestoneForm" :rules="milestoneRules" label-width="80px">
        <el-form-item label="项目ID" prop="projectId">
          <el-input-number v-model="milestoneForm.projectId" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="名称" prop="milestoneName">
          <el-input v-model="milestoneForm.milestoneName" placeholder="请输入里程碑名称" />
        </el-form-item>
        <el-form-item label="阶段" prop="stageType">
          <el-select v-model="milestoneForm.stageType" placeholder="请选择阶段" style="width:100%">
            <el-option v-for="d in invest_milestone_stage" :key="d.value" :label="d.label" :value="d.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="权重" prop="weight">
          <el-input-number v-model="milestoneForm.weight" :min="0" :max="100" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="saveMilestone">确 定</el-button>
        <el-button @click="milestoneOpen=false">取 消</el-button>
      </template>
    </el-dialog>
    <el-dialog :title="reportTitle" v-model="reportOpen" width="620px" :teleported="true" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="reportFormRef" :model="reportForm" :rules="reportRules" label-width="100px">
        <el-form-item label="项目ID" prop="projectId">
          <el-input-number v-model="reportForm.projectId" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="里程碑ID" prop="milestoneId">
          <el-input-number v-model="reportForm.milestoneId" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="进度(%)" prop="progressRate">
          <el-input-number v-model="reportForm.progressRate" :min="0" :max="100" style="width:100%" />
        </el-form-item>
        <el-form-item label="说明" prop="description">
          <el-input v-model="reportForm.description" type="textarea" :rows="3" placeholder="请输入进度说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="saveReport">确 定</el-button>
        <el-button @click="reportOpen=false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { listMilestone, getMilestone, addMilestone, updateMilestone, completeMilestone as completeMs, acceptMilestone as acceptMs, rejectMilestone as rejectMs } from '@/api/invest/execution/milestone'
import { listReport, getReport, addReport, updateReport, submitReport as submitRpt, reviewReport as reviewRpt } from '@/api/invest/execution/report'
import { listWarning, scanWarning as scanWarn, resolveWarning, ignoreWarning } from '@/api/invest/execution/warning'
import { getProjectDeviation } from '@/api/invest/execution/deviation'

defineOptions({ name: 'InvestExecution' })
const { invest_milestone_stage, invest_milestone_status, invest_progress_report_status, invest_progress_warning_type, invest_progress_warning_level, invest_progress_warning_status } = useDict('invest_milestone_stage','invest_milestone_status','invest_progress_report_status','invest_progress_warning_type','invest_progress_warning_level','invest_progress_warning_status')
const activeTab=ref('overview'), currentProjectId=ref<any>(undefined), deviation=ref<any>(null)
const milestoneList=ref<any[]>([]), reportList=ref<any[]>([]), warningList=ref<any[]>([])
const milestoneQuery=reactive<any>({pageNum:1,pageSize:10}), reportQuery=reactive<any>({pageNum:1,pageSize:10})
const milestoneOpen=ref(false), reportOpen=ref(false),
  milestoneForm=ref<any>({milestoneId:null,projectId:null,milestoneName:'',stageType:null,weight:null}),
  reportForm=ref<any>({reportId:null,projectId:null,milestoneId:null,progressRate:null,description:''})
const milestoneTitle=ref('新增里程碑'), reportTitle=ref('新增进度上报')
const milestoneEditId=ref<number|null>(null), reportEditId=ref<number|null>(null)
const milestoneFormRef=ref<FormInstance>()
const reportFormRef=ref<FormInstance>()
const milestoneRules:FormRules={
  projectId:[{required:true,message:'项目ID不能为空',trigger:'blur'}],
  milestoneName:[{required:true,message:'里程碑名称不能为空',trigger:'blur'}],
  stageType:[{required:true,message:'请选择阶段',trigger:'change'}],
  weight:[{required:true,message:'权重不能为空',trigger:'blur'}],
}
const reportRules:FormRules={
  projectId:[{required:true,message:'项目ID不能为空',trigger:'blur'}],
  milestoneId:[{required:true,message:'里程碑ID不能为空',trigger:'blur'}],
  progressRate:[{required:true,message:'进度不能为空',trigger:'blur'}],
  description:[{required:true,message:'说明不能为空',trigger:'blur'}],
}

function resetMilestoneForm(){const f=milestoneForm.value;Object.keys(f).forEach(k=>delete f[k]);Object.assign(f,{projectId:null,milestoneName:'',stageType:null,weight:null})}
function resetReportForm(){const f=reportForm.value;Object.keys(f).forEach(k=>delete f[k]);Object.assign(f,{projectId:null,milestoneId:null,progressRate:null,description:''})}
function loadDeviation(){ if(!currentProjectId.value)return; getProjectDeviation(currentProjectId.value).then((r:any)=>deviation.value=r.data) }
function getMilestones(){listMilestone(milestoneQuery).then((r:any)=>milestoneList.value=r.rows||[])}
function getReports(){listReport(reportQuery).then((r:any)=>reportList.value=r.rows||[])}
function getWarnings(){listWarning({pageNum:1,pageSize:20,projectId:currentProjectId.value}).then((r:any)=>warningList.value=r.rows||[])}
function openMilestone(){resetMilestoneForm();milestoneEditId.value=null;milestoneTitle.value='新增里程碑';milestoneOpen.value=true}
function handleUpdateMilestone(row:any){resetMilestoneForm();getMilestone(row.milestoneId).then((r:any)=>{Object.assign(milestoneForm.value,r.data);milestoneEditId.value=row.milestoneId;milestoneTitle.value='编辑里程碑';milestoneOpen.value=true})}
function saveMilestone(){milestoneFormRef.value?.validate((valid:boolean)=>{if(!valid)return;const req=milestoneEditId.value?updateMilestone(milestoneForm.value):addMilestone(milestoneForm.value);req.then(()=>{ElMessage.success('保存成功');milestoneOpen.value=false;getMilestones()})})}
function completeMilestone(id:number){completeMs(id).then(()=>{ElMessage.success('已完成');getMilestones()})}
function acceptMilestone(row:any){acceptMs(row.milestoneId,'验收通过').then(()=>{ElMessage.success('验收通过');getMilestones()})}
function rejectMilestone(row:any){rejectMs(row.milestoneId,'验收不通过').then(()=>{ElMessage.success('已驳回');getMilestones()})}
function openReport(){resetReportForm();reportEditId.value=null;reportTitle.value='新增进度上报';reportOpen.value=true}
function handleUpdateReport(row:any){resetReportForm();getReport(row.reportId).then((r:any)=>{Object.assign(reportForm.value,r.data);reportEditId.value=row.reportId;reportTitle.value='编辑进度上报';reportOpen.value=true})}
function saveReport(){reportFormRef.value?.validate((valid:boolean)=>{if(!valid)return;const req=reportEditId.value?updateReport(reportForm.value):addReport(reportForm.value);req.then(()=>{ElMessage.success('保存成功');reportOpen.value=false;getReports()})})}
function submitReport(id:number){submitRpt(id).then(()=>{ElMessage.success('提交成功');getReports()})}
function reviewReport(id:number,data:any){reviewRpt(id,data).then(()=>{ElMessage.success('审核完成');getReports();getMilestones()})}
function scanWarning(projectId:any){scanWarn(projectId).then(()=>{ElMessage.success('扫描完成');getWarnings()})}
onMounted(()=>{getMilestones();getReports();getWarnings()})
</script>
