// FortHash site content. Copy source: Pankaj's page drafts in #forthash (Dec 16–17, 2026).
// Positioning: cybersecurity for systems that move money (banks, fintech, Web3), post-quantum first.

export const numbers = [
  ['$13B+', 'Transacted on products we’ve built and secured'],
  ['75+', 'Strategists and engineers'],
  ['3', 'Offices. San Francisco, Melbourne and Hyderabad']
];

export const industries = [
  {
    slug: 'banks', number: '01', name: 'Banks and financial institutions', art: 'pantheon',
    card: 'Core banking, payment messaging, HSM-backed PKI and records that must stay confidential for decades.',
    line: 'Systems that run for decades, on cryptography that expires in 2030.',
    stakes: ['Records that must stay confidential long after a quantum computer can break today’s encryption', 'PKI and HSMs that take years to replace', 'Vendor software with hard-coded algorithms'],
    tests: ['Post-quantum readiness', 'Cryptographic review', 'Penetration testing of internet and mobile banking', 'Security architecture for new platforms'],
    fixes: ['Migration support for PKI, TLS and key management', 'Engineers working with your teams and vendors through each change']
  },
  {
    slug: 'fintech', number: '02', name: 'Fintech and payments', art: 'portunus',
    card: 'Customer-facing apps, partner APIs, card and real-time payment flows, and the cloud underneath.',
    line: 'Your product is an API that moves money. We test it the way an attacker would.',
    stakes: ['Authorisation gaps that let one customer reach another’s account', 'Payment logic that can be replayed, raced or reversed', 'Partner integrations and cloud permissions that widen the blast radius'],
    tests: ['Web, mobile and API penetration testing', 'Payment and ledger logic', 'Cloud and CI/CD configuration', 'Token and key management'],
    fixes: ['Code-level fixes paired with your engineers', 'Retests before your next release']
  },
  {
    slug: 'web3', number: '03', name: 'Web3 and digital assets', art: 'colosseum',
    card: 'Custody, tokenisation, settlement and the contracts that hold client assets.',
    line: 'For banks and fintechs adding digital assets, and for teams building onchain.',
    stakes: ['Custody and signing systems where one key moves client funds', 'Contracts and settlement logic that can’t be patched after deployment', 'Bridges, oracles and offchain services the contracts trust'],
    tests: ['Smart contract and protocol audits', 'Custody and signing review', 'Post-quantum exposure of onchain keys'],
    fixes: ['Contract and signer changes built with your team', 'Verification before redeployment']
  }
];

// The "Where a bank's cryptography actually lives" block (Home) and the post-quantum service example share this.
export const cryptoFindings = {
  kind: 'table', title: 'Where a bank’s cryptography actually lives.',
  intro: 'Most institutions can’t list every place RSA and ECC are used. They sit in TLS, internal service certificates, HSMs, payment messaging, card systems, token signing and vendor software nobody has opened in years.',
  head: ['Where', 'What we find'], caption: 'Typical findings',
  rows: [['Internal APIs', 'mTLS with RSA-2048 certificates'], ['Customer sessions', 'Tokens signed with RS256'], ['Backups', 'Data keys wrapped with RSA'], ['Vendor software', 'Hard-coded algorithms with no upgrade path']],
  check: 'Take the longest retention period you have and add the years a migration will take. If the total runs past 2035, that data is already exposed.',
  reference: ['NIST: post-quantum cryptography', 'https://csrc.nist.gov/projects/post-quantum-cryptography']
};

