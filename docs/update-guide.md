# Chinese Annotation and Documentation Update Guide

**Purpose**: Guidelines for maintaining Chinese annotations and documentation in the Kode project

**Last Updated**: 2025-12-29

## Overview

This guide provides procedures for keeping Chinese annotations and documentation synchronized with code changes.

## When to Update Annotations

### 1. Adding New Functions/Classes/Interfaces

**When**: Creating new exported TypeScript code

**Requirements**:
- Add JSDoc/TSDoc comments in Chinese for all exports
- Include: description, parameters, return values, examples (if applicable)
- Format:

```typescript
/**
 * 函数/类/接口简短描述（一句话）
 *
 * 详细描述（可选，说明用途、注意事项等）
 *
 * @param paramName - 参数说明
 * @returns 返回值说明
 *
 * @example
 * // 使用示例
 * const result = functionName(args)
 */
export function functionName(paramName: ParamType): ReturnType {
  // Implementation
}
```

### 2. Modifying Existing Functions/Classes/Interfaces

**When**: Changing signatures, behavior, or contracts

**Requirements**:
- Update JSDoc comments to reflect changes
- Update parameter descriptions
- Update return value descriptions
- Add deprecation notices if applicable

### 3. Changing File Structure

**When**: Moving, renaming, or deleting files

**Requirements**:
- Check if file is referenced in documentation
- Update all relevant documentation links
- Update entity docs if source files changed

## When to Update Documentation

### 1. Entity Documentation (`docs/entities/*.md`)

**Update Triggers**:
- New core entity added
- Entity interface/structure changed
- New relationships between entities
- New source files for entity

**Checklist**:
- [ ] Update entity overview
- [ ] Update Mermaid class diagrams
- [ ] Update source file links
- [ ] Update related entities section
- [ ] Update usage examples

### 2. Workflow Documentation (`docs/workflows/*.md`)

**Update Triggers**:
- Process flow changes
- New steps in workflow
- New participants in sequence diagrams
- Decision logic changes

**Checklist**:
- [ ] Update flowchart/sequence diagram
- [ ] Update step descriptions
- [ ] Update participant list
- [ ] Update error handling paths

### 3. Overview Documentation (`docs/overview.md`, `docs/domain-models.md`)

**Update Triggers**:
- Architecture changes
- New major components
- New bounded contexts

**Checklist**:
- [ ] Update system architecture diagram
- [ ] Update entity relationship diagram
- [ ] Update bounded context diagram
- [ ] Update navigation links

## Code Review Checklist

### For Chinese Annotations

- [ ] All exported functions have Chinese JSDoc
- [ ] All exported classes have Chinese descriptions
- [ ] All exported interfaces have Chinese descriptions
- [ ] Parameters are documented in Chinese
- [ ] Return values are documented in Chinese
- [ ] Usage examples provided (where applicable)
- [ ] Comments use clear, concise Chinese
- [ ] No machine-translated text without review

### For Documentation

- [ ] New entities documented in `docs/entities/`
- [ ] New workflows documented in `docs/workflows/`
- [ ] Mermaid diagrams updated
- [ ] Source file links correct
- [ ] Navigation links updated
- [ ] Examples tested and working
- [ ] Fractal structure maintained (overview -> module -> detail)

## Update Workflow

### Step 1: Prepare Changes

```bash
# Ensure on correct branch
git checkout main
git pull origin main

# Create feature branch
git checkout -b feat/your-feature
```

### Step 2: Make Code Changes

```bash
# Edit source files with Chinese annotations
vim src/your/module.ts
```

### Step 3: Update Documentation

```bash
# Update relevant docs
vim docs/entities/affected-entity.md
vim docs/workflows/affected-workflow.md
```

### Step 4: Validate

```bash
# Run coverage check
.specify/scripts/bash/check-coverage.sh

# Fix any missing annotations
# ...

# Run link validation
python3 -c "
import os, re
from pathlib import Path

# Your validation script here
"
```

### Step 5: Review

- Self-review using checklist above
- Request peer review focusing on:
  - Chinese annotation quality
  - Documentation completeness
  - Mermaid diagram accuracy

### Step 6: Commit and Push

```bash
# Stage changes
git add src/
git add docs/

# Commit with descriptive message
git commit -m "feat: add feature with Chinese annotations and docs

- Add new function with Chinese JSDoc
- Update entity documentation
- Update workflow diagrams

Related: #issue-number
"

# Push and create PR
git push origin feat/your-feature
```

## Annotation Quality Standards

### Language Requirements

