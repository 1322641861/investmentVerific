<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="方案名称" prop="schemeName">
        <el-input v-model="queryParams.schemeName" placeholder="请输入方案名称" clearable style="width: 220px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="方案类型" prop="schemeType">
        <el-select v-model="queryParams.schemeType" placeholder="请选择方案类型" clearable style="width: 180px">
          <el-option v-for="dict in plan_scheme_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="规划年度" prop="planYear">
        <el-date-picker v-model="queryParams.planYear" type="year" value-format="YYYY" placeholder="请选择年度" style="width: 160px" />
      </el-form-item>
      <el-form-item label="方案状态" prop="schemeStatus">
        <el-select v-model="queryParams.schemeStatus" placeholder="请选择状态" clearable style="width: 160px">
          <el-option v-for="dict in plan_scheme_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['plan:scheme:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['plan:scheme:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['plan:scheme:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="schemeList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="方案编号" align="center" prop="schemeCode" min-width="130" />
      <el-table-column label="方案名称" align="center" prop="schemeName" min-width="180" show-overflow-tooltip />
      <el-table-column label="方案类型" align="center" prop="schemeType" width="130">
        <template #default="scope">
          <dict-tag :options="plan_scheme_type" :value="scope.row.schemeType" />
        </template>
      </el-table-column>
      <el-table-column label="年度" align="center" prop="planYear" width="90" />
      <el-table-column label="牵头部门" align="center" prop="leadDeptName" width="120" show-overflow-tooltip />
      <el-table-column label="负责人" align="center" prop="leaderName" width="100" />
      <el-table-column label="总投资额(万元)" align="center" prop="totalAmount" width="140" />
      <el-table-column label="状态" align="center" prop="schemeStatus" width="110">
        <template #default="scope">
          <dict-tag :options="plan_scheme_status" :value="scope.row.schemeStatus" />
        </template>
      </el-table-column>
      <el-table-column label="版本" align="center" prop="versionNo" width="80" />
      <el-table-column label="标签" align="center" min-width="150">
        <template #default="scope">
          <el-tag v-for="tag in scope.row.tagList || []" :key="tag.tagId" :color="tag.tagColor" effect="plain" class="mr4">
            {{ tag.tagName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="160" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="260" fixed="right">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['plan:scheme:edit']">修改</el-button>
          <el-button link type="success" icon="Promotion" :disabled="scope.row.schemeStatus !== '0' && scope.row.schemeStatus !== '3'" @click="handleSubmit(scope.row)" v-hasPermi="['plan:scheme:submit']">提交</el-button>
          <el-dropdown trigger="click">
            <el-button link type="primary">更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleVersion(scope.row)">版本管理</el-dropdown-item>
                <el-dropdown-item @click="handleTags(scope.row)">标签绑定</el-dropdown-item>
                <el-dropdown-item divided @click="handleDelete(scope.row)" v-hasPermi="['plan:scheme:remove']">删除</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="760px" append-to-body>
      <el-form ref="schemeRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="方案编号" prop="schemeCode">
              <el-input v-model="form.schemeCode" placeholder="请输入方案编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="方案名称" prop="schemeName">
              <el-input v-model="form.schemeName" placeholder="请输入方案名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="方案类型" prop="schemeType">
              <el-select v-model="form.schemeType" placeholder="请选择方案类型" style="width: 100%">
                <el-option v-for="dict in plan_scheme_type" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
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
            <el-form-item label="牵头部门" prop="leadDeptName">
              <el-input v-model="form.leadDeptName" placeholder="请输入牵头部门" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="leaderName">
              <el-input v-model="form.leaderName" placeholder="请输入负责人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="总投资额" prop="totalAmount">
              <el-input-number v-model="form.totalAmount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="方案状态" prop="schemeStatus">
              <el-select v-model="form.schemeStatus" placeholder="请选择方案状态" style="width: 100%">
                <el-option v-for="dict in plan_scheme_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="标签" prop="tagIds">
          <el-select v-model="form.tagIds" multiple placeholder="请选择标签" style="width: 100%">
            <el-option v-for="tag in tagOptionList" :key="tag.tagId" :label="tag.tagName" :value="tag.tagId" />
          </el-select>
        </el-form-item>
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

    <el-dialog title="规划方案详情" v-model="detailOpen" width="780px" append-to-body>
      <el-descriptions :column="2" border v-if="detailForm">
        <el-descriptions-item label="方案编号">{{ detailForm.schemeCode }}</el-descriptions-item>
        <el-descriptions-item label="方案名称">{{ detailForm.schemeName }}</el-descriptions-item>
        <el-descriptions-item label="方案类型"><dict-tag :options="plan_scheme_type" :value="detailForm.schemeType" /></el-descriptions-item>
        <el-descriptions-item label="年度">{{ detailForm.planYear }}</el-descriptions-item>
        <el-descriptions-item label="牵头部门">{{ detailForm.leadDeptName }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ detailForm.leaderName }}</el-descriptions-item>
        <el-descriptions-item label="总投资额">{{ detailForm.totalAmount }} 万元</el-descriptions-item>
        <el-descriptions-item label="状态"><dict-tag :options="plan_scheme_status" :value="detailForm.schemeStatus" /></el-descriptions-item>
        <el-descriptions-item label="版本">{{ detailForm.versionNo }}</el-descriptions-item>
        <el-descriptions-item label="附件">{{ detailForm.attachments }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailForm.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog title="版本管理" v-model="versionOpen" width="760px" append-to-body>
      <el-form :inline="true" class="mb8">
        <el-form-item label="变更说明">
          <el-input v-model="versionForm.changeLog" placeholder="请输入变更说明" style="width: 320px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Plus" @click="handleCreateVersion" v-hasPermi="['plan:scheme:edit']">创建版本</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="versionList" border>
        <el-table-column label="版本号" prop="versionNo" width="80" align="center" />
        <el-table-column label="当前版本" prop="isCurrent" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.isCurrent === '1' ? 'success' : 'info'">{{ scope.row.isCurrent === '1' ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="变更说明" prop="changeLog" show-overflow-tooltip />
        <el-table-column label="创建人" prop="createBy" width="100" align="center" />
        <el-table-column label="创建时间" prop="createTime" width="150" align="center" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleCompare(scope.row)">对比</el-button>
            <el-button v-if="scope.row.isCurrent !== '1'" link type="warning" @click="handleRollback(scope.row)">回滚</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog title="版本对比" v-model="diffOpen" width="700px" append-to-body>
      <el-table :data="diffList" v-loading="diffLoading" border max-height="400">
        <el-table-column label="字段" prop="field" width="180" />
        <el-table-column label="旧值" prop="oldValue" show-overflow-tooltip>
          <template #default="s"><span style="color:#F56C6C">{{ s.row.oldValue || '-' }}</span></template>
        </el-table-column>
        <el-table-column label="新值" prop="newValue" show-overflow-tooltip>
          <template #default="s"><span style="color:#67C23A">{{ s.row.newValue || '-' }}</span></template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog title="标签绑定" v-model="tagOpen" width="520px" append-to-body>
      <el-form label-width="90px">
        <el-form-item label="方案名称">{{ currentScheme?.schemeName }}</el-form-item>
        <el-form-item label="标签">
          <el-select v-model="selectedTagIds" multiple placeholder="请选择标签" style="width: 100%">
            <el-option v-for="tag in tagOptionList" :key="tag.tagId" :label="tag.tagName" :value="tag.tagId" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitTags">确 定</el-button>
          <el-button @click="tagOpen = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  listScheme, getScheme, addScheme, updateScheme, delScheme, submitScheme,
  listSchemeVersion, createSchemeVersion, compareSchemeVersion, rollbackSchemeVersion,
  tagOptions, bindSchemeTags
} from '@/api/plan/scheme'

defineOptions({ name: 'PlanScheme' })

const { proxy } = getCurrentInstance() as any
const { plan_scheme_type, plan_scheme_status } = useDict('plan_scheme_type', 'plan_scheme_status')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const schemeList = ref<any[]>([])
const open = ref(false)
const detailOpen = ref(false)
const versionOpen = ref(false)
const tagOpen = ref(false)
const diffOpen = ref(false)
const diffLoading = ref(false)
const diffList = ref<any[]>([])
const title = ref('')
const tagOptionList = ref<any[]>([])
const versionList = ref<any[]>([])
const currentScheme = ref<any>(null)
const selectedTagIds = ref<number[]>([])
const detailForm = ref<any>(null)

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  schemeName: undefined,
  schemeType: undefined,
  planYear: undefined,
  schemeStatus: undefined
})

