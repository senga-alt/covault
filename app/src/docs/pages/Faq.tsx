import { Link } from "react-router-dom";
import { DocArticle, H2, Callout } from "../ui";

const REPO = "https://github.com/senga-alt/covault";
const REVIEW = `${REPO}/blob/main/docs/SECURITY-REVIEW.md`;

/**
 * Short, direct answers to the questions people ask before trusting a new
 * protocol. Each answer points to the section or file that carries the detail,
 * so this page never becomes a second, drifting copy of the docs.
 */
export function Faq() {
  return (
    <DocArticle
      slug="faq"
      title="Questions"
      lead="Short answers to what people ask before using a new protocol, each with a pointer to the full detail."
    >
      <H2 id="using">Using Covault</H2>

      <h3>What can I do with it?</h3>
      <p>
        Two things. <strong>Buy protection:</strong> a put pays you if STX ends below the
        strike at expiry, measured against Bitcoin and paid in sBTC.{" "}
        <strong>Sell protection:</strong> lock the collateral, list the option, and keep
        the premium a buyer pays. See <Link to="/docs/lifecycle">The lifecycle</Link>.
      </p>

      <h3>What is the smallest amount I can try?</h3>
      <p>
        One option. You pay its listed price plus a standard Stacks network fee. Offers can
        be filled in part, so you never have to take a whole offer.
      </p>

      <h3>Where do I get sBTC?</h3>
      <p>
        Bridge Bitcoin through the sBTC deposit flow, or swap STX for sBTC on a Stacks
        DEX. The <Link to="/docs/quickstart">Quickstart</Link> walks through it.
      </p>

      <h3>Do I have to do anything at expiry?</h3>
      <p>
        Settlement happens without you: we submit it within 6 Bitcoin blocks of every
        expiry, and anyone else can settle first. <strong>Claiming is yours to do.</strong>{" "}
        Payouts are not sent automatically: open the series page and press Exercise as a
        holder, or Reclaim as a writer. There is no deadline to claim.
      </p>

      <h3>Can I sell an option before it expires?</h3>
      <p>
        Yes. Any holder can list options on the order book at their own price, and anyone
        can buy them. A writer who also holds the matching options can close both
        together and take the collateral back at any time.
      </p>

      <H2 id="safety">Safety and trust</H2>

      <h3>Has Covault been audited?</h3>
      <p>
        No. It has had a structured security review with a public findings log, invariant
        fuzzing and adversarial tests, plus outside review of the settlement design. It has
        not had a formal external audit. Read the{" "}
        <a href={REVIEW} target="_blank" rel="noreferrer">security review</a>.
      </p>

      <h3>Can the contract owe more than it holds?</h3>
      <p>
        No. Every option is fully collateralized when it is written: the seller locks the
        largest payout the option could ever make. A payout can never exceed that, and
        payout plus the seller&apos;s leftover always equals what was locked, to the unit.
        Both properties are fuzzed on every commit.
      </p>

      <h3>Can the team take funds or block withdrawals?</h3>
      <p>
        No contract function lets the team move collateral, and pausing never blocks
        settling, claiming, closing or cancelling. The owner key can pause new writes,
        choose which series are listed, set a fee on order-book fills (capped at 5% in the
        contract, currently 0), and choose which contract records settlement prices. That
        last power is the one to understand: it affects how a series&apos; collateral is
        split, never more than that series holds. It is a single key today, recorded as
        finding F-4 in the{" "}
        <a href={REVIEW} target="_blank" rel="noreferrer">security review</a>.
      </p>

      <h3>Can the contracts be changed?</h3>
      <p>
        Clarity contracts cannot be upgraded once deployed. Changing behaviour means
        deploying a new contract, which is a public transaction anyone can see. The
        addresses are on the <Link to="/docs/contract">Contracts</Link> page.
      </p>

      <H2 id="prices">Prices and settlement</H2>

      <h3>Where does the settlement price come from?</h3>
      <p>
        DIA&apos;s BTC/USD and STX/USD feeds. The settler contract works out STX in sats
        on chain from the two, and no caller can supply a price. See{" "}
        <Link to="/docs/settlement">Settlement</Link>.
      </p>

      <h3>Is the price taken exactly at expiry?</h3>
      <p>
        No. It is the DIA price when the first settlement lands after expiry. That is why
        we submit settlement within 6 Bitcoin blocks, and why anyone holding or writing an
        option can settle the moment it expires. The full explanation is in{" "}
        <Link to="/docs/settlement#timing">Settlement</Link>.
      </p>

      <h3>What if the price feed stops or is wrong?</h3>
      <p>
        If either feed is stale, settlement fails and waits for a fresh price rather than
        use an old one. A wrong price can only affect the one series it settles, and never
        by more than that series&apos; collateral.
      </p>

      <H2 id="other">Everything else</H2>

      <h3>Is this leverage or a perpetual?</h3>
      <p>
        No. There is no margin, no liquidation and no funding rate. The most a buyer can
        lose is the premium, and the most a seller can lose is the collateral they locked.
      </p>

      <h3>What does it cost?</h3>
      <p>
        There is no protocol fee today, only network fees. See{" "}
        <Link to="/docs/fees">Fees</Link>.
      </p>

      <h3>Who creates the series?</h3>
      <p>
        We list each series, the way an exchange lists contracts. Everything after that is
        open to any wallet: writing, buying, selling, settling and claiming.
      </p>

      <h3>Where is the code?</h3>
      <p>
        Everything is public on{" "}
        <a href={REPO} target="_blank" rel="noreferrer">GitHub</a>: the contracts, the
        tests and the security review. Covault is supported by a Stacks Endowment grant.
      </p>

      <Callout tone="warn" title="Experimental software">
        <p className="!text-paper-dim">
          Covault runs on mainnet with real funds. It is not audited and not investment
          advice. Use only funds you can afford to lose.
        </p>
      </Callout>
    </DocArticle>
  );
}
