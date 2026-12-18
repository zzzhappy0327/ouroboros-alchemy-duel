[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zzzhappy0327/ouroboros-alchemy-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zzzhappy0327/ouroboros-alchemy-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

# 衔尾炼金 · 元素合成对决

**Ouroboros Alchemy Duel** — a browser card game of elemental merging, built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).

## 玩法

你是一名衔尾炼金术士，面对盘踞在炼金阵中央的衔尾魔像。

- **召唤**：把手牌拖到场上的空位，消耗能量召唤元素卡。
- **合成**：把手牌或场上的卡拖到「同元素、同阶位」的卡上，两张合而为一，进化到下一阶——
  火：火苗 → 火焰 → 炎 → 爆炎；水：水滴 → 溪流 → 浪潮 → 海啸；
  风：微风 → 疾风 → 旋风 → 风暴；土：碎石 → 岩石 → 山峦 → 地核。
- **自动攻击**：每个节拍，场上所有卡按阶位自动攻击魔像，阶位越高伤害越恐怖。
- **反击倒计时**：魔像头顶的数字归零时，它会重击你的生命——在它出手前攒出更高的连击与阶位！
- **连击**：短时间内连续合成累积连击倍率，伤害与能量一起滚雪球。

魔像血量归零则胜，你的血量归零则败。

## 操作

- 鼠标：拖拽卡牌召唤 / 合成；点按钮开始与重开。
- 键盘：数字键 1–5 选牌，方向键 / Tab 移动落点，Enter 放下，Esc 取消。

## 运行

`game/` 是纯静态文件（原生 ES modules，零依赖、零网络请求），用任意静态服务器打开
`game/index.html` 即可离线游玩。仓库根目录的 `main.ts` 是比赛交付程序：
它把 `game/` 与 `screenshots/` 复制到输出目录，并生成 `dossier.json`。

截图场景（确定性回放，供评审与自检）：`game/index.html?shot=title|play|win|loss&seed=1`。

## 许可

MIT，见 [LICENSE](LICENSE)。
