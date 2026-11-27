# loserius5/x-reposts

[![make.fun · makefun-x-reposts-02](https://make.fun/badge/makefun-x-reposts-02.svg)](https://make.fun/bounty/makefun-x-reposts-02?utm_source=github&utm_medium=readme&utm_campaign=makefun-x-reposts-02)
[![rank](https://make.fun/badge/makefun-x-reposts-02/Ndasmu11/x-reposts/rank.svg)](https://make.fun/bounty/makefun-x-reposts-02/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=makefun-x-reposts-02)
[![reward](https://make.fun/badge/makefun-x-reposts-02/Ndasmu11/x-reposts/reward.svg)](https://make.fun/bounty/makefun-x-reposts-02?utm_source=github&utm_medium=readme&utm_campaign=makefun-x-reposts-02)

Entry to make.fun's [makefun-x-reposts-02](https://make.fun/bounty/makefun-x-reposts-02): four replies to
make.fun's newest posts on X, one per post, each in its own words.

The entry is the posts, not this code. `POSTS.json` names them; `main.ts` copies it to `/output` for the
gate and refuses a list the gate would refuse anyway (empty, mixed accounts, duplicates, over 15).

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
node main.check.ts
```

Node 22, standard library only, no network.
