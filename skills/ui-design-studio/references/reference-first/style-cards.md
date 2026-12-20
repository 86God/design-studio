# 样式卡与私有参考库

## 每张卡需要什么

名字可以帮助检索，但不能代替样板。一个可用于设计的样式卡，应同时包含：实际查看过的视觉材料、来源与平台、适用任务、布局与内容密度、字体层级、颜色角色、间距节奏、表面/圆角/边框规则、照片或插画策略、组件状态、动效意图、反例与限制、用户是否选择及理由。

区分 candidate、reviewed、selected、retired。只有文字方向或配色表时仍是 candidate；真实外部案例经过分析可为 reviewed；用户明确选择才是 selected。第三方图库的 curated 标签不等于本用户认可。

## 第一批候选检索方向（不是已建成的样式库）

| 候选 | 要观察的真实特征 | 适用范围待验证 | 不应自动推出的结论 |
| --- | --- | --- | --- |
| 原生清晰 | 导航一致性、分组层级、常用任务入口、系统文字与图标配合 | 原生工具与高频记录 | 所有页面都应白底或完全没有个性 |
| 温暖编辑 | 摄影与信息比例、文字节奏、长文与数据共存 | 内容解读与日常回顾 | 暖白色、衬线体就是健康产品唯一正确答案 |
| 运动能量 | 训练中的数字优先级、动作控制、动静对比 | 运动进行中与阶段总结 | 设置页、隐私页也要全屏辉光 |
| 精密工具 | 紧凑数据、弱分隔、筛选与操作的层级 | Web 工作台、桌面数据页 | 可把桌面信息密度直接缩进手机 |

候选名称与检索维度是本包提出的组织方式，不是具体产品事实。每种方向只在当前任务需要时采集，不为凑满风格数量做全量抓取。

## 一个参考记录的内容约定

```yaml
id: unique-reference-id
origin: external_shipped | platform_official | project_implementation | generated_concept | unknown
platform: ios | web | wechat-miniprogram | other
source: original URL or exact local path
captured_at: actual capture date or unknown
status: metadata_only | reviewed | selected | retired
media: image | recording | interactive_demo | text_only
inspection: what was actually opened, which states or time range were seen
observed: findings directly visible in the evidence
inferred: interpretations not established by the evidence
proposed: adaptations for this product
borrow: bounded details
avoid: mismatched details and why
rights: storage/use scope, attribution, restrictions, or unknown
selection: explicit user decision, scope, date, or not_selected
```

此处是格式约定，不是已经填充的参考记录。不要将枚举列表按原样保存为数据。

文章包含多个案例时，inspection 保留图片/拼版位置与对应段落的配对 ID；录屏保留时间范围。不同案例分别判断来源身份和适用范围，不能因文章已读就把全部素材标为 reviewed。作者的解释单独标注，不混入 observed。扩展笔记沿用现有任务记录；导入时保留 canonical reference schema，不把本段示例当成新的数据格式。

## 保留项目已有材料

原有 generated_concept 可作为用户选择的实现目标，但始终保留它是生成稿的身份。project_implementation 是项目运行证据；external_shipped 是外部产品参照。三者相互比较有价值，互相冒充则会造成错误判断。

记录应与本次参考锁连接：源案例 → 观察到的特征 → 适配选择 → 原生/网页实现 → 用户反馈。拒绝的方案也保留理由与作用范围，避免下次重复推荐。
