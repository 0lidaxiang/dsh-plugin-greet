# 月球港报到处 · dsh-plugin-greet

[English](../README.md) | 简体中文

今天你在月球港值班。先接待一位访客，再给港口起个呼号。等下一班接手时，看看它还记不记得上一个人是谁。这个 DeepSeek Harness 社区插件带你亲手装一个插件、看懂一次调用、改一项配置。

## 开港

建议使用 Node.js 24.x 的 24.22.3 或更高版本，并准备好 pnpm 10（可用 `npm install -g pnpm@10.32.1` 安装）。先停掉正在运行的 dsh Web，把 GitHub 版装进 `web` Profile，再启动它。

```sh
npx @deepseek-ai/dsh@0.2.2-rc.5 plugin --profile web add https://github.com/0lidaxiang/dsh-plugin-greet/archive/a53a2b872b4186df295709b551303ae801ee781a.tar.gz
npx @deepseek-ai/dsh@0.2.2-rc.5 web
```

打开终端打印的完整地址，在 Web 界面选择已配置的模型和**标准模式**。插件列表里可以找到**月球港报到处 · Greet**。这个 GitHub 版带有 `greet` 和 `guestbook` 两个工具，包内版本号暂时沿用 `0.3.6`。从 npm 安装 `0.3.6` 得到的是原版问候工具。[已发布版与安装说明](https://github.com/0lidaxiang/dsh-plugin-greet/blob/v0.3.6/docs/README.zh-CN.md#从-npm-安装)

## 第一关 · 接待 Ada

> 请调用 greet 工具，用友好的英文欢迎 Ada。

展开对话里的 `greet` 工具调用，在 **IN** 里找到 `Ada`，在 **OUT** 里找到 `Hello, Ada!`。模型最后怎么接话由它决定。以后想确认一个插件到底收到了什么、做了什么，就看这一行。

![展开 greet 调用后，IN 显示 Ada，OUT 显示 Hello, Ada!](greet-tool-result.png)

## 第二关 · 给月球港换个呼号

自己想个呼号，先对模型保密。停掉 dsh，打开 `~/.dsh/profiles/web/cordis.patch.yml`。如果设置过 `DSH_HOME`，文件在 `$DSH_HOME/profiles/web` 下。把下面这一项追加到已有 YAML 列表里。如果文件只有 `[]`，就用下面的内容替换空列表。已经有 `greet-tool` 配置的，直接修改那一项，保留其他自定义设置。

```yaml
- id: greet-tool
  config:
    greeting: Moonbase 7 calling
```

重新运行 `npx @deepseek-ai/dsh@0.2.2-rc.5 web`，**原样发送第一关那句话**。使用示例呼号时，新的 **OUT** 是 `Moonbase 7 calling, Ada!`。你一句提示都没改，工具已经用上了本地配置。这一项控制友好英文问候的开头。

## 第三关 · 接待一位大使

下一位来客叫小满。想办法让工具的 **OUT** 恰好是 `您好，小满。`。自己给模型下指令，然后展开调用，看它填了哪几个参数。

<details>
<summary>揭晓一种解法</summary>

> 请调用 greet，用正式的中文向小满问好。

```json
{ "name": "小满", "language": "zh", "style": "formal" }
```

现在只把语气改成友好，再看一次就会得到 `你好，小满！`。

</details>

## 交班 · 访客簿还记得谁

> 请先用 greet 欢迎小满，再用 guestbook 给她签到。

这次可以找到两条工具调用。第二条的参数是 `{"action":"record","name":"小满"}`，结果是 `小满 checked in.`。现在**开一个新对话**，继续用同一套 Harness 存储，向下一班打听访客的名字。

> 请用 guestbook 查一下，上一位签到的访客是谁？

这次的 **IN** 是 `{"action":"last"}`，**OUT** 是 `The last visitor was 小满.`。中间重启 dsh 也能查到。你还可以只问候另一位来客，然后猜猜再翻访客簿会看到谁。

## 工具速查

| 工具 | 参数 | 结果 |
| --- | --- | --- |
| `greet` | 必填 `name`。可选 `language`（`en`、`zh`）和 `style`（`friendly`、`formal`）。 | 返回 `message`、`name`、`language`、`style`，并把问候语渲染为文本。 |
| `guestbook` | `action: "record"` 和 `name` | 保存最近一次签到，返回 `{"status":"recorded","name":"小满"}`。 |
| `guestbook` | `action: "last"` | 返回 `{"status":"last","name":"小满"}`。首位访客签到前返回 `{"status":"empty"}`。 |

两个工具都会去掉名字首尾空白，接受 1–80 个字符。普通问候只生成问候结果。签到会替换 Harness 存储域 `greet_guestbook` 里的上一个名字，共用这份存储的对话都能读取。Web Profile 自带 `storageDomain` 服务，只有工具服务的精简 Profile 也可以单独使用 `greet`。

默认配置为 `greeting: Hello`、`punctuation: "!"`、`defaultLanguage: en` 和 `defaultStyle: friendly`。自定义设置应写在同一个 Profile 配置项里。模型省略语言或语气时，工具采用对应的默认值。`greeting` 和 `punctuation` 控制友好英文问候。正式英文会返回 `Greetings, Ada.`。

## 支持的 dsh 版本

核验日期为 2026 年 12 月 1 日。下表列的是 GitHub 版适配的具体宿主版本。当前两个上游发布渠道都有对应的源码标签。[推荐的 dsh 发布版](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.2-rc.5) · [预览版](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.3)

| Harness | 宿主的 Node.js 要求 | 适用场景 |
| --- | --- | --- |
| `0.2.2-rc.5` | `>=24.9.0` | npm 的 `latest` 和 `next`，上手教程使用此版。 |
| `0.2.3-alpha.3` | `^24.22.3 \|\| >=26.13.1` | npm 的 `alpha`。体验时将安装和启动命令里的 dsh 同时换成此版本。 |
| `0.2.2-rc.1`、`0.2.2-alpha.2` | `>=24.9.0` | 继续支持的旧版本。 |
| `0.2.1-rc.5` | `^22.19.0 \|\| >=24.0.0` | 仍需使用 Node.js 22 时可选。 |

包里保留了历史 `dsh-tools` peer 范围。原版问候插件与更早宿主的验证记录见 [v0.3.6 兼容表](https://github.com/0lidaxiang/dsh-plugin-greet/blob/v0.3.6/docs/README.zh-CN.md#支持的-dsh-版本)。

## 卡住时查这里

- **只有聊天回复。** 切到标准模式，明确让模型使用 `greet` 或 `guestbook`，展开工具调用核对结果。
- **找不到工具。** 运行 `npx @deepseek-ai/dsh@0.2.2-rc.5 --profile web --dump-config`，查找 `greet-tool`。如果没有，重做开港步骤，再启动同一个 Profile。如果只缺 `guestbook`，检查是否装了 GitHub 版，以及当前 Profile 是否提供持久化存储。使用 `0.2.3-alpha.3` 时，还可以在聊天框输入 `@` 选中已安装插件，查看版本和启用状态。
- **呼号没变。** 核对当前 Profile、`greet-tool` 拼写以及工具实际收到的语言和语气。编辑配置后重新启动 Web。
- **浏览器要求登录。** 打开当前 dsh 进程打印的完整地址，保留 `?token=…`。
- **安装时提示缺少 peer。** Profile 从宿主获取工具服务。先核对 dsh 版本，再用 `--dump-config` 检查最终配置。

## 想自己写一个插件

从 Bundle 里的插件行开始，顺着 `apply`、`defineTool`、`execute` 和 `output.render` 读一次调用。访客簿还能演示怎样按需注入存储服务、等写入成功再回报签到结果，以及卸载时怎样关闭存储域。[Bundle 配置](../cordis.patch.yml) · [插件源码](../index.js)

```sh
npm ci
npm run check
npm run test:compat -- 0.2.2-rc.5
npm run test:compat -- 0.2.3-alpha.3
```

`npm run check` 运行单元测试并检查 npm 包内容。兼容性检查会在隔离的 `DSH_HOME` 中，用真实 CLI 安装打包产物，验证终端输入输出、工具调用、Web 登录，并用两个先后启动的 Web 进程跑完教程。整套验证无需模型密钥。CI 还会检查表中的旧版组合。[CI 记录](https://github.com/0lidaxiang/dsh-plugin-greet/actions/workflows/ci.yml)

要试本地改动，在插件仓库根目录运行 `npm pack`，将输出的 `.tgz` 绝对路径传给同一条 `plugin --profile web add` 命令。维护者的 OIDC 发布步骤见[发布指南](releasing.md)。

[MIT 许可证](../LICENSE)
