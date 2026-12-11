# Covault lifecycle scripts

A small Stacks.js CLI that drives the deployed `covault-core` contract end to end on testnet,
in either collateral asset: **native STX** (default) or **sBTC**. One account plays owner,
writer, oracle, and holder, which is enough to demonstrate the full lifecycle and the
conservation invariant (`payoff + leftover == collateral`) on-chain. This is the reproducible
M1 demo - and running it once per asset produces exactly the "one sBTC series and one native
STX series" evidence the milestones commit to.

## Setup

```bash
cd scripts
npm install
cp .env.example .env
# edit .env: set CONTRACT_ADDRESS (your deployer principal) and MNEMONIC (deployer's 24 words)
```

`.env` is gitignored - never commit it. `MNEMONIC` is the same one in `settings/Testnet.toml`.

## Choosing the asset

Add `--asset=sbtc` to any command to use sBTC; the default is native STX.

- STX series need only testnet STX (faucet: explorer.hiro.so sandbox).
- sBTC series need testnet sBTC (`ST1F7QA2MDF17S807EPA36TSS8AMEFY4KA9TVGWXT.sbtc-token`) in
  the sender's wallet - the Hiro explorer sandbox faucet has an sBTC option on testnet, or use
  the sBTC testnet bridge. Check what you hold with `npm run lifecycle -- balance`.
- The flag must match the series' collateral asset, or the contract returns
  ERR-WRONG-TOKEN (u110).

Units are the asset's smallest units: microSTX for STX (1 STX = 1,000,000), sats for sBTC.

## Commands

```bash
npm run lifecycle -- whoami                  # print config + on-chain get-config
npm run lifecycle -- balance                 # sender's STX and sBTC balances
npm run lifecycle -- create <strike> <expiryAhead> [--asset=sbtc]  # create a put; prints the series id
npm run lifecycle -- status <id>             # series data, your long/short, burn height
npm run lifecycle -- write <id> <qty> [--asset=sbtc]   # lock collateral, mint long + short
npm run lifecycle -- list <id> <qty> <price>             # list part of your long for sale
npm run lifecycle -- fill <offerId> <qty> [--asset=sbtc] # buy from an open offer (premium in collateral asset)
npm run lifecycle -- cancel <offerId>                    # withdraw your open offer
npm run lifecycle -- settle <id> <price>     # oracle records settlement price (after expiry)
npm run lifecycle -- exercise <id> <qty> [--asset=sbtc]  # holder claims payoff
npm run lifecycle -- reclaim <id> <qty> [--asset=sbtc]   # writer reclaims leftover collateral
npm run lifecycle -- demo [--asset=sbtc]     # the whole lifecycle, start to finish
```

`expiryAhead` is in Bitcoin (burn) blocks.

## The `demo` flow

`demo` creates a cash-secured put expiring ~2 burn blocks out, writes 1 contract (locking the
strike as collateral), waits for expiry, settles at 60% of the strike (so the put pays 40%),
then exercises and reclaims. It prints every txid with an explorer link and finishes by
showing that `payoff + leftover == collateral` exactly.

Demo sizing: STX uses a 1 STX strike (1,000,000 uSTX); sBTC uses a 10,000-sat strike
(0.0001 BTC), so a faucet-sized sBTC balance is plenty.

Timing: testnet burn blocks are ~10 minutes, so `demo` can take 20-30+ minutes (it polls and
prints progress). For a quicker manual run, use the individual commands and call `settle` once
`status` shows the burn height has passed the series expiry.

Run it once per asset for the milestone evidence:

```bash
npm run lifecycle -- demo                 # native STX series
npm run lifecycle -- demo --asset=sbtc    # sBTC series (check funds first: npm run lifecycle -- balance)
```

## Notes

- Post-conditions: every transaction runs in deny mode with exact post-conditions, as the
  dApp does. Writes and fills bind what you send; exercise and reclaim bind what the
  contract pays out. Any other token movement aborts the transaction.
- `--dry-run` on a single command builds and signs the transaction and prints its
  post-conditions without broadcasting it. Use it before running anything on mainnet.
- On mainnet (`NETWORK=mainnet`), the sBTC principal switches automatically to
  `SM3VDXK3WZZSA84XXFKAFAF15NNZX32CTSG82JFQ4.sbtc-token`.

## Settlement keeper

`npm run lifecycle -- keeper` settles every DIA-settleable series as soon as it expires, which is
how Covault keeps its published rule: settlement within 6 Bitcoin blocks of every expiry. It checks
every 60 seconds (pass a number of seconds to change that), skips series that are settled or not yet
expired, and waits while DIA's feeds are stale instead of sending a call that would fail with u206.
Leave it running across each expiry. Settlement is permissionless, so the keeper's wallet only pays
fees; a separate wallet with a few STX keeps the deployer's key out of a long-running process.

`npm run lifecycle -- settle-dia <id>` does the same for one series, by hand.

### Running it on GitHub Actions

`.github/workflows/keeper.yml` runs `keeper --once` (one pass, then exit) every 10 minutes on
mainnet, so no machine has to stay awake. Add the keeper wallet's mnemonic as a repository secret
named `KEEPER_MNEMONIC` (Settings, Secrets and variables, Actions). Until it is set, each run logs a
warning and does nothing. The **Run workflow** button on the Actions tab triggers a pass by hand.

GitHub runs scheduled jobs on a best-effort basis, and in practice it started this one only every
5 to 17 hours. So an external timer (cron-job.org) also starts the workflow every 10 minutes,
through GitHub's API:

- `POST https://api.github.com/repos/senga-alt/covault/actions/workflows/keeper.yml/dispatches`
- headers `Authorization: Bearer <token>`, `Accept: application/vnd.github+json`,
  `Content-Type: application/json`; body `{"ref":"main"}`
- the token is a fine-grained one for this repository only, with Actions read and write and
  nothing else, so whoever holds it can only start or cancel runs. A good call returns 204.

The GitHub schedule stays as a backup. Tokens expire, so renew it before the date GitHub shows,
and leave the timer's failure emails on. At each expiry, still check that a settlement landed,
and keep `settle-dia` or the site's Settle button as the fallback. A failed pass marks the run red and
GitHub emails whoever last edited the workflow. In a public repository GitHub disables scheduled
workflows after 60 days without commits; re-enable it from the Actions tab if that happens.

### Activity alert on Telegram

After each keeper pass, the same workflow runs `npm run alert`, which posts to a Telegram chat
whenever a wallet outside the team succeeds at a covault-core call: a fill, a write, a new offer,
a claim. It is read-only and needs no mnemonic. It remembers the newest block it has reported in the
Actions cache, so each transaction is announced once, and the public log shows only txids.

Setup, once:

1. In Telegram, message @BotFather, send `/newbot`, and copy the token it gives you.
2. Add the bot to the chat that should get alerts (or open a direct chat with it), and send any
   message there.
3. Open `https://api.telegram.org/bot<token>/getUpdates` in a browser and copy the `chat` `id`
   (a group's id starts with a minus sign).
4. Add two repository secrets: `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
5. On the Actions tab, open Settlement keeper, choose Run workflow, tick "Send a test message", and
   run it. The chat should get a "connected" message.

Until both secrets are set, the step logs a notice and does nothing. Its first real run reports any
outside activity there has been so far. If Telegram refuses a message, the run fails and the same
activity is retried on the next pass. `TEAM_ADDRESSES` in the workflow lists the team wallets
besides the deployer, whose activity never triggers an alert.