export const services = [
  {
    slug: 'post-quantum-readiness', name: 'Post-quantum readiness', short: 'Post-quantum', number: '01', art: 'pantheon',
    headline: 'Post-quantum readiness',
    description: 'Find every place RSA and ECC protect your data, rank the exposure and plan the migration.',
    summary: 'Inventory every use of RSA and ECC, rank it by exposure and plan the move to NIST’s new standards.',
    tags: ['RSA & ECC', 'NIST PQC', 'Migration'],
    scope: [['Inventory', 'Algorithms, keys, certificates and libraries, by system.'], ['Data lifetime', 'How long each data set must stay confidential.'], ['Dependencies', 'HSMs, vendors and partners that limit what can change.']],
    methods: ['Configuration and code analysis', 'Handshake and traffic capture', 'PKI and certificate review', 'Hybrid rollout validation'],
    suitable: ['Banks', 'Payment networks', 'Long-lived records'],
    example: cryptoFindings
  },
  {
    slug: 'cryptographic-review', name: 'Cryptographic review', short: 'Cryptography', number: '02', art: 'jove',
    headline: 'Cryptographic review',
    description: 'Check that signing, key management and encryption deliver the guarantees they claim.',
    summary: 'Check that signing, key management and encryption deliver what they claim.',
    tags: ['Signatures', 'Key management', 'Encryption'],
    scope: [['Security properties', 'What the scheme must prove, hide or prevent.'], ['Verification logic', 'Which inputs and edge cases the verifier accepts.'], ['Key lifecycle', 'Generation, storage, rotation and destruction.']],
    methods: ['Specification review', 'Implementation analysis', 'Boundary-case testing', 'Integration review'],
    suitable: ['Signature schemes', 'Key management', 'Cryptographic integrations'],
    example: {
      kind: 'facts', title: 'Signed authorisation boundaries',
      intro: 'A signed withdrawal request should authorise one recipient, amount and intended deployment.',
      facts: [['Signing domain', 'chainId, verifyingContract', true], ['Signed request', 'recipient, amount, nonce, deadline', true], ['Application checks', 'Consume nonce and enforce deadline']],
      check: 'Change the domain or request without re-signing, and try an already-used nonce. Each attempt should be rejected.',
      reference: ['EIP-712: typed data signing', 'https://eips.ethereum.org/EIPS/eip-712']
    },
    faqs: [['What should we provide?', 'The specification, security assumptions, implementation, test vectors and documentation explaining how the scheme is used in your application.'], ['Does a review prove a system is secure?', 'An assessment documents the agreed scope, methods, findings and limitations. Any formal proof requires its own explicit specification and scope.'], ['Can you review only the integration?', 'Yes. A focused engagement can examine how an existing scheme is used, including verification, serialisation, key handling and application assumptions.']]
  },
  {
    slug: 'penetration-testing', name: 'Penetration testing', short: 'Pentesting', number: '03', art: 'portunus',
    headline: 'Penetration testing',
    description: 'Manual testing of the apps, APIs and cloud that hold customer money and data.',
    summary: 'Manual testing of web and mobile banking, partner APIs and cloud.',
    tags: ['Web & mobile', 'APIs', 'Cloud'],
    scope: [['Authorisation', 'Who can read or move what, per customer and per role.'], ['Business logic', 'Transfers, refunds, limits and race conditions.'], ['Exposure', 'Cloud identities, secrets and the build pipeline.']],
    methods: ['Web and mobile app testing', 'API testing against the OWASP API Security Top 10', 'Cloud configuration review', 'Retest of every finding'],
    suitable: ['Internet & mobile banking', 'Payment APIs', 'Partner integrations'],
    example: {
      kind: 'trace', title: 'One customer, another’s account',
      intro: 'An API returns a loan record by its ID without checking who is asking.',
      steps: ['Sign in as customer A', 'Request a loan record using customer B’s ID', 'Receive customer B’s record'],
      check: 'Repeat every object lookup with another customer’s identifier. Each request should be refused.',
      reference: ['OWASP API1:2023, broken object level authorisation', 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/']
    }
  },
  {
    slug: 'security-architecture-review', name: 'Security architecture review', short: 'Architecture', number: '04', art: 'colosseum',
    headline: 'Security architecture review',
    description: 'Find design flaws before they become code. For new platforms, migrations and major releases.',
    summary: 'Threat models and design reviews for new platforms, before they’re built.',
    tags: ['Threat modelling', 'Design review', 'Trust boundaries'],
    scope: [['Trust boundaries', 'Where data and authority cross between systems.'], ['Threat model', 'Who would attack this, and what they would want.'], ['Failure modes', 'What happens when a dependency is compromised or down.']],
    methods: ['Architecture walkthroughs', 'Threat modelling', 'Data flow and key flow mapping', 'Design review against your threat model'],
    suitable: ['New platforms', 'Migrations', 'Major releases']
  },
  {
    slug: 'smart-contract-audits', name: 'Smart contract and protocol audits', short: 'Web3', number: '05', art: 'jove',
    headline: 'Smart contract and protocol audits',
    description: 'Contracts, custody and settlement systems for digital asset programmes.',
    summary: 'Contracts, custody and settlement systems for digital asset programmes.',
    tags: ['Solidity', 'Custody', 'Settlement'],
    scope: [['Access control', 'Who can move funds, change parameters or upgrade.'], ['State transitions', 'Deposits, withdrawals and external calls.'], ['System boundaries', 'Oracles, bridges, signers and offchain services.']],
    methods: ['Manual code review', 'Targeted fuzzing', 'Invariant testing', 'Fix verification'],
    suitable: ['Tokenisation', 'Custody & signing', 'Bridges & settlement'],
    example: {
      kind: 'trace', title: 'Withdrawal callbacks',
      intro: 'A vault sends ETH before clearing the caller’s withdrawal credit.',
      steps: ['Read the recorded credit', 'Send ETH to the caller', 'Clear the recorded credit'],
      check: 'Test whether a recipient callback can spend the same credit again before it is cleared.',
      reference: ['Solidity: reentrancy', 'https://docs.soliditylang.org/en/latest/security-considerations.html#reentrancy']
    },
    faqs: [['What code should we share?', 'A specific commit, the contracts in scope, build instructions, tests and architecture documentation. Include any known issues and external dependencies.'], ['How is a protocol review different from a contract audit?', 'A contract audit examines implementation. A protocol review also examines system design, economic assumptions and interactions between components. They can be scoped together.'], ['Is the review limited to contracts?', 'No. The scope can include the custody, signing and offchain services that influence onchain behaviour. We agree the components and access before starting.']]
  }
];

// Old service URLs merged into the Web3 audits page.
export const redirects = [
  ['/services/protocol-security/', '/services/smart-contract-audits/'],
  ['/services/web3-infrastructure/', '/services/smart-contract-audits/']
];

export const planningFaqs = [
  ['When should we start?', 'During release planning. A review works best with a stable snapshot and time set aside for fixes.'],
  ['What should we share?', 'The systems or code in scope, architecture, environments and target timeline. For private systems, describe the scope first so we can agree access.'],
  ['How is the engagement priced?', 'Scope and timing set the price. We agree the boundaries first, then send a fixed quote.'],
  ['Can you help us fix what you find?', 'Yes. Remediation support can be added to any review, or started after the report. Our engineers work with yours until each finding is closed.']
];

export const guides = [
  {
    slug: 'prepare-for-a-security-review', category: 'Audit readiness', topic: 'Application security', title: 'How to prepare for a security audit', summary: 'Five things to prepare before a review starts.', time: '3 min',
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
    slug: 'think-in-invariants', category: 'Protocol testing', topic: 'Web3 and digital assets', title: 'Writing invariants for protocol tests', summary: 'Turn protocol assumptions into testable properties.', time: '3 min',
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
  ['Scope', 'Agree the systems, boundaries and timeline.'],
  ['Examine', 'Challenge the implementation and its assumptions.'],
  ['Report', 'Reproduce findings. Explain the impact.'],
  ['Fix and verify', 'Help your engineers fix what we found if you need it. Retest every fix against the original finding.']
];

export const principles = [
  ['Think like an adversary', 'Follow the unexpected paths and question the assumptions.'],
  ['Prove every finding', 'Connect the vulnerability, the evidence and the practical impact.'],
  ['Stay close to the code', 'Work with your engineers through review and remediation.']
];

export const footerAbout = 'Independent security for banks, fintech and Web3. Post-quantum readiness, cryptographic review and penetration testing. We find the issues and help your engineers fix them.';
