export const services = [
  {
    slug: 'smart-contract-audits', name: 'Smart contract audits', short: 'Smart contracts', number: '01', icon: 'scan',
    headline: 'Smart contract audits', description: 'Adversarial review of the code that holds your users’ assets.',
    summary: 'Contract logic, permissions, and state transitions.', tags: ['Solidity', 'EVM', 'Fuzzing'], diagram: ['Permissions', 'Contract logic', 'Asset flows'],
    scope: [['Authorization', 'Who can move funds, change parameters, or upgrade the system?'], ['State transitions', 'How do deposits, withdrawals, and external calls change shared state?'], ['Edge cases', 'Where do rounding, unusual tokens, and unexpected inputs break assumptions?']],
    methods: ['Manual code review', 'Targeted fuzzing', 'Invariant testing', 'Fix verification'],
    suitable: ['Pre-launch contracts', 'Contract upgrades', 'Vaults & token systems'],
    example: {
      kind: 'trace', title: 'Withdrawal callbacks',
      intro: 'A vault sends ETH before clearing the caller’s withdrawal credit.',
      steps: ['Read the recorded credit', 'Send ETH to the caller', 'Clear the recorded credit'],
      check: 'Test whether a recipient callback can spend the same credit again before it is cleared.',
      reference: ['Solidity: reentrancy', 'https://docs.soliditylang.org/en/latest/security-considerations.html#reentrancy']
    },
    faqs: [['What code should we share?', 'A specific commit, the contracts in scope, build instructions, tests, and architecture documentation. Include any known issues and external dependencies.'], ['Can you review an upgrade?', 'Yes. Share the previous implementation, proposed changes, upgrade mechanism, and storage layout so we can scope the differences.'], ['What do we receive?', 'A scoped assessment with reproducible findings, impact, recommendations, and the state of remediation after the agreed verification pass.']]
  },
  {
    slug: 'protocol-security', name: 'Protocol security', short: 'Protocols', number: '02', icon: 'layers',
    headline: 'Protocol security reviews', description: 'Review the incentives, dependencies, and interactions your protocol relies on.',
    summary: 'Economic design, dependencies, and protocol interactions.', tags: ['DeFi', 'Threat modeling', 'Architecture'], diagram: ['Market inputs', 'Protocol rules', 'Economic outcomes'],
    scope: [['Economic assumptions', 'What happens when liquidity, prices, or participant behavior change?'], ['Dependencies', 'How do oracles, integrations, and governance affect the protocol?'], ['Attack paths', 'Which combinations of otherwise valid actions create unsafe outcomes?']],
    methods: ['Architecture review', 'Threat modeling', 'Scenario analysis', 'Adversarial testing'],
    suitable: ['Lending protocols', 'DEXs & liquidity systems', 'Governance & staking'],
    example: {
      kind: 'facts', title: 'Stale collateral prices',
      intro: 'A new borrow is requested using a collateral price older than the configured limit.',
      facts: [['Price age', '45 minutes'], ['Example age limit', '30 minutes'], ['Requested action', 'New borrowing']],
      check: 'Exercise the borrow and liquidation paths against the protocol’s defined stale-price policy.',
      reference: ['Chainlink: data freshness', 'https://docs.chain.link/data-feeds/overview#check-the-timestamp-of-the-latest-answer']
    },
    faqs: [['How is this different from a contract audit?', 'A contract audit examines implementation. A protocol review also examines system design, economic assumptions, and interactions between components. They can be scoped together.'], ['What helps define the scope?', 'Architecture diagrams, protocol specifications, parameter ranges, dependency lists, and the properties you expect to hold under stress.'], ['Can we start before the code is complete?', 'A design review can begin with a specification. Implementation testing requires a sufficiently stable code snapshot.']]
  },
  {
    slug: 'web3-infrastructure', name: 'Web3 infrastructure', short: 'Infrastructure', number: '03', icon: 'cube',
    headline: 'Web3 infrastructure reviews', description: 'Examine the boundaries between your onchain and offchain systems.',
    summary: 'Bridges, signing flows, and operational trust boundaries.', tags: ['Cross-chain', 'Signing', 'Trust boundaries'], diagram: ['Offchain services', 'Authorization', 'Onchain execution'],
    scope: [['Message validation', 'Which messages are accepted, authenticated, and replay-protected?'], ['Signing flows', 'Where do keys, permissions, and transaction approval meet?'], ['System boundaries', 'What can a compromised service or dependency influence?']],
    methods: ['Architecture mapping', 'Permission review', 'Failure-mode analysis', 'Integration testing'],
    suitable: ['Bridges & messaging', 'Wallet infrastructure', 'Protocol backends'],
    example: {
      kind: 'delivery', title: 'Replaying a bridge message',
      intro: 'An authenticated bridge message has already completed its asset transfer. A relayer submits it again.',
      deliveries: [['First successful delivery', 'Transfer once'], ['Same message after success', 'No second transfer']],
      check: 'Replay the same authenticated message and check that its consumption prevents another asset movement.',
      reference: ['Hyperlane: Mailbox implementation', 'https://github.com/hyperlane-xyz/hyperlane-monorepo/blob/main/solidity/contracts/Mailbox.sol']
    },
    faqs: [['Is the review limited to contracts?', 'The scope can include the supporting services and signing infrastructure that influence onchain behavior. We agree the components and access requirements before starting.'], ['Do you operate validators?', 'This service focuses on reviewing security architecture and implementation. Infrastructure operation is a separate activity.'], ['How should we handle private infrastructure?', 'Describe the architecture and intended scope first. We can agree a suitable access arrangement before sharing sensitive implementation details.']]
  },
  {
    slug: 'cryptographic-review', name: 'Cryptographic review', short: 'Cryptography', number: '04', icon: 'shield',
    headline: 'Cryptographic reviews', description: 'Test the assumptions connecting cryptographic design to real implementation.',
    summary: 'Signatures, proofs, and implementation assumptions.', tags: ['Signatures', 'Zero-knowledge', 'Verification'], diagram: ['Security assumptions', 'Proof or signature', 'Verifier logic'],
    scope: [['Security properties', 'What must the scheme prove, preserve, or keep private?'], ['Verification logic', 'Which inputs, encodings, and boundary cases does the verifier accept?'], ['Integration', 'How do key handling and application logic affect the intended guarantees?']],
    methods: ['Specification review', 'Implementation analysis', 'Boundary-case testing', 'Integration review'],
    suitable: ['Signature schemes', 'Proof verification', 'Cryptographic integrations'],
    example: {
      kind: 'authorization', title: 'Signed authorization boundaries',
      intro: 'A signed withdrawal request should authorize one recipient, amount, and intended deployment.',
      facts: [['Signing domain', 'chainId, verifyingContract', true], ['Signed request', 'recipient, amount, nonce, deadline', true], ['Application checks', 'Consume nonce and enforce deadline']],
      check: 'Change the domain or request without re-signing, and try an already-used nonce. Each attempt should be rejected.',
      reference: ['EIP-712: typed data signing', 'https://eips.ethereum.org/EIPS/eip-712']
    },
    faqs: [['What should we provide?', 'The specification, security assumptions, implementation, test vectors, and documentation explaining how the scheme is used in your application.'], ['Does a review prove a system is secure?', 'An assessment documents the agreed scope, methods, findings, and limitations. Any formal proof requires its own explicit specification and scope.'], ['Can you review only the integration?', 'Yes. A focused engagement can examine how an existing scheme is used, including verification, serialization, key handling, and application assumptions.']]
  }
];

