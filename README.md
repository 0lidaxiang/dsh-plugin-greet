# Moon Port · dsh-plugin-greet

English | [简体中文](docs/README.zh-CN.md)

You're on arrivals duty at Moon Port. Welcome a visitor, give the port its own call sign, and see if the next shift remembers who checked in. This community plugin teaches you how to install, inspect and configure tools in DeepSeek Harness.

## Open the port

Use Node.js 24.22.3 or later in the 24.x line and pnpm 10 (`npm install -g pnpm@10.32.1` if needed). Stop any running dsh Web instance. These commands install the GitHub build into the `web` profile and open it.

```sh
npx @deepseek-ai/dsh@0.2.2-rc.5 plugin --profile web add https://github.com/0lidaxiang/dsh-plugin-greet/archive/a53a2b872b4186df295709b551303ae801ee781a.tar.gz
npx @deepseek-ai/dsh@0.2.2-rc.5 web
```

Open the full launch URL printed by dsh. In the Web UI, choose a configured model and the **Standard** agent preset. Look for **Moon Port · Greet** in the plugin list. This GitHub build includes `greet` and `guestbook`. It still carries version `0.3.6` in its manifest. Installing `0.3.6` from npm gives you the original greeting tool. [Published version and installation instructions](https://github.com/0lidaxiang/dsh-plugin-greet/tree/v0.3.6#install-from-npm)

## 1. Welcome Ada

> Use the greet tool to welcome Ada in friendly English.

Expand the `greet` tool call in the conversation. Look for `Ada` in **IN** and `Hello, Ada!` in **OUT**. The assistant gets to write its own final reply. The tool call shows exactly what the plugin received and returned.

![Expanded greet call showing Ada as input and Hello, Ada! as output](docs/greet-tool-result.png)

## 2. Change the port's call sign

Pick a call sign and keep it to yourself. Stop dsh. Open `~/.dsh/profiles/web/cordis.patch.yml` (under `$DSH_HOME/profiles/web` if you set `DSH_HOME`). Add this item to the existing YAML list. If it contains just `[]`, replace that empty list. If you already have an override for `greet-tool`, edit its `config` and keep your other settings there.

```yaml
- id: greet-tool
  config:
    greeting: Moonbase 7 calling
```

Start `npx @deepseek-ai/dsh@0.2.2-rc.5 web` again and send the **same prompt** as in mission 1. With the example call sign, **OUT** now reads `Moonbase 7 calling, Ada!`. You changed a profile setting without giving the new wording to the model. The call sign applies to friendly English greetings.

## 3. Welcome an ambassador

Your next visitor is 小满. Can you get **OUT** to say exactly `您好，小满。`? Give the model an instruction in your own words, then look at the arguments it sent.

<details>
<summary>Reveal one solution</summary>

> Use greet to welcome 小满 in formal Chinese.

```json
{ "name": "小满", "language": "zh", "style": "formal" }
```

Try changing just the tone. Friendly Chinese gives `你好，小满！`.

</details>

## Hand over to the next shift

> Welcome 小满 with greet, then use guestbook to check her in.

Look for two calls. The second uses `{"action":"record","name":"小满"}` and returns `小满 checked in.`. Now **open a new chat** using the same Harness storage and ask the next shift for the visitor's name.

> Use guestbook to tell me who last checked in.

This time **IN** is `{"action":"last"}` and **OUT** is `The last visitor was 小满.`. You can restart dsh before asking. Try greeting another visitor without checking them in, then read the guestbook again.

## Tool reference

| Tool | Arguments | Result |
| --- | --- | --- |
| `greet` | Required `name`. Optional `language` (`en` or `zh`) and `style` (`friendly` or `formal`). | `message`, `name`, `language` and `style`. The tool renders the message as text. |
| `guestbook` | `action: "record"` and a `name` | Saves the most recent check-in and returns `{"status":"recorded","name":"小满"}`. |
| `guestbook` | `action: "last"` | Returns `{"status":"last","name":"小满"}` or `{"status":"empty"}` before the first check-in. |

Both tools trim names and accept 1–80 characters. A greeting only produces its result. A check-in replaces the single name held in the Harness storage domain `greet_guestbook`. Chats sharing that storage can read it. The Web profile provides the `storageDomain` service. A tools-only profile can run `greet` on its own.

The default config is `greeting: Hello`, `punctuation: "!"`, `defaultLanguage: en` and `defaultStyle: friendly`. Keep any custom settings together in the same profile override. Language and style defaults apply when the model omits those arguments. `greeting` and `punctuation` customize friendly English. Formal English returns `Greetings, Ada.`.

## Supported dsh versions

Checked December 1, 2026. These are exact host versions for the GitHub build. The two current upstream channels are also available as tagged source releases. [Recommended dsh release](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.2-rc.5) · [Alpha release](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.3)

| Harness | Host Node.js requirement | Use |
| --- | --- | --- |
| `0.2.2-rc.5` | `>=24.9.0` | npm `latest` and `next`. Used in the walkthrough. |
| `0.2.3-alpha.3` | `^24.22.3 \|\| >=26.13.1` | npm `alpha`. Use this exact dsh version in both commands to try it. |
| `0.2.2-rc.1`, `0.2.2-alpha.2` | `>=24.9.0` | Previous supported releases. |
| `0.2.1-rc.5` | `^22.19.0 \|\| >=24.0.0` | Supported for Node.js 22 users. |

The plugin keeps the historical `dsh-tools` peer range for older installations. For the greeting-only npm build and earlier compatibility results, see the [v0.3.6 version table](https://github.com/0lidaxiang/dsh-plugin-greet/tree/v0.3.6#supported-dsh-versions).

## If a mission gets stuck

- **Only a chat reply appears.** Use the Standard preset and ask for `greet` or `guestbook` by name. Expand the tool row to see the result.
- **The tool is missing.** Run `npx @deepseek-ai/dsh@0.2.2-rc.5 --profile web --dump-config` and look for `greet-tool`. If it is missing, repeat the profile installation above and restart the same profile. If only `guestbook` is missing, check the plugin source and that the profile supplies durable storage. On `0.2.3-alpha.3` you can also type `@` in chat and select the installed plugin to inspect its version and enabled state.
- **The call sign hasn't changed.** Check the active profile, the spelling of `greet-tool` and the tool's language and style. Restart Web after editing the patch.
- **The browser asks you to sign in.** Open the complete URL printed by the current dsh process, including `?token=…`.
- **Installation reports a missing peer.** The profile uses the host's tool service. Match your dsh version to the table and check the composed config.

## For plugin authors

Follow a call from the profile bundle to `apply`, `defineTool`, `execute` and `output.render`. The guestbook shows how to inject an optional storage service, wait for a durable write and release the domain when the plugin unloads. [Bundle patch](cordis.patch.yml) · [Plugin source](index.js)

```sh
npm ci
npm run check
npm run test:compat -- 0.2.2-rc.5
npm run test:compat -- 0.2.3-alpha.3
```

`npm run check` runs unit tests and inspects the npm tarball. The compatibility check installs the tarball using the real CLI in an isolated `DSH_HOME`. It exercises terminal I/O, tool calls, Web sign-in and the tutorial across two Web processes, without a model key. The complete CI matrix also covers earlier supported versions. [CI runs](https://github.com/0lidaxiang/dsh-plugin-greet/actions/workflows/ci.yml)

To try changes from your own checkout, run `npm pack` in its root and pass the absolute path of the printed `.tgz` to the same `plugin --profile web add` command. Maintainers can find the OIDC release procedure in the [release guide](docs/releasing.md).

[MIT license](LICENSE)
