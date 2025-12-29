# Mermaid 降级方案文档

**更新日期**: 2025-12-29

## 概述

本文档提供在无法渲染 Mermaid 图表时的替代方案。当您的 Markdown 查看器不支持 Mermaid 渲染时,可以使用以下方法查看文档中的可视化图表。

---

## 问题诊断

### 如何判断是否支持 Mermaid

**支持 Mermaid 的平台会**:
- 自动将 ` ```mermaid ` 代码块渲染为图形
- 提供可交互的图表 (可缩放、可点击)
- 显示颜色和样式

**不支持 Mermaid 的平台会**:
- 将 ` ```mermaid ` 代码块显示为纯文本
- 仅显示原始的 Mermaid DSL 代码
- 不提供任何可视化

---

## 解决方案

### 方案 1: 使用在线编辑器 (推荐)

**Mermaid Live Editor**:
1. 访问 https://mermaid.live
2. 在文档中找到 ` ```mermaid ` 代码块
3. 复制整个代码块内容 (包括 ` ```mermaid ` 和 ` ``` `)
4. 粘贴到 Mermaid Live Editor 的左侧代码编辑区
5. 右侧会自动渲染图表

**优点**:
- 无需安装任何软件
- 支持所有 Mermaid 图表类型
- 可导出为 PNG/SVG
- 可分享链接

**示例操作**:

```mermaid
graph TB
    A[开始] --> B[复制 Mermaid 代码]
    B --> C[打开 mermaid.live]
    C --> D[粘贴到编辑器]
    D --> E[查看渲染结果]
```

---

### 方案 2: 使用 VS Code + 插件

**安装步骤**:

1. 安装 VS Code: https://code.visualstudio.com

2. 安装 Markdown Preview Mermaid Support 插件:
   - 打开 VS Code
   - 按 `Cmd/Ctrl + Shift + X` 打开扩展面板
   - 搜索 "Markdown Preview Mermaid Support"
   - 点击安装

3. 打开文档:
   - 在 VS Code 中打开 `.md` 文件
   - 按 `Cmd/Ctrl + Shift + V` 打开预览面板
   - Mermaid 图表会自动渲染

**优点**:
- 本地查看,无需网络
- 支持实时预览
- 可以直接编辑文档

---

### 方案 3: 使用 CLI 工具导出图片

**安装 mermaid-cli**:

```bash
npm install -g @mermaid-js/mermaid-cli
```

**使用方法**:

1. 从文档中提取 Mermaid 代码块
2. 保存为 `.mmd` 文件 (例如 `diagram.mmd`)
3. 运行命令:

```bash
# 导出为 PNG
mmdc -i diagram.mmd -o diagram.png

# 导出为 SVG
mmdc -i diagram.mmd -o diagram.svg

# 导出为 PDF
mmdc -i diagram.mmd -o diagram.pdf
```

**优点**:
- 批量导出多个图表
- 高分辨率输出
- 支持多种格式

**批量处理脚本**:

```bash
#!/bin/bash
# 提取所有 Mermaid 代码块并导出为图片

for file in docs/**/*.md; do
  # 提取 mermaid 代码块
  awk '/```mermaid/,/```/' "$file" > temp.mmd

  # 导出为图片
  if [ -s temp.mmd ]; then
    mmdc -i temp.mmd -o "${file%.md}.png"
  fi

  rm temp.mmd
done
```

---

### 方案 4: 使用 Obsidian

**安装步骤**:

1. 下载 Obsidian: https://obsidian.md
2. 创建新的 Vault (仓库)
3. 将文档复制到 Vault 中
4. Obsidian 会自动渲染 Mermaid 图表

**优点**:
- 优雅的界面
- 支持双向链接
- 可导出为 PDF

---

### 方案 5: 使用文本图表 (ASCII Art)

对于简单的图表,可以使用 ASCII 字符绘制:

#### 示例 1: 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                    用户交互层                                │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐                   │
│  │  REPL   │  │ UI 组件   │  │ Commands │                   │
│  └─────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     编排层                                   │
│  ┌─────────┐  ┌──────────────┐  ┌──────────┐               │
│  │TaskTool │  │ ModelManager │  │Agent系统 │               │
│  └─────────┘  └──────────────┘  └──────────┘               │
└─────────────────────────────────────────────────────────────┘
        │                                    │
        ▼                                    ▼
┌──────────────────┐              ┌──────────────────┐
│   工具执行层      │              │   基础设施层      │
│  File/Shell/etc  │              │  Context/Config  │
└──────────────────┘              └──────────────────┘
```

