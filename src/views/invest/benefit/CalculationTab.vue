<template>
  <div class="tab-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="项目名称" prop="projectName">
        <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable style="width: 220px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="测算类型" prop="calcType">
        <el-select v-model="queryParams.calcType" placeholder="请选择类型" clearable style="width: 160px">
          <el-option v-for="dict in invest_benefit_calc_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="calcStatus">
        <el-select v-model="queryParams.calcStatus" placeholder="请选择状态" clearable style="width: 140px">
          <el-option v-for="dict in invest_benefit_calc_status" :key="dict.value" :label="dict.label" :value="dict.value" />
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
      <el-table-column label="测算编号" prop="calcCode" width="140" align="center" />
      <el-table-column label="项目名称" prop="projectName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="测算类型" prop="calcType" width="120" align="center">
        <template #default="scope">
          <dict-tag :options="invest_benefit_calc_type" :value="scope.row.calcType" />
        </template>
      </el-table-column>
      <el-table-column label="测算年度" prop="calcYear" width="100" align="center" />
      <el-table-column label="投资金额" prop="investAmount" width="120" align="center" />
      <el-table-column label="预期收入" prop="expectedIncome" width="120" align="center" />
      <el-table-column label="预期利润" prop="expectedProfit" width="120" align="center" />
      <el-table-column label="ROI(%)" prop="roi" width="100" align="center" />
      <el-table-column label="回收期(月)" prop="paybackPeriod" width="120" align="center" />
      <el-table-column label="效益评分" prop="benefitScore" width="100" align="center" />
      <el-table-column label="状态" prop="calcStatus" width="100" align="center">
        <template #default="scope">
          <dict-tag :options="invest_benefit_calc_status" :value="scope.row.calcStatus" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="160" align="center" />
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button link type="success" icon="Promotion" :disabled="scope.row.calcStatus !== '0' && scope.row.calcStatus !== '3'" @click="handleSubmit(scope.row)">提交审批</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="900px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="测算编号" prop="calcCode">
              <el-input v-model="form.calcCode" placeholder="请输入测算编号" />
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
            <el-form-item label="测算类型" prop="calcType">
              <el-select v-model="form.calcType" placeholder="请选择类型" style="width: 100%">
                <el-option v-for="dict in invest_benefit_calc_type" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="测算年度" prop="calcYear">
              <el-date-picker v-model="form.calcYear" type="year" value-format="YYYY" placeholder="请选择年度" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="投资金额" prop="investAmount">
              <el-input-number v-model="form.investAmount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预期收入" prop="expectedIncome">
              <el-input-number v-model="form.expectedIncome" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预期利润" prop="expectedProfit">
              <el-input-number v-model="form.expectedProfit" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="ROI(%)" prop="roi">
              <el-input-number v-model="form.roi" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="回收期(月)" prop="paybackPeriod">
              <el-input-number v-model="form.paybackPeriod" :precision="1" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="效益评分" prop="benefitScore">
              <el-input-number v-model="form.benefitScore" :precision="2" :min="0" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="测算明细" prop="items">
          <el-table :data="form.items" border style="width: 100%">
            <el-table-column label="指标" prop="indicatorName" min-width="150">
              <template #default="scope">
                <el-select v-model="scope.row.indicatorId" placeholder="请选择" style="width: 100%" @change="handleIndicatorChange(scope.row)">
                  <el-option v-for="item in indicatorOptions" :key="item.indicatorId" :label="item.indicatorName" :value="item.indicatorId" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="指标值" prop="indicatorValue" width="150">
              <template #default="scope">
                <el-input-number v-model="scope.row.indicatorValue" :precision="2" :min="0" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="权重(%)" prop="weight" width="120">
              <template #default="scope">{{ scope.row.weight }}</template>
            </el-table-column>
            <el-table-column label="得分" prop="score" width="120">
              <template #default="scope">
                <el-input-number v-model="scope.row.score" :precision="2" :min="0" :max="100" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="加权得分" prop="weightedScore" width="120">
              <template #default="scope">{{ scope.row.weightedScore }}</template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="scope">
                <el-button link type="danger" @click="removeItem(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" link style="margin-top: 10px" @click="addItem">+ 添加指标</el-button>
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

    <el-dialog title="测算详情" v-model="viewOpen" width="900px" append-to-body>
      <el-descriptions :column="2" border v-if="viewForm">
        <el-descriptions-item label="测算编号">{{ viewForm.calcCode }}</el-descriptions-item>
        <el-descriptions-item label="项目名称">{{ viewForm.projectName }}</el-descriptions-item>
        <el-descriptions-item label="测算类型"><dict-tag :options="invest_benefit_calc_type" :value="viewForm.calcType" /></el-descriptions-item>
        <el-descriptions-item label="测算年度">{{ viewForm.calcYear }}</el-descriptions-item>
        <el-descriptions-item label="投资金额">{{ viewForm.investAmount }} 万元</el-descriptions-item>
        <el-descriptions-item label="预期收入">{{ viewForm.expectedIncome }} 万元</el-descriptions-item>
        <el-descriptions-item label="预期利润">{{ viewForm.expectedProfit }} 万元</el-descriptions-item>
        <el-descriptions-item label="ROI">{{ viewForm.roi }}%</el-descriptions-item>
        <el-descriptions-item label="回收期">{{ viewForm.paybackPeriod }} 月</el-descriptions-item>
        <el-descriptions-item label="效益评分">{{ viewForm.benefitScore }} 分</el-descriptions-item>
        <el-descriptions-item label="状态"><dict-tag :options="invest_benefit_calc_status" :value="viewForm.calcStatus" /></el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewForm.createTime }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewForm.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listCalculation, getCalculation, addCalculation, updateCalculation, delCalculation, submitCalculation } from '@/api/invest/benefit/calculation'
