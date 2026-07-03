<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="规划方案" prop="schemeId">
        <el-select v-model="queryParams.schemeId" placeholder="请选择规划方案" clearable filterable style="width: 220px">
          <el-option v-for="item in schemeOptions" :key="item.schemeId" :label="item.schemeName" :value="item.schemeId" />
        </el-select>
      </el-form-item>
      <el-form-item label="预算状态" prop="budgetStatus">
        <el-select v-model="queryParams.budgetStatus" placeholder="请选择状态" clearable style="width: 160px">
          <el-option v-for="dict in invest_budget_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="规划年度" prop="planYear">
        <el-date-picker v-model="queryParams.planYear" type="year" value-format="YYYY" placeholder="请选择年度" style="width: 150px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5"><el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['plan:budget:add']">新增</el-button></el-col>
      <el-col :span="1.5"><el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['plan:budget:edit']">修改</el-button></el-col>
      <el-col :span="1.5"><el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['plan:budget:remove']">删除</el-button></el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="budgetList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="预算编号" prop="budgetCode" width="170" align="center" />
      <el-table-column label="预算名称" prop="budgetName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="规划方案" prop="schemeName" min-width="180" align="center" show-overflow-tooltip />
      <el-table-column label="年度" prop="planYear" width="80" align="center" />
      <el-table-column label="总预算" prop="totalBudget" width="110" align="center" />
      <el-table-column label="已分配" prop="allocatedAmount" width="110" align="center" />
      <el-table-column label="剩余" prop="remainingAmount" width="110" align="center" />
      <el-table-column label="状态" prop="budgetStatus" width="110" align="center">
        <template #default="scope"><dict-tag :options="invest_budget_status" :value="scope.row.budgetStatus" /></template>
      </el-table-column>
      <el-table-column label="校验" prop="lastCheckStatus" width="100" align="center">
        <template #default="scope"><dict-tag :options="invest_budget_check_result" :value="scope.row.lastCheckStatus" /></template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="160" align="center" />
      <el-table-column label="操作" width="320" align="center" fixed="right">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['plan:budget:edit']">修改</el-button>
          <el-dropdown trigger="click">
            <el-button link type="primary">更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleItems(scope.row)">分配</el-dropdown-item>
                <el-dropdown-item @click="handleValidate(scope.row)">校验</el-dropdown-item>
                <el-dropdown-item @click="handleDeviation(scope.row)">偏差分析</el-dropdown-item>
                <el-dropdown-item divided @click="handleDelete(scope.row)" v-hasPermi="['plan:budget:remove']">删除</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button link type="success" icon="Promotion" :disabled="scope.row.budgetStatus !== '0' && scope.row.budgetStatus !== '3'" @click="handleSubmit(scope.row)" v-hasPermi="['plan:budget:submit']">提交</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="720px" append-to-body>
      <el-form ref="budgetRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="规划方案" prop="schemeId">
          <el-select v-model="form.schemeId" filterable clearable placeholder="请选择规划方案" style="width: 100%" @change="handleSchemeChange">
            <el-option v-for="item in schemeOptions" :key="item.schemeId" :label="item.schemeName" :value="item.schemeId" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="预算编号" prop="budgetCode"><el-input v-model="form.budgetCode" placeholder="为空则自动生成" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="预算名称" prop="budgetName"><el-input v-model="form.budgetName" placeholder="请输入预算名称" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="规划年度" prop="planYear"><el-date-picker v-model="form.planYear" type="year" value-format="YYYY" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="总预算" prop="totalBudget"><el-input-number v-model="form.totalBudget" :precision="2" :min="0" style="width: 100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="备注" prop="remark"><el-input v-model="form.remark" type="textarea" placeholder="请输入备注" /></el-form-item>
      </el-form>
      <template #footer><el-button type="primary" @click="submitForm">确 定</el-button><el-button @click="open=false">取 消</el-button></template>
    </el-dialog>

    <el-dialog title="预算明细分配" v-model="itemOpen" width="1000px" append-to-body>
      <el-row :gutter="16" class="mb8">
        <el-col :span="8">总预算：{{ currentBudget?.totalBudget || 0 }}</el-col>
        <el-col :span="8">已分配：{{ itemAllocatedSum }}</el-col>
        <el-col :span="8">剩余：{{ itemRemaining }}</el-col>
      </el-row>
      <el-button type="primary" plain icon="Plus" @click="addReserveItem">添加预留额度</el-button>
      <el-button type="success" plain icon="Plus" @click="addAllProjects">加入全部候选项目</el-button>
      <el-table :data="itemList" border class="mt8">
        <el-table-column label="类型" prop="itemType" width="120">
          <template #default="scope"><dict-tag :options="invest_budget_item_type" :value="scope.row.itemType" /></template>
        </el-table-column>
        <el-table-column label="项目" prop="projectName" min-width="180" show-overflow-tooltip />
        <el-table-column label="拟投资额" prop="proposedAmount" width="120" />
        <el-table-column label="分配预算" prop="allocatedAmount" width="180">
          <template #default="scope"><el-input-number v-model="scope.row.allocatedAmount" :precision="2" :min="0" style="width: 150px" /></template>
        </el-table-column>
        <el-table-column label="备注" prop="remark" min-width="180">
          <template #default="scope"><el-input v-model="scope.row.remark" /></template>
        </el-table-column>
        <el-table-column label="操作" width="90"><template #default="scope"><el-button link type="danger" @click="itemList.splice(scope.$index, 1)">删除</el-button></template></el-table-column>
      </el-table>
      <el-divider>候选项目</el-divider>
      <el-table :data="candidateProjects" border height="220">
        <el-table-column label="项目编号" prop="projectCode" width="140" />
        <el-table-column label="项目名称" prop="projectName" min-width="180" />
        <el-table-column label="拟投金额" prop="proposedAmount" width="120" />
        <el-table-column label="操作" width="100"><template #default="scope"><el-button link type="primary" @click="addProjectItem(scope.row)">加入</el-button></template></el-table-column>
      </el-table>
      <template #footer><el-button type="warning" @click="doValidate">校 验</el-button><el-button type="primary" @click="saveItems">保 存</el-button><el-button @click="itemOpen=false">关 闭</el-button></template>
      <el-alert v-if="checkResult" :title="checkResult.checkResult === '0' ? '校验通过' : '校验失败'" :type="checkResult.checkResult === '0' ? 'success' : 'error'" class="mt8" show-icon />
      <el-table v-if="checkResult && checkResult.errors && checkResult.errors.length" :data="checkResult.errors" border class="mt8">
        <el-table-column label="项目" prop="projectName" />
        <el-table-column label="规则" prop="rule" width="160" />
        <el-table-column label="期望" prop="expectedAmount" width="120" />
        <el-table-column label="实际" prop="actualAmount" width="120" />
        <el-table-column label="提示" prop="message" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listScheme } from '@/api/plan/scheme'
