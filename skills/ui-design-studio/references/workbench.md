# 设计展 · 本机参考工作台

设计展把共享学习索引、可操作动效、样张与外部来源作为同一个可检索目录。素材和项目记录仍保存在 `UI_DESIGN_STUDIO_HOME`，代码仅在本机回环地址提供预览。公开版内置三份原创样张。

下例先设 `DESIGN_SKILL` 为本 Skill 所在的绝对目录，例如 `export DESIGN_SKILL="$HOME/.agents/skills/ui-design-studio"`。数据默认保存在 `~/.codex/design-studio-public`。

## 先读当前项目的选择

从项目目录运行。若在独立工作树里延续同一个项目并需要原选择，明确传入那个项目目录。

```sh
node "$DESIGN_SKILL/scripts/ui-design.mjs" workbench context --project "$PWD"
```

读取的 `selected` 是用户在站里选入该项目的案例，`candidates` 是候选及推荐理由。只有 selected 是对当前项目的明确选择。按任务查看实际媒体和来源段落，在原有任务记录里保留用到的案例 ID、借鉴点、适配边界，以及实际检查过什么。文件路径用来打开真实素材，证据快照不能被当成实现说明或可直接复用的产品资产。小修仍可直接沿用已认可的方向。

## 让用户在站点里选

用户要求先找参考时，先看项目页面、当前任务和平台，再用目录搜索。必要时按既有参考驱动流程查合法可访问的外部来源。打开少量相关的截图或视频，依据真实内容和状态选候选。目录的搜索匹配只是检索线索。

```sh
node "$DESIGN_SKILL/scripts/ui-design.mjs" workbench search --platform iOS --query "导航 返回" --limit 12
node "$DESIGN_SKILL/scripts/ui-design.mjs" workbench recommend --project "$PWD" --brief "消息详情的返回路径" < /path/to/candidates.json
```

候选文件是 JSON 数组，每项用实际检索返回的 `id` 和一条具体的 `reason`。推荐命令登记项目并更新候选目录，它不会改变已选参考。命令返回项目的 `id`。需要展示给用户时，在 Codex 浏览器中打开 `http://127.0.0.1:4182/?project=<id>&view=project`。继续设计前重新读取 context。相关素材的私有来源、原片时间点、缺口和权利范围仍然适用。

站内手动录入的来源会带「用户精选参考」。用已有学习流程新增的批次在共享索引登记后，重开参考库会读取新记录。自动检索到的候选不会自动因此获得用户精选标签。

## 启动

```sh
node "$DESIGN_SKILL/scripts/ui-design.mjs" workbench serve --project "$PWD"
```

默认入口 `http://127.0.0.1:4182/`，支持 `--port`。项目选择、候选和单独录入的记录保存在私有数据目录的 `workbench-state.json`。本地源片段可以在站内播放，授权导入的 MemoFlow 片段在已登录的浏览器里从各自的时间范围链接打开。Figma 和项目环境继续用于实际设计、实现和验收。
