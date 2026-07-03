<template>
  <div class="app-container">
    <el-form :model="q" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="业务类型" prop="businessType"><el-select v-model="q.businessType" clearable style="width:140px" placeholder="全部"><el-option label="方案" value="scheme" /><el-option label="项目" value="project" /><el-option label="预算" value="budget" /><el-option label="资金" value="fund" /><el-option label="报告" value="report" /></el-select></el-form-item>
      <el-form-item label="文件名" prop="fileName"><el-input v-model="q.fileName" clearable style="width:180px" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item><el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></el-form-item>
    </el-form>

    <el-table :data="list" v-loading="loading" max-height="500">
      <el-table-column label="文件名" prop="fileName" min-width="250">
        <template #default="{row}"><el-icon><Document /></el-icon> {{row.fileName}}</template>
      </el-table-column>
      <el-table-column label="业务类型" prop="businessType" width="100" align="center" />
      <el-table-column label="业务ID" prop="businessId" width="80" align="center" />
      <el-table-column label="大小" prop="fileSize" width="100" align="right"><template #default="{row}">{{formatSize(row.fileSize)}}</template></el-table-column>
      <el-table-column label="类型" prop="fileExt" width="60" align="center" />
      <el-table-column label="上传人" prop="uploadBy" width="100" align="center" />
      <el-table-column label="上传时间" prop="uploadTime" width="170" align="center" />
      <el-table-column label="操作" width="100" align="center">
        <template #default="{row}"><el-button link type="danger" @click="handleDelete(row)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <pagination v-show="total>0" :total="total" v-model:page="q.pageNum" v-model:limit="q.pageSize" @pagination="getList" />
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listAttachment, delAttachment } from '@/api/invest/attachment'
defineOptions({ name: 'InvestAttachment' })
const loading=ref(false),showSearch=ref(true),total=ref(0),list=ref<any[]>([])
const q=reactive<any>({pageNum:1,pageSize:20,businessType:undefined,fileName:undefined})
function formatSize(s:number){if(!s)return'0B';const u=['B','KB','MB','GB'];let i=0;let v=s;while(v>=1024&&i<3){v/=1024;i++}return v.toFixed(1)+u[i]}
function getList(){loading.value=true;listAttachment(q).then((r:any)=>{list.value=r.rows||[];total.value=r.total||0;loading.value=false})}
function handleQuery(){q.pageNum=1;getList()}
function resetQuery(){Object.assign(q,{businessType:undefined,fileName:undefined});handleQuery()}
function handleDelete(row:any){ElMessageBox.confirm('确认删除？','提示',{type:'warning'}).then(()=>delAttachment([row.attachmentId])).then(()=>{ElMessage.success('已删除');getList()})}
onMounted(()=>{getList()})
</script>