const form = reactive<any>({})
const versionForm = reactive<any>({
  schemeId: undefined,
  changeLog: ''
})

const rules = {
  schemeCode: [{ required: true, message: '方案编号不能为空', trigger: 'blur' }],
  schemeName: [{ required: true, message: '方案名称不能为空', trigger: 'blur' }],
  schemeType: [{ required: true, message: '方案类型不能为空', trigger: 'change' }],
  planYear: [{ required: true, message: '规划年度不能为空', trigger: 'change' }]
}

function reset() {
  Object.keys(form).forEach(key => delete form[key])
  Object.assign(form, {
    schemeId: undefined,
    schemeCode: '',
    schemeName: '',
    schemeType: undefined,
    planYear: undefined,
    leadDeptId: undefined,
    leadDeptName: '',
    leaderId: undefined,
    leaderName: '',
    totalAmount: 0,
    schemeStatus: '0',
    versionNo: 1,
    attachments: '',
    remark: '',
    tagIds: []
  })
  proxy?.resetForm?.('schemeRef')
}

function getList() {
  loading.value = true
  listScheme(queryParams).then((res: any) => {
    schemeList.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
}

function loadTagOptions() {
  tagOptions().then((res: any) => {
    tagOptionList.value = res.data?.tags || []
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
  ids.value = selection.map(item => item.schemeId)
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  reset()
  title.value = '新增规划方案'
  open.value = true
}

function handleUpdate(row?: any) {
  reset()
  const schemeId = row?.schemeId || ids.value[0]
  getScheme(schemeId).then((res: any) => {
    Object.assign(form, res.data)
    form.tagIds = (res.data?.tagList || []).filter((tag: any) => tag.tagId).map((tag: any) => tag.tagId)
    title.value = '修改规划方案'
    open.value = true
  })
}

function handleView(row: any) {
  getScheme(row.schemeId).then((res: any) => {
    detailForm.value = res.data
    detailOpen.value = true
  })
}

function submitForm() {
  proxy.$refs.schemeRef.validate((valid: boolean) => {
    if (!valid) return
    const request = form.schemeId ? updateScheme : addScheme
    request(form).then(() => {
      ElMessage.success(form.schemeId ? '修改成功' : '新增成功')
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
  const schemeIds = row?.schemeId ? [row.schemeId] : ids.value
  ElMessageBox.confirm(`是否确认删除编号为 ${schemeIds.join(',')} 的规划方案？`, '系统提示', { type: 'warning' })
    .then(() => delScheme(schemeIds))
    .then(() => {
      ElMessage.success('删除成功')
      getList()
    })
}

function handleSubmit(row: any) {
  ElMessageBox.confirm(`是否确认提交方案“${row.schemeName}”审批？`, '系统提示', { type: 'warning' })
    .then(() => submitScheme(row.schemeId))
    .then(() => {
      ElMessage.success('提交成功')
      getList()
    })
}

function handleVersion(row: any) {
  currentScheme.value = row
  versionForm.schemeId = row.schemeId
  versionForm.changeLog = ''
  refreshVersionList(row.schemeId)
  versionOpen.value = true
}

function refreshVersionList(schemeId: number) {
  listSchemeVersion(schemeId).then((res: any) => {
    versionList.value = res.rows || []
  })
}

function handleCreateVersion() {
  if (!versionForm.schemeId) return
  createSchemeVersion(versionForm).then(() => {
    ElMessage.success('版本创建成功')
    versionForm.changeLog = ''
    refreshVersionList(versionForm.schemeId)
    getList()
  })
}

function handleCompare(row: any) {
  // 找到当前版本和所选版本对比
  const current = versionList.value.find((v: any) => v.isCurrent === '1')
  if (!current) { ElMessage.warning('没有当前版本可对比'); return }
  diffLoading.value = true; diffOpen.value = true
  compareSchemeVersion(row.versionId, current.versionId).then((res: any) => {
    diffList.value = res.data || []
  }).finally(() => { diffLoading.value = false })
}

function handleRollback(row: any) {
  ElMessageBox.confirm(`确认回滚到版本 ${row.versionNo}？当前数据将被覆盖。`, '系统提示', { type: 'warning' })
    .then(() => rollbackSchemeVersion(row.versionId))
    .then(() => { ElMessage.success('回滚成功'); versionOpen.value = false; getList() })
}

function handleTags(row: any) {
  currentScheme.value = row
  selectedTagIds.value = (row.tagList || []).filter((tag: any) => tag.tagId).map((tag: any) => tag.tagId)
  tagOpen.value = true
}

function submitTags() {
  if (!currentScheme.value) return
  bindSchemeTags(currentScheme.value.schemeId, selectedTagIds.value).then(() => {
    ElMessage.success('标签保存成功')
    tagOpen.value = false
    getList()
  })
}

onMounted(() => {
  loadTagOptions()
  getList()
})
</script>

<style scoped>
.mr4 {
  margin-right: 4px;
}
.mb8 {
  margin-bottom: 8px;
}
</style>
