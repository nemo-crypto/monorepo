# Monorepo 架构搭建教学 Demo

一个从零编写的 **pnpm workspace + TypeScript** 示例：两个独立应用复用同一组课程数据、领域规则、工具和类型，演示模块边界、工作区依赖、拓扑构建与自动化验证。

当前工作目录中的旧业务代码已移除，没有 legacy、备份源码或公司接口。示例只使用虚构课程数据，不访问外部业务服务。旧 Git 提交仍可能含历史内容；工作区替换不等于历史清除，详见 [替换范围](docs/replacement.md)。

<!-- BEGIN project-discovery -->
## 项目定位与实践入口

pnpm workspace + TypeScript monorepo tutorial with shared packages, dependency boundaries, topological builds and CI. 从零搭建多包仓库的架构教学 Demo。

适合从以下入口阅读实现与接入条件：

- [工作区依赖与架构](docs/architecture.md)
- [教学实践](docs/learning-path.md)
- [替换范围](docs/replacement.md)
<!-- END project-discovery -->

## 第一次动手

1. 运行 `pnpm demo`，对照两个命令行输出，确认学习计划和进度报告都出现。找到它们引用的共享包，再查看 `pnpm-workspace.yaml`。
2. 如果只在某个应用遇到模块解析失败，从仓库根目录检查依赖是否按工作区安装，以及共享包是否先完成构建。

[架构说明](docs/architecture.md)

### 跟踪一个共享包如何影响两个应用

先运行 `pnpm demo` 看两个命令行输出，再在架构图中找对应的应用与共享依赖。运行 `pnpm check`，对照构建和测试的顺序。

能从应用输出追到包的入口，并指出共享包变动后需要验证哪些调用方。 [查看相关代码或说明](docs/architecture.md)

## 运行

使用 Node.js 24（最低 22）和 pnpm 10.32.0：

```sh
nvm use
# 尚未安装 pnpm 时，可执行：npm install -g pnpm@10.32.0
pnpm install --frozen-lockfile
pnpm run check
pnpm run demo:built
```

两个 Demo 均为命令行应用，不需要浏览器或后端：学习计划将四节课分为两天；进度报告展示完成 2/4 节课程、45/100 分钟、45.0% 课时进度。

## 目录

```text
monorepo/
├── apps/
│   ├── planner/            # 学习计划应用：消费领域包
│   └── report/             # 进度报告应用：消费领域包和工具包
├── packages/
│   ├── types/              # Lesson / StudySummary 数据契约
│   ├── utils/              # 分组与百分比等纯函数
│   └── learning/           # 教学数据与课程规则
├── scripts/                # 依赖声明与源码导入检查、构建目录清理
├── tests/                  # 公开 API、类型、应用集成和依赖边界测试
├── docs/                   # 架构、教学路线和替换范围
├── .github/workflows/      # 与本地同命令的 CI
├── pnpm-workspace.yaml     # 工作区发现
├── pnpm-lock.yaml          # 固定外部依赖解析结果
├── tsconfig.base.json      # 共享包使用的严格类型配置
└── tsconfig.node.json      # CLI 应用启用 Node.js 类型
```

每个工作区都有自己的 package.json、tsconfig.json 和构建产物。所有包都是 private；整个仓库不提供发布、自动提交或推送脚本。

## 常用命令

| 命令 | 行为 |
| --- | --- |
| `pnpm run check:workspace` | 校验依赖图、公共入口和源码导入边界 |
| `pnpm run build` | 检查工作区、清理 dist，按依赖拓扑构建全部包 |
| `pnpm run typecheck` | 先构建依赖声明，再检查各包类型 |
| `pnpm test` | 构建后运行消费方类型测试和自动化测试 |
| `pnpm run check` | 完整构建、各包类型检查和测试 |
| `pnpm run demo` | 从源码构建并运行两个应用 |
| `pnpm run demo:built` | 运行已有的构建产物，适合刚跑完 `check` 或在 CI 里使用 |
| `pnpm run clean` | 仅清理各工作区的 dist |

已经跑过 `pnpm run check` 时，可以直接用 `pnpm run demo:built`。开发单个应用时，可以构建它及其依赖，再启动它。

```sh
pnpm --filter '@demo/report...' run build
pnpm --filter @demo/report start
```

根目录在 `devDependencies` 声明测试需要的工作区包。应用在自己的 `dependencies` 声明运行时依赖，并通过包名导入，例如 `@demo/learning`。

## 推荐阅读

1. [架构设计](docs/architecture.md)：依赖方向与工程决策。
2. [教学路线](docs/learning-path.md)：从共享类型到独立应用，逐步添加功能。
3. [替换范围](docs/replacement.md)：旧内容的移除范围以及 Git 历史边界。

本示例聚焦框架组织，不附带 UI、登录、交易或国际化业务。未来需要浏览器页面时，可新增独立应用并消费这些包；不必先扩展成复杂的任务编排或发布平台。
