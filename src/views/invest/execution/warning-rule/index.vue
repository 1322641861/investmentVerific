<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="规则名称" prop="ruleName">
        <el-input v-model="queryParams.ruleName" placeholder="请输入规则名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="预警类型" prop="warningType">
        <el-select v-model="queryParams.warningType" placeholder="请选择" clearable style="width: 160px">
          <el-option v-for="d in invest_progress_warning_type" :key="d.value" :label="d.label" :value="d.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="enabled">
        <el-select v-model="queryParams.enabled" placeholder="请选择" clearable style="width: 120px">
          <el-option label="启用" value="1" />
          <el-option label="禁用" value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['invest:execution:warning-rule:add']">新增</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="ruleList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="规则编码" prop="ruleCode" width="200" align="center" />
      <el-table-column label="规则名称" prop="ruleName" min-width="180" show-overflow-tooltip />
      <el-table-column label="预警类型" prop="warningType" width="140" align="center">
        <template #default="{ row }"><dict-tag :options="invest_progress_warning_type" :value="row.warningType" /></template>
      </el-table-column>
      <el-table-column label="级别" prop="warningLevel" width="100" align="center">
        <template #default="{ row }"><dict-tag :options="invest_progress_warning_level" :value="row.warningLevel" /></template>
      </el-table-column>
      <el-table-column label="阈值" prop="threshold" width="100" align="center">
        <template #default="{ row }">{{ row.threshold ?? '-' }}{{ row.threshold ? '%' : '' }}</template>
      </el-table-column>
      <el-table-column label="比较符" prop="operator" width="80" align="center">
        <template #default="{ row }">{{ operatorLabel(row.operator) }}</template>
      </el-table-column>
      <el-table-column label="状态" prop="enabled" width="100" align="center">
        <template #default="{ row }">
          <el-switch :model-value="row.enabled === '1'" @click="handleToggle(row)" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(row)" v-hasPermi="['invest:execution:warning-rule:edit']">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(row)" v-hasPermi="['invest:execution:warning-rule:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="规则编码" prop="ruleCode">
              <el-input v-model="form.ruleCode" placeholder="请输入规则编码" :disabled="!!form.ruleId" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规则名称" prop="ruleName">
              <el-input v-model="form.ruleName" placeholder="请输入规则名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="预警类型" prop="warningType">
              <el-select v-model="form.warningType" placeholder="请选择" style="width: 100%">
                <el-option v-for="d in invest_progress_warning_type" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预警级别" prop="warningLevel">
              <el-select v-model="form.warningLevel" placeholder="请选择" style="width: 100%">
                <el-option v-for="d in invest_progress_warning_level" :key="d.value" :label="d.label" :value="d.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="阈值(%)" prop="threshold">
              <el-input-number v-model="form.threshold" :min="0" :max="100" :precision="0" style="width: 100%" placeholder="无阈值可不填" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="比较符" prop="operator">
              <el-select v-model="form.operator" placeholder="请选择" clearable style="width: 100%">
                <el-option label="小于 (LT)" value="LT" />
                <el-option label="大于 (GT)" value="GT" />
                <el-option label="小于等于 (LTE)" value="LTE" />
                <el-option label="大于等于 (GTE)" value="GTE" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="open=false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listWarningRule, getWarningRule, addWarningRule, updateWarningRule, delWarningRule, toggleWarningRule } from '@/api/invest/execution/warning-rule'

defineOptions({ name: 'WarningRule' })

const { proxy } = getCurrentInstance() as any
const { invest_progress_warning_type, invest_progress_warning_level } = useDict('invest_progress_warning_type', 'invest_progress_warning_level')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const ruleList = ref<any[]>([])
const open = ref(false)
const title = ref('')

const queryParams = reactive<any>({ pageNum: 1, pageSize: 10, ruleName: undefined, warningType: undefined, enabled: undefined })
const form = reactive<any>({})

const rules = {
  ruleCode: [{ required: true, message: '规则编码不能为空', trigger: 'blur' }],
  ruleName: [{ required: true, message: '规则名称不能为空', trigger: 'blur' }],
  warningType: [{ required: true, message: '请选择预警类型', trigger: 'change' }],
  warningLevel: [{ required: true, message: '请选择预警级别', trigger: 'change' }]
}

function operatorLabel(op: string) {
  const map: any = { LT: '<', GT: '>', LTE: '≤', GTE: '≥' }
  return map[op] || op || '-'
}

function getList() {
  loading.value = true
  listWarningRule(queryParams).then((res: any) => {
    ruleList.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => { loading.value = false })
}

function handleQuery() { queryParams.pageNum = 1; getList() }
function resetQuery() { proxy?.resetForm?.('queryRef'); handleQuery() }

function handleSelectionChange(selection: any[]) {
  ids.value = selection.map((i: any) => i.ruleId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function reset() {
  Object.keys(form).forEach(k => delete form[k])
  Object.assign(form, { ruleId: undefined, ruleCode: '', ruleName: '', warningType: undefined, warningLevel: '2', threshold: undefined, operator: 'LT', enabled: '1', remark: '' })
  proxy?.resetForm?.('formRef')
}

function handleAdd() { reset(); title.value = '新增预警规则'; open.value = true }
function handleUpdate(row: any) {
  reset()
  getWarningRule(row.ruleId).then((res: any) => {
    Object.assign(form, res.data)
    title.value = '修改预警规则'
    open.value = true
  })
}

async function handleToggle(row: any) {
  const newVal = row.enabled === '1' ? '0' : '1'
  await toggleWarningRule(row.ruleId, newVal)
  ElMessage.success(newVal === '1' ? '已启用' : '已禁用')
  getList()
}

function submitForm() {
  proxy.$refs.formRef.validate((valid: boolean) => {
    if (!valid) return
    const request = form.ruleId ? updateWarningRule : addWarningRule
    request(form).then(() => {
      ElMessage.success(form.ruleId ? '修改成功' : '新增成功')
      open.value = false
      getList()
    })
  })
}

function handleDelete(row: any) {
  const delIds = row?.ruleId ? [row.ruleId] : ids.value
  ElMessageBox.confirm('是否确认删除选中规则？', '系统提示', { type: 'warning' })
    .then(() => delWarningRule(delIds))
    .then(() => { ElMessage.success('删除成功'); getList() })
}

onMounted(() => { getList() })
</script>