export const guides = [
  {
    slug: 'prepare-for-a-security-review', category: 'Audit readiness', title: 'How to prepare for a security audit', summary: 'Five things to prepare before a review starts.', time: '3 min', icon: 'scan',
    intro: 'Prepare these five items before the review begins.',
    sections: [
      ['Pin the code', 'Choose the commit and components to review. Include build instructions, compiler settings, and dependency versions. Track later changes separately.'],
      ['Map the system', 'Show contracts, privileged roles, integrations, and asset flows. Explain what the system assumes about each dependency.'],
      ['Write the properties', 'State what must always hold: who can change parameters, how assets are accounted for, and which operations must fail.'],
      ['Make tests reproducible', 'Provide a working test command, fixtures, and known failures. Explain what your tests cover and which assumptions they make.'],
      ['Leave room for fixes', 'Plan a remediation window and an agreed verification pass. Share existing concerns so the review starts with the full context.']
    ],
    takeaway: 'A scoped code snapshot + a system map + explicit security properties.',
    references: [['Ethereum: smart contract security', 'https://ethereum.org/developers/docs/smart-contracts/security/'], ['OpenZeppelin: access control', 'https://docs.openzeppelin.com/contracts/5.x/access-control']]
  },
  {
    slug: 'think-in-invariants', category: 'Protocol testing', title: 'Writing invariants for protocol tests', summary: 'Turn protocol assumptions into testable properties.', time: '3 min', icon: 'layers',
    intro: 'An invariant is a property expected to hold across relevant states and actions. Start with the property, then design the test.',
    sections: [
      ['Choose a precise property', 'Replace “accounting is correct” with a relationship between recorded balances, liabilities, and assets. State the conditions under which it should hold.'],
      ['Identify the actions', 'List deposits, withdrawals, transfers, upgrades, and parameter changes that can affect the property. Include permissions and relevant ordering.'],
      ['Exercise sequences', 'Stateful invariant testing explores sequences of calls. Model the relevant actors and constrain inputs deliberately so the test reaches meaningful states.'],
      ['Inspect the failures', 'A failing assertion may reveal a bug in the protocol, the property, or the test model. Reduce the sequence and preserve a reproducible case.'],
      ['Review the assumptions', 'Passing tests cover the explored model and inputs. Revisit properties as the design, dependencies, and operating conditions change.']
    ],
    takeaway: 'Define the property. Model the actions. Investigate the counterexample.',
    references: [['Foundry: invariant testing', 'https://getfoundry.sh/forge/invariant-testing'], ['Ethereum: testing and security', 'https://ethereum.org/developers/docs/smart-contracts/security/']]
  }
];

export const process = [
  ['Scope', 'Agree the code, boundaries, and timeline.'],
  ['Examine', 'Challenge the implementation and its assumptions.'],
  ['Report', 'Reproduce findings. Explain the impact.'],
  ['Verify', 'Review fixes against the original findings.']
];
