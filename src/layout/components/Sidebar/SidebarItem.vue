<template>
  <div v-if="!item.hidden">
    <template v-if="hasOneShowingChild(item.children, item) && (!onlyOneChild.children || onlyOneChild.noShowingChildren) && !item.alwaysShow">
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path, onlyOneChild.query)">
        <el-menu-item :index="getMenuIndex(onlyOneChild, false)" :class="{ 'submenu-title-noDropdown': !isNest }">
          <svg-icon :icon-class="onlyOneChild.meta.icon || (item.meta && item.meta.icon)"/>
          <template #title><span class="menu-title" :title="hasTitle(onlyOneChild.meta.title)">{{ onlyOneChild.meta.title }}</span></template>
        </el-menu-item>
      </app-link>
    </template>

    <el-sub-menu v-else ref="subMenu" :index="getMenuIndex(item, true)" teleported>
      <template v-if="item.meta" #title>
        <svg-icon :icon-class="item.meta && item.meta.icon" />
        <span class="menu-title" :title="hasTitle(item.meta.title)">{{ item.meta.title }}</span>
      </template>

      <sidebar-item
        v-for="(child, index) in item.children"
        :key="getChildKey(child, index)"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script setup>
import { isExternal } from '@/utils/validate'
import AppLink from './Link'
import { getNormalPath } from '@/utils/ruoyi'

const props = defineProps({
  // route object
  item: {
    type: Object,
    required: true
  },
  isNest: {
    type: Boolean,
    default: false
  },
  basePath: {
    type: String,
    default: ''
  }
})

const onlyOneChild = ref({})

function hasOneShowingChild(children = [], parent) {
  if (!children) {
    children = []
  }
  const showingChildren = children.filter(item => {
    if (item.hidden) {
      return false
    }
    onlyOneChild.value = item
    return true
  })

  // When there is only one child router, the child router is displayed by default
  if (showingChildren.length === 1) {
    return true
  }

  // Show parent if there are no child router to display
  if (showingChildren.length === 0) {
    onlyOneChild.value = { ...parent, path: '', noShowingChildren: true }
    return true
  }

  return false
}

function resolvePath(routePath, routeQuery) {
  if (isExternal(routePath)) {
    return routePath
  }
  if (isExternal(props.basePath)) {
    return props.basePath
  }

  // 如果 routePath 是绝对路径，直接使用它
  if (routePath.startsWith("/")) {
    if (routeQuery) {
      let query = JSON.parse(routeQuery)
      return { path: getNormalPath(routePath), query: query }
    }
    return getNormalPath(routePath)
  }

  // 否则相对于 basePath 拼接
  const fullPath = props.basePath.endsWith("/")
    ? props.basePath + routePath
    : props.basePath + "/" + routePath

  if (routeQuery) {
    let query = JSON.parse(routeQuery)
    return { path: getNormalPath(fullPath), query: query }
  }
  return getNormalPath(fullPath)
}

function hasTitle(title){
  if (title.length > 5) {
    return title
  } else {
    return ""
  }
}

// 获取菜单项的 index：子菜单用 path 匹配 activeMenu，父菜单用唯一 ID 管理展开
function getMenuIndex(item, isParent) {
  if (isParent) {
    // 父菜单：优先使用 menuId/id 确保唯一性，避免多个菜单同时展开
    if (item.menuId) {
      return 'menu_' + item.menuId
    }
    if (item.id) {
      return 'menu_' + item.id
    }
    // 如果没有 ID，使用 basePath 确保唯一性
    if (props.basePath && props.basePath !== '/') {
      return props.basePath
    }
  }
  // 子菜单或没有 ID 的父菜单：使用 path 来匹配 activeMenu
  const path = resolvePath(item.path)
  return typeof path === 'object' ? path.path : path
}

// 获取子节点的唯一 key
function getChildKey(child, index) {
  if (child.menuId) {
    return "menu_" + child.menuId
  }
  if (child.id) {
    return "menu_" + child.id
  }
  const path = resolvePath(child.path)
  const pathStr = typeof path === 'object' ? path.path : path
  return pathStr + "_" + index
}

</script>
