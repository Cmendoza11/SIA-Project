module.exports = [
  {
    num: '2.1', fig: '1', png: '01-system-architecture.png', orientation: 'portrait', category: 'Architecture',
    title: 'System Architecture Diagram',
    caption: 'System Architecture of the Vertex Commerce ERP',
    purpose: 'Layers of the system: users, React storefront and admin panel, the EverShop request pipeline, commerce modules, platform services, the team-built Accounting module, the shared PostgreSQL database, external services and the Docker deployment.'
  },
  {
    num: '2.2', fig: '2', png: '02-class-diagram.png', orientation: 'portrait', category: 'UML structural',
    title: 'Class Diagram',
    caption: 'Class Diagram of the Accounting Domain',
    purpose: 'Classes of the accounting domain (account, journal entry, journal line, settings, account roles), the services that create them, and their links to the EverShop order, customer, payment and admin-user classes.'
  },
  {
    num: '2.3', sub: '2.3.1', fig: '3', png: '03a-context-diagram.png', orientation: 'portrait', category: 'Data flow (DSS)',
    title: 'Data-Flow Diagram (Decision Support System)',
    subtitle: 'Context Diagram — Level 0',
    caption: 'Context Diagram (DFD Level 0)',
    purpose: 'The whole ERP as one process and the data it exchanges with customers, operations staff, accountants, management and the payment gateways.',
    dictionary: true
  },
  {
    sub: '2.3.2', fig: '4', png: '03-data-flow-diagram.png', orientation: 'portrait', category: 'Data flow (DSS)',
    subtitle: 'Level 1 Diagram — Decision Support',
    title: 'Data-Flow Diagram — Level 1',
    caption: 'Data-Flow Diagram Level 1 (Decision Support System)',
    purpose: 'Seven processes and five data stores. Orders and payment events feed automatic posting; posted entries and the chart of accounts feed the summary that gives management balances, revenue and cash position for decisions.'
  },
  {
    num: '2.4', fig: '5', png: '04-use-case-diagram.png', orientation: 'portrait', category: 'UML behavioral',
    title: 'Use Case Diagram',
    caption: 'Use Case Diagram',
    purpose: 'What each actor can do: customers shop and pay, operations staff capture, cancel, refund and ship, accountants keep the books, management views balances, administrators manage users and settings. Store use cases include the matching automatic ledger posting.'
  },
  {
    num: '2.5', fig: '6', png: '05-activity-diagram.png', orientation: 'portrait', category: 'UML behavioral',
    title: 'Activity Diagram',
    caption: 'Activity Diagram — Order-to-Ledger Process',
    purpose: 'The order-to-ledger workflow across four swimlanes (Customer, EverShop Store, Operations Staff, Accounting), with the COD and online-payment branches and the posting done at each step.'
  },
  {
    num: '2.6', fig: '7', png: '06-sequence-diagram.png', orientation: 'portrait', category: 'UML interaction',
    title: 'Sequence Diagram',
    caption: 'Sequence Diagram — Capture COD Payment and Post to Ledger',
    purpose: 'Time-ordered messages when staff mark a COD order as paid: the payment status update and the accounting event share one transaction, then the event manager posts the payment entry.'
  },
  {
    num: '2.7', fig: '8', png: '07-profile-diagram.png', orientation: 'portrait', category: 'UML structural',
    title: 'Profile Diagram',
    caption: 'Profile Diagram — VertexERP UML Profile',
    purpose: 'The VertexERP UML profile: eight stereotypes that describe EverShop building blocks (module, route, middleware, subscriber, migration, GraphQL type, ledger account, auto-posted entry), the metaclasses they extend, and real elements they are applied to.'
  },
  {
    num: '2.8', fig: '9', png: '08-state-machine-diagram.png', orientation: 'portrait', category: 'UML behavioral',
    title: 'State Machine Diagram',
    caption: 'State Machine Diagram — Order and its Ledger Postings',
    purpose: 'The states of an order (New, Processing, Completed, Closed, Canceled) and the journal entry posted on each transition.'
  },
  {
    num: '2.9', fig: '10', png: '09-communication-diagram.png', orientation: 'portrait', category: 'UML interaction',
    title: 'Communication Diagram',
    caption: 'Communication Diagram — Customer Places a COD Order',
    purpose: 'The objects that collaborate when a customer places a COD order and the numbered messages between them, from the checkout request to the sale entry saved in the ledger.'
  },
  {
    num: '2.10', fig: '11', png: '10-timing-diagram.png', orientation: 'portrait', category: 'UML interaction',
    title: 'Timing Diagram',
    caption: 'Timing Diagram — COD Order #10001 from Checkout to Ledger',
    purpose: 'How staff activity, order status, payment status, the event record and the ledger change over time for one COD order, with duration constraints.'
  },
  {
    num: '2.11', fig: '12', png: '11-interaction-overview-diagram.png', orientation: 'portrait', category: 'UML interaction',
    title: 'Interaction Overview Diagram',
    caption: 'Interaction Overview Diagram — Order Lifecycle',
    purpose: 'The order lifecycle as a control flow of referenced interactions (place order, capture, deliver, cancel, refund and their postings) ending with an inline interaction for reviewing journal entries.'
  },
  {
    num: '2.12', fig: '13', png: '12-object-diagram.png', orientation: 'portrait', category: 'UML structural',
    title: 'Object Diagram',
    caption: 'Object Diagram — Snapshot after COD Order #10001 was Paid',
    purpose: 'A snapshot of real objects after order #10001 (₱130.00) was placed and paid: sale entry JE-000001, payment entry JE-000002, their lines and the accounts they post to.'
  },
  {
    num: '2.13', fig: '14', png: '13-deployment-diagram.png', orientation: 'portrait', category: 'UML structural',
    title: 'Deployment Diagram',
    caption: 'Deployment Diagram',
    purpose: 'Where the software runs: browsers on customer and staff devices, the Docker host on a Singapore-region VM with the app and database containers, external payment and mail services, and nightly backups.'
  },
  {
    num: '2.14', fig: '15', png: '14-composite-structure-diagram.png', orientation: 'portrait', category: 'UML structural',
    title: 'Composite Structure Diagram',
    caption: 'Composite Structure of the Accounting Module',
    purpose: 'The inside of the Accounting module: its ports, its parts (REST handlers, pages, resolvers, subscribers, hook, services, migrations) and the connectors between them.'
  },
  {
    num: '2.15', fig: '16', png: '15-component-diagram.png', orientation: 'portrait', category: 'UML structural',
    title: 'Component Diagram',
    caption: 'Component Diagram',
    purpose: 'The replaceable components of the system grouped by layer, and the dependencies between presentation, EverShop core, commerce modules, the Accounting component, platform services and data access.'
  }
];