import { useRouter } from 'vue-router'
import { listBudget, getBudget, addBudget, updateBudget, delBudget, listBudgetItems, saveBudgetItems, listCandidateProjects, validateBudget, submitBudget } from '@/api/plan/budget'

defineOptions({ name: 'InvestBudget' })

const { proxy } = getCurrentInstance() as any
const { invest_budget_status, invest_budget_item_type, invest_budget_check_result } = useDict('invest_budget_status', 'invest_budget_item_type', 'invest_budget_check_result')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const budgetList = ref<any[]>([])
const schemeOptions = ref<any[]>([])
const open = ref(false)
const itemOpen = ref(false)
const title = ref('')
const currentBudget = ref<any>(null)
const itemList = ref<any[]>([])
const candidateProjects = ref<any[]>([])
const checkResult = ref<any>(null)

const queryParams = reactive<any>({ pageNum: 1, pageSize: 10, schemeId: undefined, planYear: undefined, budgetStatus: undefined })
const form = reactive<any>({})
const rules = { schemeId: [{ required: true, message: '规划方案不能为空', trigger: 'change' }], totalBudget: [{ required: true, message: '总预算不能为空', trigger: 'blur' }] }

const itemAllocatedSum = computed(() => itemList.value.reduce((sum, item) => sum + Number(item.allocatedAmount || 0), 0).toFixed(2))
const itemRemaining = computed(() => (Number(currentBudget.value?.totalBudget || 0) - Number(itemAllocatedSum.value)).toFixed(2))

