/* Offer Ready: blockchain and smart-contract concepts, with realistic trust and cost boundaries. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "blockchain",
  order: 14,
  tag: "CS fundamentals",
  title: "Blockchain and smart-contract foundations",
  blurb: "Understand replicated ledgers, hashes, wallets, consensus, proof of work and stake, smart contracts, gas, oracles, scaling layers, bridges, privacy, and when a blockchain is or is not a sensible tool.",
  minutes: 85,
  sections: [
    {
      id: "ledger-model",
      title: "What a blockchain is—and is not",
      body: `
A **blockchain** is a replicated data structure in which records are grouped into blocks and linked using cryptographic hashes. Participants follow protocol rules to decide which proposed history becomes accepted. A network may allow parties that do not share one administrator to coordinate updates, but its security depends on consensus assumptions, software, incentives, and governance.

The phrase "immutable ledger" is shorthand, not a law of physics. Rewriting accepted history may be difficult or costly under a protocol's assumptions, but forks, upgrades, validator decisions, and social coordination still affect what participants consider canonical. Data written on-chain is often public and may be difficult to remove.

A blockchain does not make input facts true. If a contract receives a false price from an external source, consensus can faithfully preserve the false value. It also does not automatically provide privacy, low cost, fast confirmation, or legal ownership of an off-chain asset.

An analogy is a shared notebook whose pages refer to earlier page fingerprints and whose participants follow a rule for choosing the next page. It helps explain the structure, but real networks need cryptographic signatures, peer communication, economic incentives, and a way to handle conflicting proposals. Compare a blockchain with a normal database before choosing one.
`
    },
    {
      id: "hash-links",
      title: "Hash links, Merkle trees and verification",
      body: `
Each block can include a hash of the previous block, creating a chain of references. If an earlier record changes, its digest changes and later references no longer match. This makes unauthorized rewriting detectable, but it does not by itself stop someone from proposing a new chain; consensus and the network's rules determine which history is accepted.

A **Merkle tree** combines hashes of individual records into a root hash. The root commits to the included data, and a Merkle proof can show that one item belongs to the tree using only a logarithmic number of sibling hashes rather than every item. This is useful for compact verification in light clients and other distributed data systems.

Hash functions are deterministic: the same bytes produce the same digest. The digest does not reveal who supplied the bytes, and a public ledger's data may remain visible even if its hash is stored. A commitment can hide a value only under appropriate randomness and protocol design.

The connection to systems is data integrity and efficient proofs, not magic immutability. Similar structures appear in version-control systems, content-addressed storage, and distributed databases. A correct verifier must use the right encoding, tree rules, and trusted root; a hash comparison with an untrusted root proves little.
`
    },
    {
      id: "wallets-keys",
      title: "Wallets, addresses and key custody",
      body: `
A blockchain wallet generally manages keys and helps a user create and sign transactions; it does not contain coins in the way a physical wallet contains cash. The ledger records balances or contract state associated with addresses, while control of a private key enables particular actions under the protocol.

A **custodial** service controls keys on behalf of users and can offer account recovery, but users depend on that provider. A **self-custody** wallet gives the user more direct key control and responsibility for backups, device security, and recovery. Hardware wallets isolate signing keys from general-purpose applications, but users still need to verify what they are approving.

A recovery phrase can represent the secret material needed to recreate keys. Anyone who obtains it may gain control; anyone who loses it may lose access permanently. Do not send it to support, paste it into a website, or store it in an unprotected note. Recovery practices should be designed before assets or important permissions are placed under a key.

Addresses are not necessarily identities or private. Transactions can be linked through public graph analysis, exchange records, and reused patterns. A key signature proves control of a key under a protocol, not a person's legal identity or intent. Product interfaces must explain fees, destination, and irreversible consequences clearly.
`
    },
    {
      id: "transactions",
      title: "Transactions, signatures and the mempool",
      caption: "An illustrative transaction path. Propagation, mempool policy, consensus, and finality vary by protocol.",
      diagram: {
        title: "A blockchain transaction's path",
        nodes: [
          { id: "wallet", label: "Wallet signs", kind: "client", detail: { why: "The wallet prepares the intended action and signs it with a private key; the signature proves key control under protocol rules." } },
          { id: "peers", label: "Peers validate", kind: "service", detail: { why: "Nodes check transaction structure, signature, and protocol rules before relaying it." } },
          { id: "mempool", label: "Pending transaction", kind: "queue", detail: { why: "A node's mempool contains eligible transactions not yet included in a block; different nodes may have different views." } },
          { id: "consensus", label: "Consensus selects", kind: "service", detail: { why: "Validators or miners propose and agree on accepted history under the network's consensus assumptions." } },
          { id: "ledger", label: "Block included", kind: "db", detail: { why: "Inclusion records a state change, but the application's required confirmation or finality level still matters." } },
          { id: "status", label: "App shows status", kind: "client", detail: { why: "A user interface should distinguish submitted, pending, confirmed, and finalized rather than treating an identifier as success." } }
        ],
        edges: [
          { from: "wallet", to: "peers" },
          { from: "peers", to: "mempool" },
          { from: "mempool", to: "consensus" },
          { from: "consensus", to: "ledger" },
          { from: "ledger", to: "status" }
        ]
      },
      body: `
A transaction is a signed proposal to change ledger state. A wallet constructs the intended action, adds required fields such as a nonce or fee, and signs it with a private key. Nodes check that the signature and transaction satisfy protocol rules before relaying it. Validators or miners later include eligible transactions in a block.

The **mempool** is a node's local set of valid but not-yet-included transactions. It is not necessarily identical across all nodes: propagation delays, fee policies, and local rules can produce different views. A pending transaction can be delayed, replaced under protocol-specific rules, or never included.

Once included, a transaction has some level of confirmation. The meaning of **finality** differs by consensus protocol. Some chains offer probabilistic confidence that grows as more blocks build on top; others provide explicit finality under stated validator assumptions. Applications should choose confirmation thresholds based on the value and risk of the action.

A UI should distinguish submitted, pending, confirmed, and finalized states. Do not promise success merely because a wallet returned a transaction identifier. Network fees, congestion, chain reorganizations, and user cancellation affect the result. These are distributed-systems behaviors presented through a financial interface.
`
    },
    {
      id: "consensus",
      title: "Consensus and competing histories",
      body: `
**Consensus** is how distributed participants agree on a history or state despite delays and failures, under assumptions about the network and participants. In a public blockchain, consensus also addresses participants that may act strategically. Protocols combine message exchange, cryptographic proofs, incentives, and rules for choosing among competing proposals.

Two participants can propose blocks at nearly the same time, creating temporary competing histories. A fork occurs when software rules or community decisions lead participants to follow different histories. A protocol may resolve temporary conflicts automatically, while a contentious software change can produce a lasting split.

Different systems make different trade-offs among throughput, participation, latency, energy use, and fault assumptions. A permissioned ledger with known operators is not equivalent to a public permissionless network. The trust model matters more than the word blockchain.

Consensus does not mean every computer stores and verifies every detail forever in exactly the same way. Nodes may have different roles, and light clients rely on proofs or trusted services. When evaluating a system, ask who may propose or validate updates, how conflicts resolve, what finality means, and what happens if assumptions fail.
`
    },
    {
      id: "proof-of-work",
      title: "Proof of work: cost and probabilistic finality",
      body: `
**Proof of work (PoW)** makes block proposals require computational work that is costly to produce but easy for peers to verify. In simplified terms, miners search for a block value whose hash satisfies a difficulty target. The successful miner proposes a block and may receive protocol-defined rewards and transaction fees.

The work requirement raises the cost of rewriting history, assuming an attacker cannot command enough of the relevant computational power and the network behaves within protocol assumptions. It does not make attacks impossible. As more valid blocks build on a transaction, reversing it becomes less likely under the model, so finality is often described as probabilistic.

PoW consumes energy because participants perform computation, though the exact energy profile depends on hardware, energy sources, and network economics. Throughput and confirmation time are protocol design choices, not direct measures of energy use.

PoW is one consensus approach, not the definition of blockchain. Its security model, incentive structure, and external costs should be understood before deploying or evaluating a system. Public chain metrics and marketing claims can change; rely on current protocol documentation and independent analysis for specific networks.
`
    },
    {
      id: "proof-of-stake",
      title: "Proof of stake: validator deposits and penalties",
      body: `
**Proof of stake (PoS)** selects or rotates validators using protocol rules connected to assets they have committed as stake. Validators propose or attest to blocks, and protocol incentives reward correct participation while penalties may apply to specified violations. The goal is to make attacks economically costly without requiring the same continuous proof-of-work computation.

PoS designs vary widely: validator selection, reward schedules, slashing conditions, committee structure, and finality rules are protocol-specific. The amount staked does not automatically equal security; concentration, governance, client diversity, and the ability to exit or censor also matter.

Some PoS protocols provide explicit finality once a threshold of validators agrees. This finality still depends on assumptions about validator behavior and network conditions. A user should understand what a confirmation means on the particular chain rather than importing a generic definition from another.

PoS is not automatically more decentralized, fair, or safe than PoW. Compare the actual threat model, hardware and energy needs, validator barriers, governance, and recovery behavior. The mechanism is part of a larger distributed system and incentive design.
`
    },
    {
      id: "smart-contracts",
      title: "Smart contracts as programs over shared state",
      body: `
A **smart contract** is program code executed by nodes according to a blockchain's rules. It can hold state and define transitions, such as transferring a token when a valid transaction arrives. Because many nodes may re-execute or verify the computation, contracts are typically designed to be deterministic for the same state and inputs.

Smart contracts are not inherently intelligent and do not automatically enforce off-chain legal agreements. They implement programmed rules. If a contract has a bug, users may be unable to reverse a transaction through ordinary support. Some systems support upgrades through proxy patterns or governance, but those introduce privileged control and trust assumptions.

Contracts often interact with other contracts and external data feeds. Each interaction adds dependencies and potential failure modes. A call may revert, run out of resources, or observe state changed by another transaction. Developers use tests, audits, formal methods where appropriate, and staged deployments, but none guarantees zero defects.

Treat contract code as high-impact software. Minimize privileged functionality, document upgrade and pause controls, test edge cases, and make user actions legible. Never deploy a contract managing valuable assets solely because a small local demo worked.
`
    },
    {
      id: "gas-state",
      title: "Gas, fees and permanent state",
      body: `
Many smart-contract platforms meter computation or storage using **gas** or a similar resource unit. A transaction pays a fee based on protocol rules, network conditions, and resource use. This discourages unbounded work and allocates scarce block space, but fees can vary with demand and make a product unpredictable for users.

Contract code should avoid unnecessary computation and state growth. Storage may be much more expensive than a local variable because replicated nodes need to preserve or process it. A transaction can fail after consuming some resources, depending on platform rules, so applications should explain fee estimates and failure states.

The public, replicated nature of state creates privacy and deletion concerns. Encrypting a value before placing it on-chain does not guarantee future secrecy if keys can leak later, and ciphertext may remain permanently available to analyze. Do not put personal or confidential data on a public ledger without a careful legal and privacy review.

Fees and resource limits are not just implementation details; they shape product design. Batch operations where safe, keep large files off-chain, and store only the commitments or references required. The exact cost model is chain-specific and changes with protocol upgrades and congestion.
`
    },
    {
      id: "tokens",
      title: "Tokens, stable-value claims and governance",
      body: `
A **token** is a ledger-defined unit with rules for balances and transfers. Fungible tokens are interchangeable under their contract rules; non-fungible tokens represent individually identified entries. The token standard specifies interfaces and behavior, not the real-world value or legal rights associated with the token.

A **stablecoin** aims to track a reference value, often through reserves, collateral, redemption promises, or algorithmic mechanisms. The word "stable" is a goal, not a guarantee. Evaluate issuer, reserves, redemption rights, custody, jurisdiction, and failure scenarios. A token can lose its peg or become difficult to redeem.

Governance can be managed by a company, a multisignature group, token holders, a foundation, or a protocol process. Each approach has concentration, participation, and accountability trade-offs. Voting tokens do not ensure that decisions represent all affected users.

This lesson is about system mechanics, not investment advice. Token prices and incentives are volatile, and a technically valid transaction can still lose value or violate applicable rules. When studying a protocol, separate its code behavior, governance model, legal claims, and market speculation.
`
    },
    {
      id: "oracles",
      title: "Oracles and off-chain reality",
      body: `
An **oracle** supplies information from outside a blockchain to a contract. A contract cannot independently know a current exchange rate, weather reading, delivery event, or court judgment; a trusted party or oracle network reports that information. Consensus can agree that a report was submitted, but it cannot prove the real-world fact without additional trust assumptions.

Oracle designs include a single provider, multiple independent reporters, aggregation, dispute windows, and cryptographic attestations from source systems. More reporters can reduce some single-source risks but do not guarantee independence or truth. Data can be stale, manipulated upstream, or unavailable during an important transaction.

A robust design asks what happens if an oracle is late, wrong, or offline. Use bounds, freshness checks, circuit breakers, and fallback policies appropriate to the application. For high-impact actions, a human review or a conventional trusted service may be safer than pretending that a decentralized feed removes all trust.

This is the **oracle problem**: smart contracts can execute deterministic rules, but many valuable decisions depend on external facts. The same issue appears in ordinary software integrations, where an API response is evidence from a provider rather than unquestionable truth.
`
    },
    {
      id: "scaling-bridges",
      title: "Layer 2 systems, bridges and interoperability",
      body: `
Layer 1 refers to a base ledger protocol; **Layer 2** systems aim to process activity elsewhere while inheriting or anchoring some security from a base layer. Rollups, payment channels, and sidechains use different mechanisms and assumptions. A system described as Layer 2 does not automatically inherit every property of its base chain.

A rollup typically batches operations and posts data or proofs to a base chain. Optimistic designs rely on a challenge period; validity-proof designs submit cryptographic proofs that state transitions followed rules. Users must understand withdrawal delays, data availability, sequencer assumptions, and emergency recovery paths.

**Bridges** move assets or messages across networks by locking, burning, or representing value under another protocol. They connect systems with different consensus and trust assumptions, creating a complex security boundary. A compromise of bridge validators, contracts, or verification logic can affect many users.

Interoperability is useful but not free. Before using a bridge, identify who controls keys, how messages are verified, what happens during an outage, and whether a wrapped asset depends on another custodian or contract. Prefer conservative exposure limits and current independent risk analysis.
`
    },
    {
      id: "when-blockchain",
      title: "When a blockchain is useful—and when it is not",
      body: `
A blockchain may be useful when several parties need a shared transaction history, do not want one party to control all updates, and can accept the protocol's latency, fees, public visibility, and governance model. The requirement for multiple independent writers is important; a conventional database with clear ownership is often simpler and cheaper.

Ask who needs to write, who needs to read, who can validate, what data must be private or deletable, and what happens when participants disagree. Compare a relational database, an append-only event log, a signed audit trail, and a permissioned ledger before selecting a public chain.

A blockchain does not remove trust; it changes where trust sits—in code, validators, keys, bridges, or governance. It may make auditability easier while making correction and data deletion harder. The design should state the threat model and recovery process instead of claiming that decentralization solves every problem.

For student projects, model transaction flow and failure behavior before interacting with real funds. Use local development networks and test tokens, protect keys, and clearly label simulations. Never treat a feature demo, a token price, or a "decentralized" label as evidence of safety or investment value.
`
    }
  ],
  quiz: [
    { q: "What does a blockchain hash link primarily help provide?", choices: ["A tamper-evident connection between blocks under the protocol's rules.", "Proof that every off-chain fact is true.", "Automatic confidentiality for public data.", "A guarantee that forks cannot happen."], answer: 0, explain: "Hash links make edits detectable; consensus and social/protocol rules determine accepted history." },
    { q: "What does a wallet usually manage?", choices: ["Keys used to create and sign transactions, rather than coins stored inside the app.", "A private copy of the entire internet.", "A guarantee of account recovery.", "The legal identity of the user."], answer: 0, explain: "Ledger state records assets or permissions; a wallet manages keys and transaction interaction." },
    { q: "What does a digital signature establish in a blockchain transaction?", choices: ["That the transaction verifies under a key controlling the relevant address.", "That the transaction is legally correct.", "That the key belongs to a named person.", "That the transaction will be included immediately."], answer: 0, explain: "A signature proves control of a key under the protocol, not identity, truth, or inclusion." },
    { q: "What is a mempool?", choices: ["A node's local set of valid transactions not yet included in a block.", "A permanent backup of every wallet.", "A smart-contract programming language.", "A hardware security module."], answer: 0, explain: "Mempool contents can differ among nodes and do not guarantee confirmation." },
    { q: "How is proof of work secured at a high level?", choices: ["Block proposals require costly computation that is easier to verify.", "All users reveal their private keys.", "Transactions are encrypted so validators cannot see them.", "A single administrator approves every block."], answer: 0, explain: "PoW raises the cost of proposing history under its computational and network assumptions." },
    { q: "What does proof of stake rely on?", choices: ["Protocol rules tied to committed stake, validators, and incentives or penalties.", "The absence of economic assumptions.", "A random user with no validation rules.", "A guarantee of equal ownership."], answer: 0, explain: "PoS designs differ but generally use stake and protocol rules to select and discipline validators." },
    { q: "What is a smart contract?", choices: ["Program code that changes shared ledger state according to protocol rules.", "A legally enforceable contract in every jurisdiction.", "A human-readable promise with no execution.", "A private database."], answer: 0, explain: "Smart contracts execute programmed state transitions; legal status and correctness are separate questions." },
    { q: "What does gas commonly meter?", choices: ["Computation or storage resources used by a transaction.", "The market value of a token.", "The user's legal identity.", "The strength of a password."], answer: 0, explain: "Resource metering limits work and informs transaction fees under chain-specific rules." },
    { q: "What is the oracle problem?", choices: ["Consensus can verify submitted data but cannot by itself prove an off-chain fact is true.", "Blockchains cannot use cryptography.", "Every database query is public.", "Wallets cannot sign transactions."], answer: 0, explain: "External information requires trust and freshness assumptions even when stored on a ledger." },
    { q: "Why are bridges a significant trust boundary?", choices: ["They connect networks with different consensus and verification assumptions.", "They automatically remove all fees.", "They make public data private.", "They guarantee identical security across chains."], answer: 0, explain: "Bridge contracts, validators, and message verification add additional failure modes." },
    { q: "When is a conventional database often the better choice?", choices: ["When one organization can own updates and needs simpler, private, efficient data management.", "Whenever data must be replicated.", "Never; databases cannot be audited.", "Only when there are no users."], answer: 0, explain: "A blockchain is not necessary when a trusted operator can meet requirements with a simpler database." },
    { q: "Does a valid signature prove a transaction is safe or a user understood it?", choices: ["No; it proves a key signed particular bytes under the protocol.", "Yes, every signature proves informed consent.", "Yes, signatures remove contract bugs.", "Only if the fee is high."], answer: 0, explain: "User interfaces, key custody, contract correctness, and intent are separate concerns." }
  ],
  cards: [
    { id: "blockchain", front: "What is a blockchain at a high level?", back: "A replicated ledger of blocks linked by hashes, with protocol rules and consensus determining accepted updates." },
    { id: "merkle", front: "What does a Merkle tree enable?", back: "Compact proofs that an item belongs to a committed set, verified against a trusted root hash." },
    { id: "wallet", front: "What does a wallet actually hold or manage?", back: "Keys and tools for signing transactions; ledger state records balances or contract permissions." },
    { id: "custody", front: "Custodial vs. self-custody wallet?", back: "A custodian controls keys for users; self-custody gives key responsibility and recovery duties to the user." },
    { id: "mempool", front: "What is a mempool?", back: "A node's local view of valid transactions waiting for inclusion; nodes may have different contents." },
    { id: "finality", front: "What does finality mean?", back: "The confidence or protocol guarantee that an included transaction will not be reversed, which varies by chain." },
    { id: "pow", front: "What is proof of work?", back: "A consensus mechanism requiring computational work that is costly to produce and easy to verify." },
    { id: "pos", front: "What is proof of stake?", back: "A family of protocols using committed stake, validator rules, incentives, and possible penalties." },
    { id: "smart-contract", front: "What is a smart contract?", back: "Program code that executes state transitions under a blockchain's protocol rules; it is not automatically a legal contract." },
    { id: "gas", front: "What is gas?", back: "A protocol-specific resource measure for computation or storage that contributes to transaction fees." },
    { id: "oracle", front: "What is the oracle problem?", back: "Consensus can agree on submitted external data but cannot itself establish the real-world fact's truth." },
    { id: "rollup", front: "What is a rollup at a high level?", back: "A scaling system that batches execution and posts data or proofs to a base chain under additional assumptions." },
    { id: "bridge", front: "Why are bridges risky?", back: "They connect different networks and depend on additional contracts, validators, keys, and message verification." },
    { id: "use-case", front: "When might a blockchain be useful?", back: "When independent parties need a shared update history without one party controlling every write and can accept costs and governance trade-offs." },
    { id: "not-investment", front: "Does a blockchain lesson endorse buying tokens?", back: "No. It teaches systems mechanics; token value is volatile and technical validity does not imply financial or legal safety." }
  ]
});
