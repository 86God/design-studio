# 发布一套新模板

[模板目录](../templates/)是各期练习的入口。每个版本的下载页保留在 Releases，即使下一期切换了主题，观众仍可以按原来的链接打开练习。

## 本地试稿

1. 每个模板取一个简短的英文 ID。在 `templates/<id>/` 中放一份 `<id>.json` 设计稿、一张 `before.jpg` 原页、一张 `workbench.jpg` 实操截图、`README.md` 介绍页和 `guide.md` 解压后说明。用可公开的示例数据。清除定位信息，核实素材来源和许可。
2. 参考[相册](../templates/album/)在 [catalog.json](../templates/catalog.json) 增加一行。`id` 与 `keyword` 分别唯一。`edition` 从 1 开始。`title`、`description`、`try` 分别是名称、说明和第一步操作。把 `sha256` 暂留为空。
3. `studio` 填已核对的基础版，例如 `0.4.0`。`studioTree` 填 `git rev-parse 'v0.4.0^{tree}'` 的结果。需要完整克隆和对应的标签。请不要把未检查的工作目录当作基础版。
4. 在仓库根目录运行 `npm run template -- <id>` 和 `npm run template -- <id> --wait`。两种方式都只监听本机随机端口。练习状态在 `output/practice/<id>/` 里。编辑器接收定稿时必须保持等待进程。
5. 更新[模板索引](../templates/README.md)、中英文首页和教程的相应链接。运行 `npm run pack:template -- <id> --preview`，检查 `dist/` 下的预览 ZIP。解压到新目录，先 `npm start`，再 `npm run wait`。验证开场、换方向、局部拼装、定稿、退出和回传。`guide.md` 里的 `](../../` 链接打包时会指向内置基础版。

## 固定下载地址

将实测预览包的 SHA-256 填入清单。在同一构建环境中执行 `npm test` 和 `npm run pack:template -- <id>`。打包器只接受已锁定的文件。不同压缩库可能生成不同的 ZIP 字节，请核对内容，保留已经发布的原包。

每个实操包使用独立标签 `<id>-v<edition>` 和附件 `design-studio-<id>-v<edition>.zip`，同时上传同名的 `.sha256` 文件。更改已发布内容时递增版本，保留旧标签与附件。请勿在视频、文档里使用 `latest` 代替某一期的下载链接。

以第一期为例，运行以下本地检查。

```sh
npm run template -- album
npm run pack:template -- album
cd dist
shasum -a 256 -c design-studio-album-v1.zip.sha256
```

模板清单仅描述公开资源。不要把账号、领取记录、平台凭证或本机资料放入这个仓库。