function reset() { Object.keys(form).forEach(k => delete form[k]); Object.assign(form, { budgetId: undefined, budgetCode: '', budgetName: '', schemeId: undefined, schemeCode: '', schemeName: '', planYear: undefined, totalBudget: 0, remark: '' }); proxy?.resetForm?.('budgetRef') }
function getList() { loading.value = true; listBudget(queryParams).then((res:any)=>{ budgetList.value=res.rows||[]; total.value=res.total||0; loading.value=false }).catch(()=>loading.value=false) }
function loadSchemes() { listScheme({ pageNum: 1, pageSize: 100, schemeStatus: '2' }).then((res:any)=>{ schemeOptions.value=res.rows||[] }) }
function handleSchemeChange(schemeId:number) { const s=schemeOptions.value.find(i=>i.schemeId===schemeId); if(s){ form.schemeCode=s.schemeCode; form.schemeName=s.schemeName; form.planYear=s.planYear; form.totalBudget=s.totalAmount || form.totalBudget; form.budgetName=form.budgetName || `${s.schemeName}预算` } }
function handleQuery(){ queryParams.pageNum=1; getList() }
function resetQuery(){ proxy?.resetForm?.('queryRef'); handleQuery() }
function handleSelectionChange(selection:any[]){ ids.value=selection.map(i=>i.budgetId); single.value=selection.length!==1; multiple.value=!selection.length }
function handleAdd(){ reset(); title.value='新增投资预算'; open.value=true }
function handleUpdate(row?:any){ reset(); const id=row?.budgetId||ids.value[0]; getBudget(id).then((res:any)=>{ Object.assign(form,res.data); title.value='修改投资预算'; open.value=true }) }
function handleView(row:any){ handleItems(row) }
function submitForm(){ proxy.$refs.budgetRef.validate((valid:boolean)=>{ if(!valid)return; const req=form.budgetId?updateBudget:addBudget; req(form).then(()=>{ ElMessage.success(form.budgetId?'修改成功':'新增成功'); open.value=false; getList() }) }) }
function handleDelete(row?:any){ const budgetIds=row?.budgetId?[row.budgetId]:ids.value; ElMessageBox.confirm(`是否确认删除编号为 ${budgetIds.join(',')} 的预算？`,'系统提示',{type:'warning'}).then(()=>delBudget(budgetIds)).then(()=>{ElMessage.success('删除成功');getList()}) }
function handleItems(row:any){ currentBudget.value=row; checkResult.value=null; Promise.all([listBudgetItems(row.budgetId), listCandidateProjects(row.budgetId)]).then(([itemsRes, projectsRes]:any[])=>{ itemList.value=itemsRes.data||[]; candidateProjects.value=projectsRes.data||[]; itemOpen.value=true }) }
function addProjectItem(project:any){ if(itemList.value.some(i=>i.projectId===project.projectId)){ ElMessage.warning('该项目已加入明细'); return } itemList.value.push({ itemType:'1', projectId:project.projectId, projectCode:project.projectCode, projectName:project.projectName, proposedAmount:project.proposedAmount, allocatedAmount:project.proposedAmount || 0 }) }
function addAllProjects(){ candidateProjects.value.forEach(addProjectItem) }
function addReserveItem(){ itemList.value.push({ itemType:'2', projectId:null, projectName:'预留额度', proposedAmount:0, allocatedAmount:0 }) }
function saveItems(){ saveBudgetItems(currentBudget.value.budgetId, itemList.value).then(()=>{ ElMessage.success('保存成功'); getList(); doValidate() }) }
function doValidate(){ validateBudget(currentBudget.value.budgetId).then((res:any)=>{ checkResult.value=res.data; getList() }) }
function handleValidate(row:any){ currentBudget.value=row; doValidate() }
function handleSubmit(row:any){ ElMessageBox.confirm(`是否确认提交预算“${row.budgetName}”？`,'系统提示',{type:'warning'}).then(()=>submitBudget(row.budgetId)).then(()=>{ElMessage.success('提交成功');getList()}) }

const router = useRouter()
function handleDeviation(row: any) {
  router.push({ path: '/plan/budget/deviation', query: { budgetId: row.budgetId, planYear: row.planYear } })
}

onMounted(()=>{ loadSchemes(); getList() })
</script>

<style scoped>
.mb8{margin-bottom:8px}.mt8{margin-top:8px}
</style>
