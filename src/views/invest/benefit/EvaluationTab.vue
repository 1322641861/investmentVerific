<template>
  <div class="tab-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="项目名称" prop="projectName">
        <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable style="width: 220px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="evaluationStatus">
        <el-select v-model="queryParams.evaluationStatus" placeholder="请选择状态" clearable style="width: 140px">
          <el-option v-for="dict in invest_benefit_eval_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="list" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="评估编号" prop="evaluationCode" width="140" align="center" />
      <el-table-column label="项目名称" prop="projectName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="评估年度" prop="evaluationYear" width="100" align="center" />
      <el-table-column label="实际收入" prop="actualIncome" width="120" align="center" />
      <el-table-column label="实际利润" prop="actualProfit" width="120" align="center" />
      <el-table-column label="实际ROI(%)" prop="actualRoi" width="120" align="center" />
      <el-table-column label="实际回收期(月)" prop="actualPaybackPeriod" width="140" align="center" />
      <el-table-column label="实际评分" prop="actualScore" width="100" align="center" />
      <el-table-column label="状态" prop="evaluationStatus" width="100" align="center">
        <template #default="scope">
          <dict-tag :options="invest_benefit_eval_status" :value="scope.row.evaluationStatus" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="160" align="center" />
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="800px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评估编号" prop="evaluationCode">
              <el-input v-model="form.evaluationCode" placeholder="请输入评估编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目" prop="projectId">
              <el-select v-model="form.projectId" placeholder="请选择项目" style="width: 100%" @change="handleProjectChange">
                <el-option v-for="item in projectOptions" :key="item.projectId" :label="item.projectName" :value="item.projectId" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评估年度" prop="evaluationYear">
              <el-date-picker v-model="form.evaluationYear" type="year" value-format="YYYY" placeholder="请选择年度" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="evaluationStatus">
              <el-select v-model="form.evaluationStatus" placeholder="请选择" style="width: 100%">
                <el-option v-for="dict in invest_benefit_eval_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="实际收入" prop="actualIncome">
              <el-input-number v-model="form.actualIncome" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="实际利润" prop="actualProfit">
              <el-input-number v-model="form.actualProfit" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="实际ROI(%)" prop="actualRoi">
              <el-input-number v-model="form.actualRoi" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="实际回收期(月)" prop="actualPaybackPeriod">
              <el-input-number v-model="form.actualPaybackPeriod" :precision="1" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实际评分" prop="actualScore">
              <el-input-number v-model="form.actualScore" :precision="2" :min="0" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="偏差说明" prop="deviationNote">
          <el-input v-model="form.deviationNote" type="textarea" placeholder="请输入偏差说明" :rows="3" />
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

    <el-dialog title="评估详情" v-model="viewOpen" width="800px" append-to-body>
      <el-descriptions :column="2" border v-if="viewForm">
        <el-descriptions-item label="评估编号">{{ viewForm.evaluationCode }}</el-descriptions-item>
        <el-descriptions-item label="项目名称">{{ viewForm.projectName }}</el-descriptions-item>
        <el-descriptions-item label="评估年度">{{ viewForm.evaluationYear }}</el-descriptions-item>
        <el-descriptions-item label="状态"><dict-tag :options="invest_benefit_eval_status" :value="viewForm.evaluationStatus" /></el-descriptions-item>
        <el-descriptions-item label="实际收入">{{ viewForm.actualIncome }} 万元</el-descriptions-item>
        <el-descriptions-item label="实际利润">{{ viewForm.actualProfit }} 万元</el-descriptions-item>
        <el-descriptions-item label="实际ROI">{{ viewForm.actualRoi }}%</el-descriptions-item>
        <el-descriptions-item label="实际回收期">{{ viewForm.actualPaybackPeriod }} 月</el-descriptions-item>
        <el-descriptions-item label="实际评分">{{ viewForm.actualScore }} 分</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewForm.createTime }}</el-descriptions-item>
        <el-descriptions-item label="偏差说明" :span="2">{{ viewForm.deviationNote }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewForm.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listEvaluation, getEvaluation, addEvaluation, updateEvaluation, delEvaluation } from '@/api/invest/benefit/evaluation'
import { listProject } from '@/api/invest/project'

defineOptions({ name: 'EvaluationTab' })

const { proxy } = getCurrentInstance() as any
const { invest_benefit_eval_status } = useDict('invest_benefit_eval_status')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const projectOptions = ref<any[]>([])
const open = ref(false)
const viewOpen = ref(false)
const title = ref('')
const viewForm = ref<any>(null)

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  projectName: undefined,
  evaluationStatus: undefined
})

const form = reactive<any>({})

const rules = {
  evaluationCode: [{ required: true, message: '评估编号不能为空', trigger: 'blur' }],
  projectId: [{ required: true, message: '请选择项目', trigger: 'change' }],
  evaluationYear: [{ required: true, message: '请选择评估年度', trigger: 'change' }],
  evaluationStatus: [{ required: true, message: '请选择状态', trigger: 'change' }],
  actualIncome: [{ required: true, message: '实际收入不能为空', trigger: 'blur' }],
  actualProfit: [{ required: true, message: '实际利润不能为空', trigger: 'blur' }]
}

function reset() {
  Object.keys(form).forEach(key => delete form[key])
  Object.assign(form, {
    evaluationId: undefined,
    evaluationCode: '',
    projectId: undefined,
    projectName: '',
    evaluationYear: undefined,
    actualIncome: 0,
    actualProfit: 0,
    actualRoi: 0,
    actualPaybackPeriod: undefined,
    actualScore: 0,
    deviationNote: '',
    evaluationStatus: '0',
    remark: ''
  })
  proxy?.resetForm?.('formRef')
}

function getList() {
  loading.value = true
  listEvaluation(queryParams).then((res: any) => {
    list.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
}

function loadProjects() {
  listProject({ pageNum: 1, pageSize: 100 }).then((res: any) => {
    projectOptions.value = res.rows || []
  })
}

function handleProjectChange(projectId: number) {
  const project = projectOptions.value.find(item => item.projectId === projectId)
  if (project) {
    form.projectName = project.projectName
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
  ids.value = selection.map(item => item.evaluationId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  reset()
  title.value = '新增投后评估'
  open.value = true
}

function handleUpdate(row?: any) {
  reset()
  const id = row?.evaluationId || ids.value[0]
  getEvaluation(id).then((res: any) => {
    Object.assign(form, res.data)
    title.value = '修改投后评估'
    open.value = true
  })
}

function handleView(row: any) {
  getEvaluation(row.evaluationId).then((res: any) => {
    viewForm.value = res.data
    viewOpen.value = true
  })
}

function submitForm() {
  proxy.$refs.formRef.validate((valid: boolean) => {
    if (!valid) return
    const request = form.evaluationId ? updateEvaluation : addEvaluation
    request(form).then(() => {
      ElMessage.success(form.evaluationId ? '修改成功' : '新增成功')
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
  const deleteIds = row?.evaluationId ? [row.evaluationId] : ids.value
  ElMessageBox.confirm(`是否确认删除选中的投后评估？`, '系统提示', { type: 'warning' })
    .then(() => delEvaluation(deleteIds))
    .then(() => {
      ElMessage.success('删除成功')
      getList()
    })
}

onMounted(() => {
  loadProjects()
  getList()
})
</script>

<style scoped>
.tab-container {
  padding: 10px;
}
.mb8 {
  margin-bottom: 8px;
}
</style>
