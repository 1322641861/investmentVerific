<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="规划方案" prop="schemeId">
        <el-select v-model="queryParams.schemeId" placeholder="请选择规划方案" clearable filterable style="width: 220px">
          <el-option v-for="item in schemeOptions" :key="item.schemeId" :label="item.schemeName" :value="item.schemeId" />
        </el-select>
      </el-form-item>
      <el-form-item label="项目名称" prop="projectName">
        <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable style="width: 220px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="项目类型" prop="projectType">
        <el-select v-model="queryParams.projectType" placeholder="请选择项目类型" clearable style="width: 160px">
          <el-option v-for="dict in invest_project_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="项目状态" prop="projectStatus">
        <el-select v-model="queryParams.projectStatus" placeholder="请选择状态" clearable style="width: 160px">
          <el-option v-for="dict in invest_project_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="优先级" prop="priority">
        <el-select v-model="queryParams.priority" placeholder="请选择优先级" clearable style="width: 140px">
          <el-option v-for="dict in invest_priority" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['invest:project:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['invest:project:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['invest:project:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="projectList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="项目编号" prop="projectCode" width="140" align="center" />
      <el-table-column label="项目名称" prop="projectName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="所属规划" prop="schemeName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="项目类型" prop="projectType" width="120" align="center">
        <template #default="scope">
          <dict-tag :options="invest_project_type" :value="scope.row.projectType" />
        </template>
      </el-table-column>
      <el-table-column label="行业" prop="industry" width="110" align="center">
        <template #default="scope">
          <dict-tag :options="invest_industry" :value="scope.row.industry" />
        </template>
      </el-table-column>
      <el-table-column label="年度" prop="planYear" width="80" align="center" />
      <el-table-column label="拟投金额" prop="proposedAmount" width="110" align="center" />
      <el-table-column label="已投金额" prop="investedAmount" width="110" align="center" />
      <el-table-column label="项目进度" prop="progressRate" width="100" align="center">
        <template #default="scope">{{ scope.row.progressRate || 0 }}%</template>
      </el-table-column>
      <el-table-column label="优先级" prop="priority" width="90" align="center">
        <template #default="scope">
          <dict-tag :options="invest_priority" :value="scope.row.priority" />
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="projectStatus" width="110" align="center">
        <template #default="scope">
          <dict-tag :options="invest_project_status" :value="scope.row.projectStatus" />
        </template>
      </el-table-column>
      <el-table-column label="负责人" prop="leaderName" width="100" align="center" />
      <el-table-column label="创建时间" prop="createTime" width="160" align="center" />
      <el-table-column label="操作" width="310" align="center" fixed="right" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['invest:project:edit']">修改</el-button>
          <el-button link type="warning" icon="CircleCheck" @click="handleCompliance(scope.row)">合规</el-button>
          <el-dropdown trigger="click" @command="(c:string)=>handleTransition(scope.row,c)">
            <el-button link type="primary">状态<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
            <template #dropdown><el-dropdown-menu>
              <el-dropdown-item v-if="scope.row.projectStatus==='0'||scope.row.projectStatus==='3'" command="1">提交审批</el-dropdown-item>
              <el-dropdown-item v-if="scope.row.projectStatus==='2'" command="4">启动项目</el-dropdown-item>
              <el-dropdown-item v-if="scope.row.projectStatus==='4'" command="5">完成项目</el-dropdown-item>
              <el-dropdown-item v-if="scope.row.projectStatus==='4'" command="6">暂停项目</el-dropdown-item>
              <el-dropdown-item v-if="scope.row.projectStatus==='6'" command="4">恢复项目</el-dropdown-item>
              <el-dropdown-item v-if="scope.row.projectStatus==='3'" command="0">重新提报</el-dropdown-item>
            </el-dropdown-menu></template>
          </el-dropdown>
          <el-button link type="success" icon="Promotion" :disabled="scope.row.projectStatus !== '0' && scope.row.projectStatus !== '3'" @click="handleSubmit(scope.row)" v-hasPermi="['invest:project:submit']">提交</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['invest:project:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="820px" append-to-body>
      <el-form ref="projectRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="关联规划方案" prop="schemeId">
          <el-select v-model="form.schemeId" filterable clearable placeholder="请选择规划方案" style="width: 100%" @change="handleSchemeChange">
            <el-option v-for="item in schemeOptions" :key="item.schemeId" :label="item.schemeName" :value="item.schemeId" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目编号" prop="projectCode">
              <el-input v-model="form.projectCode" placeholder="请输入项目编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目类型" prop="projectType">
              <el-select v-model="form.projectType" placeholder="请选择项目类型" style="width: 100%">
                <el-option v-for="dict in invest_project_type" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投资行业" prop="industry">
              <el-select v-model="form.industry" placeholder="请选择投资行业" clearable style="width: 100%">
                <el-option v-for="dict in invest_industry" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="地区" prop="region">
              <el-input v-model="form.region" placeholder="请输入地区" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规划年度" prop="planYear">
              <el-date-picker v-model="form.planYear" type="year" value-format="YYYY" placeholder="请选择年度" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="拟投资金额" prop="proposedAmount">
              <el-input-number v-model="form.proposedAmount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="已投资金额" prop="investedAmount">
              <el-input-number v-model="form.investedAmount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="预算金额" prop="budgetAmount">
              <el-input-number v-model="form.budgetAmount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目进度(%)" prop="progressRate">
              <el-input-number v-model="form.progressRate" :precision="2" :min="0" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="form.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option v-for="dict in invest_priority" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目负责人" prop="leaderName">
              <el-input v-model="form.leaderName" placeholder="请输入负责人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="立项时间" prop="setupTime">
              <el-date-picker v-model="form.setupTime" type="date" value-format="YYYY-MM-DD" placeholder="请选择立项时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计退出时间" prop="expectedExitTime">
              <el-date-picker v-model="form.expectedExitTime" type="date" value-format="YYYY-MM-DD" placeholder="请选择预计退出时间" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="附件地址" prop="attachments">
          <el-input v-model="form.attachments" type="textarea" placeholder="请输入附件地址，多个用英文逗号分隔" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="项目详情" v-model="detailOpen" width="820px" append-to-body>
      <el-descriptions :column="2" border v-if="detailForm">
        <el-descriptions-item label="所属规划">{{ detailForm.schemeName }}</el-descriptions-item>
        <el-descriptions-item label="规划年度">{{ detailForm.planYear }}</el-descriptions-item>
        <el-descriptions-item label="项目编号">{{ detailForm.projectCode }}</el-descriptions-item>
        <el-descriptions-item label="项目名称">{{ detailForm.projectName }}</el-descriptions-item>
        <el-descriptions-item label="项目类型"><dict-tag :options="invest_project_type" :value="detailForm.projectType" /></el-descriptions-item>
        <el-descriptions-item label="行业"><dict-tag :options="invest_industry" :value="detailForm.industry" /></el-descriptions-item>
        <el-descriptions-item label="地区">{{ detailForm.region }}</el-descriptions-item>
        <el-descriptions-item label="拟投资金额">{{ detailForm.proposedAmount }} 万元</el-descriptions-item>
        <el-descriptions-item label="已投资金额">{{ detailForm.investedAmount }} 万元</el-descriptions-item>
        <el-descriptions-item label="项目进度">{{ detailForm.progressRate || 0 }}%</el-descriptions-item>
        <el-descriptions-item label="优先级"><dict-tag :options="invest_priority" :value="detailForm.priority" /></el-descriptions-item>
        <el-descriptions-item label="状态"><dict-tag :options="invest_project_status" :value="detailForm.projectStatus" /></el-descriptions-item>
        <el-descriptions-item label="负责人">{{ detailForm.leaderName }}</el-descriptions-item>
        <el-descriptions-item label="立项时间">{{ detailForm.setupTime }}</el-descriptions-item>
        <el-descriptions-item label="附件" :span="2">{{ detailForm.attachments }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailForm.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listProject, getProject, addProject, updateProject, delProject, submitProject, validateCompliance, transitionProjectStatus } from '@/api/invest/project'
import { listScheme } from '@/api/plan/scheme'

defineOptions({ name: 'InvestProject' })

const { proxy } = getCurrentInstance() as any
const { invest_project_type, invest_project_status, invest_priority, invest_industry } = useDict('invest_project_type', 'invest_project_status', 'invest_priority', 'invest_industry')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const projectList = ref<any[]>([])
const schemeOptions = ref<any[]>([])
const open = ref(false)
const detailOpen = ref(false)
const title = ref('')
const detailForm = ref<any>(null)

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  schemeId: undefined,
  projectName: undefined,
  projectType: undefined,
  projectStatus: undefined,
  priority: undefined
})

const form = reactive<any>({})

const rules = {
  projectCode: [{ required: true, message: '项目编号不能为空', trigger: 'blur' }],
  projectName: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  projectType: [{ required: true, message: '项目类型不能为空', trigger: 'change' }]
}

function reset() {
  Object.keys(form).forEach(key => delete form[key])
  Object.assign(form, {
    projectId: undefined,
    schemeId: undefined,
    schemeCode: '',
    schemeName: '',
    projectCode: '',
    projectName: '',
    projectType: undefined,
    industry: undefined,
    region: '',
    planYear: undefined,
    proposedAmount: 0,
    investedAmount: 0,
    budgetAmount: 0,
    progressRate: 0,
    benefitScore: undefined,
    priority: '2',
    attachments: '',
    projectStatus: '0',
    leaderName: '',
    setupTime: undefined,
    expectedExitTime: undefined,
    remark: ''
  })
  proxy?.resetForm?.('projectRef')
}

function getList() {
  loading.value = true
  listProject(queryParams).then((res: any) => {
    projectList.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
}

function loadSchemes(keyword?: string) {
  listScheme({ pageNum: 1, pageSize: 100, schemeName: keyword, schemeStatus: '2' }).then((res: any) => {
    schemeOptions.value = res.rows || []
  })
}

function handleSchemeChange(schemeId: number) {
  const scheme = schemeOptions.value.find(item => item.schemeId === schemeId)
  if (scheme) {
    form.schemeCode = scheme.schemeCode
    form.schemeName = scheme.schemeName
    form.planYear = scheme.planYear
  } else {
    form.schemeCode = ''
    form.schemeName = ''
  }
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  proxy?.resetForm?.('queryRef')
  handleQuery()
}

function handleSelectionChange(selection: any[]) {
  ids.value = selection.map(item => item.projectId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  reset()
  title.value = '新增投资项目'
  open.value = true
}

function handleUpdate(row?: any) {
  reset()
  const projectId = row?.projectId || ids.value[0]
  getProject(projectId).then((res: any) => {
    Object.assign(form, res.data)
    if (form.schemeId && !schemeOptions.value.some(item => item.schemeId === form.schemeId)) {
      schemeOptions.value.push({ schemeId: form.schemeId, schemeCode: form.schemeCode, schemeName: form.schemeName, planYear: form.planYear })
    }
    title.value = '修改投资项目'
    open.value = true
  })
}

function handleView(row: any) {
  getProject(row.projectId).then((res: any) => {
    detailForm.value = res.data
    detailOpen.value = true
  })
}

function submitForm() {
  proxy.$refs.projectRef.validate((valid: boolean) => {
    if (!valid) return
    const request = form.projectId ? updateProject : addProject
    request(form).then(() => {
      ElMessage.success(form.projectId ? '修改成功' : '新增成功')
      open.value = false
      getList()
    })
  })
}

function cancel() {
  open.value = false
  reset()
}

function handleDelete(row?: any) {
  const projectIds = row?.projectId ? [row.projectId] : ids.value
  ElMessageBox.confirm(`是否确认删除编号为 ${projectIds.join(',')} 的投资项目？`, '系统提示', { type: 'warning' })
    .then(() => delProject(projectIds))
    .then(() => {
      ElMessage.success('删除成功')
      getList()
    })
}

function handleTransition(row: any, target: string) {
  const labels: any = { '1':'提交审批','4':'启动项目','5':'完成项目','6':'暂停项目','0':'重新提报' }
  ElMessageBox.confirm(`确认${labels[target]||'变更状态'}？`, '系统提示', { type: 'warning' })
    .then(() => transitionProjectStatus(row.projectId, target))
    .then((r: any) => { ElMessage.success(r.data?.message || '操作成功'); getList() })
}

function handleSubmit(row: any) {
  ElMessageBox.confirm(`是否确认提交项目“${row.projectName}”审批？`, '系统提示', { type: 'warning' })
    .then(() => submitProject(row.projectId))
    .then(() => {
      ElMessage.success('提交成功')
      getList()
    })
}

onMounted(() => {
  loadSchemes()
  getList()
})
</script>

<style scoped>
.mb8 {
  margin-bottom: 8px;
}
</style>