import { listProject } from '@/api/invest/project'
import { listIndicator } from '@/api/invest/benefit/indicator'

defineOptions({ name: 'CalculationTab' })

const { proxy } = getCurrentInstance() as any
const { invest_benefit_calc_type, invest_benefit_calc_status } = useDict('invest_benefit_calc_type', 'invest_benefit_calc_status')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const projectOptions = ref<any[]>([])
const indicatorOptions = ref<any[]>([])
const open = ref(false)
const viewOpen = ref(false)
const title = ref('')
const viewForm = ref<any>(null)

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  projectName: undefined,
  calcType: undefined,
  calcStatus: undefined
})

const form = reactive<any>({
  items: []
})

const rules = {
  calcCode: [{ required: true, message: '测算编号不能为空', trigger: 'blur' }],
  projectId: [{ required: true, message: '请选择项目', trigger: 'change' }],
  calcType: [{ required: true, message: '请选择测算类型', trigger: 'change' }],
  calcYear: [{ required: true, message: '请选择测算年度', trigger: 'change' }],
  investAmount: [{ required: true, message: '投资金额不能为空', trigger: 'blur' }],
  expectedIncome: [{ required: true, message: '预期收入不能为空', trigger: 'blur' }],
  expectedProfit: [{ required: true, message: '预期利润不能为空', trigger: 'blur' }]
}

function reset() {
  Object.keys(form).forEach(key => delete form[key])
  Object.assign(form, {
    calcId: undefined,
    calcCode: '',
    projectId: undefined,
    projectCode: '',
    projectName: '',
    calcType: '1',
    calcYear: undefined,
    investAmount: 0,
    expectedIncome: 0,
    expectedProfit: 0,
    roi: 0,
    paybackPeriod: undefined,
    benefitScore: 0,
    calcStatus: '0',
    items: [],
    remark: ''
  })
  proxy?.resetForm?.('formRef')
}

function getList() {
  loading.value = true
  listCalculation(queryParams).then((res: any) => {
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

function loadIndicators() {
  listIndicator({ pageNum: 1, pageSize: 100, status: '0' }).then((res: any) => {
    indicatorOptions.value = res.rows || []
  })
}

function handleProjectChange(projectId: number) {
  const project = projectOptions.value.find(item => item.projectId === projectId)
  if (project) {
    form.projectCode = project.projectCode
    form.projectName = project.projectName
  }
}

function handleIndicatorChange(item: any) {
  const indicator = indicatorOptions.value.find(i => i.indicatorId === item.indicatorId)
  if (indicator) {
    item.indicatorCode = indicator.indicatorCode
    item.indicatorName = indicator.indicatorName
    item.weight = indicator.weight
  }
}

function addItem() {
  form.items.push({
    itemId: undefined,
    indicatorId: undefined,
    indicatorCode: '',
    indicatorName: '',
    indicatorValue: 0,
    weight: 0,
    score: 0,
    weightedScore: 0,
    remark: ''
  })
}

function removeItem(index: number) {
  form.items.splice(index, 1)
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
  ids.value = selection.map(item => item.calcId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  reset()
  title.value = '新增效益测算'
  open.value = true
}

function handleUpdate(row?: any) {
  reset()
  const id = row?.calcId || ids.value[0]
  getCalculation(id).then((res: any) => {
    Object.assign(form, res.data)
    if (!form.items) form.items = []
    title.value = '修改效益测算'
    open.value = true
  })
}

function handleView(row: any) {
  getCalculation(row.calcId).then((res: any) => {
    viewForm.value = res.data
    viewOpen.value = true
  })
}

function submitForm() {
  proxy.$refs.formRef.validate((valid: boolean) => {
    if (!valid) return
    const request = form.calcId ? updateCalculation : addCalculation
    request(form).then(() => {
      ElMessage.success(form.calcId ? '修改成功' : '新增成功')
      open.value = false
      getList()
    })
  })
}

function cancel() {
  open.value = false
  reset()
}

function handleSubmit(row: any) {
  ElMessageBox.confirm(`是否确认提交测算"${row.calcCode}"审批？`, '系统提示', { type: 'warning' })
    .then(() => submitCalculation(row.calcId))
    .then(() => {
      ElMessage.success('提交审批成功')
      getList()
    })
}

function handleDelete(row?: any) {
  const deleteIds = row?.calcId ? [row.calcId] : ids.value
  ElMessageBox.confirm(`是否确认删除选中的效益测算？`, '系统提示', { type: 'warning' })
    .then(() => delCalculation(deleteIds))
    .then(() => {
      ElMessage.success('删除成功')
      getList()
    })
}

onMounted(() => {
  loadProjects()
  loadIndicators()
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