1. **Use Simplified Chinese** (zh-CN)
2. **Technical Terms**: Keep English for:
   - API names (e.g., `fetch`, `useState`)
   - Library names (e.g., React, Mermaid)
   - File paths and URLs
3. **Consistent Terminology**: Use [术语表](glossary.md) for reference

### Style Guidelines

1. **Function Descriptions**: Verb-based, describe what it does
   - Good: "从源文件读取内容并返回字符串"
   - Bad: "这个函数是用来读文件的"

2. **Class/Interface Descriptions**: Noun-based, describe what it is
   - Good: "工具接口定义,定义所有工具必须实现的标准契约"
   - Bad: "这个接口定义了工具"

3. **Parameter Descriptions**: Concise, indicate type/usage
   - Good: "file_path - 要读取的文件的绝对路径"
   - Bad: "path - 文件路径"

## Documentation Quality Standards

### Structure Requirements

Each entity doc must include:
1. Navigation section (fractal links)
2. Overview section
3. Mermaid diagram(s)
4. Code examples
5. Related entities/workflows links
6. Source file links

### Mermaid Diagram Standards

1. **Use consistent styling**
2. **Include all relevant entities**
3. **Label relationships clearly**
4. **Test rendering**: Use [Mermaid Live Editor](https://mermaid.live)

### Link Standards

1. **Use relative paths** for internal links
2. **Include descriptive link text** (not "click here")
3. **Validate all links** before committing
4. **Update links** when files move

## Common Patterns

### Function Annotation Pattern

```typescript
/**
 * 函数简短描述（一行）
 *
 * 详细描述（多行，说明用途、边界情况、副作用等）
 *
 * @template T - 泛型参数说明
 * @param paramName - 参数说明
 * @param options - 可选参数说明
 * @returns 返回值说明
 * @throws {ErrorType} 可能抛出的异常及条件
 *
 * @example
 * ```typescript
 * // 简单示例
 * const result = await function('arg')
 *
 * // 复杂示例
 * const result = await function('arg', { option: true })
 * console.log(result)
 * ```
 */
```

### Interface Annotation Pattern

```typescript
/**
 * 接口简短描述
 *
 * 接口用途说明,使用场景说明
 *
 * @remarks
 * 实现注意事项或扩展说明
 */
export interface InterfaceName {
  /** 属性说明 */
  propertyName: Type

  /**
   * 方法说明
   * @param arg - 参数说明
   */
  methodName(arg: ArgType): ReturnType
}
```

### Class Annotation Pattern

```typescript
/**
 * 类简短描述
 *
 * 类职责说明,设计模式说明
 *
 * @example
 * ```typescript
 * const instance = new ClassName(arg)
 * instance.method()
 * ```
 */
export class ClassName {
  /** 构造函数说明 */
  constructor(arg: ArgType) {
    // ...
  }
}
```

## Troubleshooting

### Coverage Script Fails

**Issue**: Script shows 0% coverage

**Cause**:
1. Script uses BSD grep (macOS) which doesn't support `-P` flag
2. Need GNU grep with Perl regex support

**Solution**: Use alternative check or manual review

### Mermaid Diagram Not Rendering

**Issue**: GitHub/GitLab doesn't render diagram

**Cause**:
1. Syntax error in Mermaid code
2. Mermaid version incompatibility

**Solution**:
1. Copy to [Mermaid Live Editor](https://mermaid.live) to validate
2. Check syntax against official docs
3. Use supported diagram types

### Broken Links After Refactor

**Issue**: Documentation links break after file moves

**Solution**:
1. Search for old path: `grep -r "old/path" docs/`
2. Replace with new path: `sed -i 's|old/path|new/path|g'`
3. Validate with link checker

## Tools and Resources

### Annotation Tools
- **VS Code**: REST Client, JSDoc extensions
- **TypeScript**: Built-in JSDoc support
- **Coverage Script**: `.specify/scripts/bash/check-coverage.sh`

### Documentation Tools
- **Mermaid Live Editor**: https://mermaid.live
- **Markdown Preview**: VS Code extension
- **Link Checker**: Custom Python script

### References
- [JSDoc Official Docs](https://jsdoc.app/)
- [TypeScript Doc Comments](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html)
- [Mermaid Documentation](https://mermaid.js.org/intro/)
- [Kode 术语表](glossary.md)

## Change Log

| Date | Change | Author |
|------|--------|--------|
| 2025-12-29 | Initial creation | Kode Team |

---

**Related Documentation**:
- [快速开始指南](../specs/001-zh-doc-mermaid/quickstart.md)
- [实施计划](../specs/001-zh-doc-mermaid/plan.md)
- [术语表](glossary.md)
