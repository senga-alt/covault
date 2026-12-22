import { NETWORK } from "../../lib/config";
import { Link } from "react-router-dom";
import { DocArticle, H2, Callout } from "../ui";

export function Quickstart() {
  return (
    <DocArticle
      slug="quickstart"
      title="Quickstart"
      lead="From nothing to your first option position, in about ten minutes."
    >
      <H2 id="wallet">1. Get a Stacks wallet</H2>
      <p>
        Covault works with any wallet that speaks the Stacks connect protocol:{" "}
        <a href="https://leather.io" target="_blank" rel="noreferrer">Leather</a> and{" "}
        <a href="https://www.xverse.app" target="_blank" rel="noreferrer">Xverse</a> are the
        common choices. Install one and make sure it is set to{" "}
        <strong>{NETWORK === "mainnet" ? "Mainnet" : "Testnet"}</strong> in its network
        settings. Covault warns you if the connected address is on the wrong network,
        because transactions would simply fail.
      </p>

      <H2 id="funds">2. Fund it</H2>
      {NETWORK === "mainnet" ? (
        <ul>
          <li>
            <strong>STX</strong> (needed for every transaction fee, and as collateral for
            STX-collateralized series). Available on most exchanges, and on Stacks DEXs
            such as Bitflow and ALEX.
          </li>
          <li>
            <strong>sBTC</strong> (needed to write into, or buy from, sBTC-collateralized
            series). Either bridge Bitcoin through the sBTC deposit flow, or swap STX for
            it on a Stacks DEX. You don&apos;t need much: the smallest trade is one option,
            which costs a few cents in sats plus the STX network fee.
          </li>
        </ul>
      ) : (
        <ul>
          <li>
            <strong>Testnet STX</strong>:{" "}
            <a href="https://explorer.hiro.so/sandbox/faucet?chain=testnet" target="_blank" rel="noreferrer">
              the Hiro faucet
            </a>{" "}
            sends it free.
          </li>
          <li>
            <strong>Testnet sBTC</strong>: the sBTC testnet bridge issues it.
          </li>
        </ul>
      )}
      <Callout title="Which asset do I actually need?">
        <p className="!text-paper-dim">
          Every transaction costs a small STX fee, so you always need some STX. Beyond
          that, you only need the collateral asset of the series you want to use: sats for
          an sBTC series, STX for an STX series. The Write options panel checks your balance and
          tells you before you sign, rather than letting the chain reject it.
        </p>
      </Callout>

      <H2 id="connect">3. Connect and look around</H2>
      <p>
        Open <Link to="/app">the app</Link> and press <strong>Connect wallet</strong> (top right).
        The Markets page reads the live series registry straight from the contract: strike,
        collateral, best offer, expiry, and status per row. Nothing on these screens is
        off-chain bookkeeping.
      </p>

      <H2 id="first-position">4. Take your first position</H2>
      <p>Two ways in, depending on which side you want:</p>
      <ul>
        <li>
          <strong>Buy an option</strong>: open an active series, find the order book, choose
          how many you want (you can take fewer than the whole offer), and press{" "}
          <strong>Buy for [amount]</strong>. You pay the price, in the series&apos; collateral
          asset, directly to the seller and receive a claim on the payout at expiry. The most
          you can lose is what you paid.
        </li>
        <li>
          <strong>Write options</strong>: use the Write options panel on an active series and
          press <strong>Lock [amount] and write</strong>. You lock the most your options could
          ever pay out, and receive the options plus the right to whatever collateral is left
          after settlement. To earn the premium, sell the options under{" "}
          <strong>Sell your options</strong> with <strong>List for [amount]</strong>.
        </li>
      </ul>
      <Callout title="Every transfer is guarded">
        <p className="!text-paper-dim">
          The app attaches exact-amount post-conditions to every transaction, so your
          wallet shows precisely what will move before you sign, and the transaction
          aborts if the contract tried to move anything else.
        </p>
      </Callout>

      <H2 id="after-expiry">5. After expiry: settle and claim</H2>
      <p>
        Settlement usually needs nothing from you: we submit it within 6 Bitcoin blocks of
        every expiry. Anyone can settle sooner by pressing <strong>Settle from DIA</strong>{" "}
        on the series page once it has expired.
      </p>
      <p>
        <strong>Payouts are not sent automatically.</strong> After settlement, holders press{" "}
        <strong>Exercise</strong> to collect their payout and writers press{" "}
        <strong>Reclaim</strong> to collect what is left of their collateral. There is no
        deadline, so nothing is lost by waiting.
      </p>
      <p>
        Your <Link to="/app/portfolio">Portfolio</Link> tracks all of it live: positions per
        series, collateral engaged, and exactly what is claimable right now.
      </p>

      <H2 id="feedback">6. Tell us what you think</H2>
      <p>
        Whether it worked smoothly or you got stuck, a few minutes of feedback helps us most.
        The{" "}
        <a href="https://docs.google.com/forms/d/e/1FAIpQLSeqv-_n3hkMtiTSrhTksDHESj9fHxBXvYIYLjAFEy4PAJA7SQ/viewform" target="_blank" rel="noreferrer">
          feedback form
        </a>{" "}
        takes about three minutes, and you choose whether we can share what you write.
      </p>
    </DocArticle>
  );
}