#### 示例 2: 实体关系图

```
      ┌─────────┐
      │ Message │◄────┐
      └─────────┘     │
         │            │
         │ 调用        │ 携带
         ▼            │
      ┌─────────┐     │
      │  Tool   │     │
      └─────────┘     │
         │            │
         │ 需要        │
         ▼            │
      ┌─────────┐     │
      │Permission│    │
      └─────────┘     │
                    │
                    │ 增强
                    ▼
               ┌─────────┐
               │ Context │
               └─────────┘
```

#### 示例 3: 流程图

```
开始 → 用户输入 → 创建消息 → 添加上下文 → 发送到 LLM
                                           │
                                           ▼
                                    AI 返回响应
                                           │
                              ┌────────────┴────────────┐
                              │                         │
                         有工具调用                  无工具调用
                              │                         │
                              ▼                         ▼
                        权限检查                    直接返回
                              │
                    ┌─────────┴─────────┐
                    │                   │
                 批准                 拒绝
                    │                   │
                    ▼                   ▼
              执行工具              返回错误
                    │
                    ▼
              返回结果
```

---

## 平台支持情况

### 原生支持 Mermaid 的平台

| 平台 | 支持情况 | 备注 |
|------|---------|------|
| **GitHub** | ✓ 完全支持 | 自动渲染所有图表类型 |
| **GitLab** | ✓ 完全支持 | 自动渲染所有图表类型 |
| **Notion** | ✓ 完全支持 | 需要使用代码块 |
| **Obsidian** | ✓ 完全支持 | 默认支持 |
| **Azure DevOps** | ✓ 完全支持 | Wiki 和 Markdown 文件 |
| **Bitbucket** | ✓ 部分支持 | 可能需要插件 |

### 需要插件的平台

| 平台 | 插件名称 |
|------|---------|
| **VS Code** | Markdown Preview Mermaid Support |
| **Atom** | markdown-mermaid |
| **Sublime Text** | Mermaid Preview |

### 不支持的平台

| 平台 | 替代方案 |
|------|---------|
| **普通 Markdown 查看器** | 使用在线编辑器或导出图片 |
| **GitHub Desktop** | 在浏览器中查看 |
| **命令行 (cat/less)** | 使用 CLI 工具导出图片 |

---

## 快速参考

### 常用 Mermaid 语法

#### 流程图 (graph)

```mermaid
graph TB
    A[开始] --> B[处理]
    B --> C{判断}
    C -->|是| D[选项1]
    C -->|否| E[选项2]
    D --> F[结束]
    E --> F
```

#### 序列图 (sequenceDiagram)

```mermaid
sequenceDiagram
    participant A as 用户
    participant B as 系统
    A->>B: 请求
    B-->>A: 响应
```

#### 类图 (classDiagram)

```mermaid
classDiagram
    class A {
        +string name
        +method()
    }
    class B {
        +int value
    }
    A --> B : 关联
```

#### 状态图 (stateDiagram-v2)

```mermaid
stateDiagram-v2
    [*] --> 状态1
    状态1 --> 状态2
    状态2 --> [*]
```

---

## 常见问题

### Q1: Mermaid 图表不显示怎么办?

**A**: 尝试以下步骤:
1. 刷新页面
2. 检查平台是否支持 Mermaid
3. 使用在线编辑器查看
4. 导出为图片后查看

### Q2: 如何分享 Mermaid 图表给他人?

**A**: 有以下方式:
1. 分享 Markdown 文件 (接收方需要支持 Mermaid)
2. 导出为图片分享
3. 使用 Mermaid Live Editor 分享链接

### Q3: Mermaid 图表太大怎么办?

**A**:
1. 使用在线编辑器查看 (支持缩放)
2. 导出为高分辨率图片
3. 拆分复杂图表为多个小图表

### Q4: 如何调试 Mermaid 语法错误?

**A**:
1. 使用 Mermaid Live Editor 的实时预览
2. 检查官方文档: https://mermaid.js.org/intro/
3. 查看控制台错误信息

### Q5: 能否在 PDF 中包含 Mermaid 图表?

**A**: 可以:
1. 使用 Pandoc + Mermaid Filter
2. 使用 Obsidian 导出为 PDF
3. 先导出为图片,再插入 PDF

---

## 相关文档

- [Mermaid 分形导航](mermaid-navigation.md) - 图表导航指南
- [Mermaid 官方文档](https://mermaid.js.org/intro/) - 完整语法参考
- [Mermaid Live Editor](https://mermaid.live) - 在线编辑器

---

**最后更新**: 2025-12-29
