<template>
  <div class="tab-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="指标名称" prop="indicatorName">
        <el-input v-model="queryParams.indicatorName" placeholder="请输入指标名称" clearable style="width: 220px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="指标类型" prop="indicatorType">
        <el-select v-model="queryParams.indicatorType" placeholder="请选择类型" clearable style="width: 160px">
          <el-option v-for="dict in invest_benefit_indicator_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 140px">
          <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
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
      <el-table-column label="指标编号" prop="indicatorCode" width="140" align="center" />
      <el-table-column label="指标名称" prop="indicatorName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="指标类型" prop="indicatorType" width="120" align="center">
        <template #default="scope">
          <dict-tag :options="invest_benefit_indicator_type" :value="scope.row.indicatorType" />
        </template>
      </el-table-column>
      <el-table-column label="单位" prop="unit" width="100" align="center" />
      <el-table-column label="标准值" prop="standardValue" width="120" align="center" />
      <el-table-column label="权重" prop="weight" width="100" align="center">
        <template #default="scope">{{ scope.row.weight }}%</template>
      </el-table-column>
      <el-table-column label="状态" prop="status" width="100" align="center">
        <template #default="scope">
          <dict-tag :options="sys_normal_disable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="公式说明" prop="formula" min-width="200" align="center" show-overflow-tooltip />
      <el-table-column label="创建时间" prop="createTime" width="160" align="center" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="指标编号" prop="indicatorCode">
          <el-input v-model="form.indicatorCode" placeholder="请输入指标编号" />
        </el-form-item>
        <el-form-item label="指标名称" prop="indicatorName">
          <el-input v-model="form.indicatorName" placeholder="请输入指标名称" />
        </el-form-item>
        <el-form-item label="指标类型" prop="indicatorType">
          <el-select v-model="form.indicatorType" placeholder="请选择类型" style="width: 100%">
            <el-option v-for="dict in invest_benefit_indicator_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="标准值" prop="standardValue">
          <el-input-number v-model="form.standardValue" :precision="2" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="权重(%)" prop="weight">
          <el-input-number v-model="form.weight" :precision="2" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="公式说明" prop="formula">
          <el-input v-model="form.formula" type="textarea" placeholder="请输入公式说明" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="0">正常</el-radio>
            <el-radio label="1">停用</el-radio>
          </el-radio-group>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listIndicator, getIndicator, addIndicator, updateIndicator, delIndicator } from '@/api/invest/benefit/indicator'

defineOptions({ name: 'IndicatorTab' })

const { proxy } = getCurrentInstance() as any
const { invest_benefit_indicator_type, sys_normal_disable } = useDict('invest_benefit_indicator_type', 'sys_normal_disable')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const open = ref(false)
const title = ref('')

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  indicatorName: undefined,
  indicatorType: undefined,
  status: undefined
})

const form = reactive<any>({})

const rules = {
  indicatorCode: [{ required: true, message: '指标编号不能为空', trigger: 'blur' }],
  indicatorName: [{ required: true, message: '指标名称不能为空', trigger: 'blur' }],
  indicatorType: [{ required: true, message: '请选择指标类型', trigger: 'change' }],
  unit: [{ required: true, message: '单位不能为空', trigger: 'blur' }],
  weight: [{ required: true, message: '权重不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

function reset() {
  Object.keys(form).forEach(key => delete form[key])
  Object.assign(form, {
    indicatorId: undefined,
    indicatorCode: '',
    indicatorName: '',
    indicatorType: undefined,
    unit: '',
    formula: '',
    standardValue: 0,
    weight: 0,
    status: '0',
    remark: ''
  })
  proxy?.resetForm?.('formRef')
}

function getList() {
  loading.value = true
  listIndicator(queryParams).then((res: any) => {
    list.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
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
  ids.value = selection.map(item => item.indicatorId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  reset()
  title.value = '新增效益指标'
  open.value = true
}

function handleUpdate(row?: any) {
  reset()
  const id = row?.indicatorId || ids.value[0]
  getIndicator(id).then((res: any) => {
    Object.assign(form, res.data)
    title.value = '修改效益指标'
    open.value = true
  })
}

function submitForm() {
  proxy.$refs.formRef.validate((valid: boolean) => {
    if (!valid) return
    const request = form.indicatorId ? updateIndicator : addIndicator
    request(form).then(() => {
      ElMessage.success(form.indicatorId ? '修改成功' : '新增成功')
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
  const deleteIds = row?.indicatorId ? [row.indicatorId] : ids.value
  ElMessageBox.confirm(`是否确认删除选中的效益指标？`, '系统提示', { type: 'warning' })
    .then(() => delIndicator(deleteIds))
    .then(() => {
      ElMessage.success('删除成功')
      getList()
    })
}

onMounted(() => {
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
