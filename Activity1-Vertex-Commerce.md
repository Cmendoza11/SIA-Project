Name: Fajutagana, Kimberly
Year/Section: BSIT 3F2
Date: August 11, 2026

ACTIVITY 1: AS-IS BUSINESS PROCESS ARCHITECTURE DIAGRAM
VERTEX COMMERCE INC.

ACTIVITY OVERVIEW

Activity Title: AS-IS Business Process Architecture Modeling for Vertex Commerce Inc.

Objective: To create a fictional company context and model the current-state (AS-IS)
business process architecture for the company's online retail operations, which
currently run on a self-hosted EverShop 2.1.3 e-commerce platform (Express, React SSR,
PostgreSQL, GraphQL). This foundational activity establishes the baseline understanding
necessary for identifying pain points and proposing improvements later in the course.


================================================================================
PART 1: CREATE YOUR FICTIONAL COMPANY
================================================================================

COMPANY PROFILE

Company Name: Vertex Commerce Inc.
Industry: Retail E-Commerce - Consumer Electronics, Computer Peripherals, and
          Lifestyle Accessories
Year Founded: 2021
Headquarters Location: Ortigas Center, Pasig City, NCR, Philippines
Business Model: Direct-to-consumer online retail through an owned webstore, supported
                by marketplace and social selling channels
Order Volume: Approximately 3,200 orders per month; peaks of 900 orders per day during
              payday and double-date sales


COMPANY SIZE

- Total Employees: 120
- IT / Development Department Size: 7 (1 Technical Lead, 2 Full-stack Developers,
  1 Front-end Developer, 1 QA Analyst, 1 System Administrator, 1 IT Support)
- Staff Responsible for Administering the Platform: 5 (System Administrator,
  Technical Lead, 2 Merchandisers, 1 Operations Supervisor)


GEOGRAPHIC FOOTPRINT

Site                                    | Employees | Function
----------------------------------------|-----------|----------------------------------
Pasig City HQ & Main Warehouse           |    62     | Executive, merchandising, finance,
                                         |           | IT, main fulfillment center
Cebu City Satellite Warehouse            |    22     | Visayas fulfillment and returns
                                         |           | receiving
Davao City Pickup Hub                    |    12     | Mindanao pickup point and
                                         |           | last-mile handover
Remote Workers                           |    24     | CX agents, content writers,
                                         |           | two developers
----------------------------------------|-----------|----------------------------------
TOTAL                                    |   120     |


EMPLOYEE TYPES

Type                              | Count | Share | Examples
----------------------------------|-------|-------|-------------------------------------
Warehouse and fulfillment staff    |  48   |  40%  | Pickers, packers, inventory clerks,
                                   |       |       | quality checkers, returns receivers
Office workers                     |  30   |  25%  | Merchandisers, marketing, finance,
                                   |       |       | IT, management
Remote workers                     |  24   |  20%  | CX agents, content writers,
                                   |       |       | developers
Field / logistics coordinators     |  12   |  10%  | In-house riders, courier liaisons,
                                   |       |       | hub coordinators
Other support staff                |   6   |   5%  | Facilities, security coordination,
                                   |       |       | admin
----------------------------------|-------|-------|-------------------------------------
TOTAL                              | 120   | 100%  |


PLATFORM IMPLEMENTATION DETAILS

- Core System: EverShop 2.1.3 - open-source modular monolith e-commerce platform,
  GPL-3.0
- Years Using the Platform: 2 years (migrated from a hosted storefront builder in 2024)
- Deployment Model: Self-hosted, containerized with Docker Compose
- Hosting Location: Company cloud virtual machine, Singapore region; nightly PostgreSQL
  dump to object storage
- Application Stack: Node.js 20, Express, React 18 with server-side rendering and
  hydration, PostgreSQL 13, GraphQL, webpack 5 with SWC, Tailwind CSS
- Application Type: Multi-page application - every route returns a full HTML response
  and hydrates on the client; there is no client-side router
- Active Modules: catalog, checkout, oms, customer, promotion, tax, cms, pageBuilder,
  blog, auth, setting, cod, paypal, stripe
- File Storage: file_storage set to "local" - product images written to the application
  server's own disk, no CDN

Primary Users of the Platform:
- Customers - storefront browsing, search, cart, checkout, account, order list, and
  order tracking
- Customer Experience (CX) Agents - order lookup, customer records, order status
  updates, cancellations
- Merchandisers - products, categories, collections, attributes, pricing, CMS pages
  and widgets
- Warehouse and Operations Staff - order grid, shipment creation, tracking numbers,
  delivery marking
- Marketing - coupons, promotion landing pages, page builder content, blog posts
- Finance - order exports, payment status, tax settings
- System Administrator and Developers - configuration, extensions, migrations,
  deployment
- Management - admin dashboard sales figures


CURRENT INTEGRATIONS

Card Payment System:
Stripe Payment Gateway
Used to process online credit and debit card payments. The customer is redirected to
Stripe and returned to the store, and the payment status is written back to the order
automatically.

Digital Wallet Payment System:
PayPal Payment Gateway
Used to accept wallet and card payments through PayPal. The order's payment status is
updated automatically when the customer completes or cancels the transaction.

Cash Payment Method:
Cash on Delivery
Used to collect payment from the customer upon delivery of the parcel. The order
remains unpaid in the system until a staff member marks it as paid after the rider
remits the collection.

Email Notification System:
SMTP Mail Service
Used to send transactional emails to customers. Only three notifications are
configured - order confirmation, customer welcome, and password reset.

Delivery and Courier Services:
J&T Express, LBC, Flash Express, and In-House Riders
Used to deliver parcels to customers. Bookings are made on each courier's own portal
and the tracking number is copied into the shipment record by hand.

Marketplace and Social Selling Channels:
Shopee, Lazada, TikTok Shop, and Facebook Page
Used as additional sales channels. Orders and stock are managed separately on each
platform and re-encoded or reconciled manually.

Accounting System:
Company Accounting System
Used for financial records, sales reporting, cost of goods sold, and VAT filing.
Finance exports orders from the platform and rebuilds the figures in spreadsheets
before encoding them into the books.

Supplier and Procurement System:
Supplier Coordination through Email and Spreadsheets
Used to order stock from suppliers and monitor incoming deliveries. Nothing enters the
platform except the final stock quantity after the delivery is received.


CUSTOMIZATIONS CONFIGURED

Order Statuses:
- new -> processing -> completed -> closed, plus canceled
- Order status is NOT set by hand. It is derived from the payment status and shipment
  status through the configured psoMapping.

Payment Statuses:
- pending, paid, failed (with pending as the default on a new order)

Shipment Statuses:
- pending, shipped, delivered - each mapped to a phase used to roll up partial
  shipments to an order-level status

Operational Rules:
- reStockAfterCancellation: true - canceling an order returns its quantities to stock
  automatically
- Pricing set to tax-inclusive display with rounding at total level

Catalog Customization:
- Custom product attributes and attribute groups, curated collections, category tree,
  and a custom storefront theme built on the platform's theme system

Content and Marketing:
- Page Builder widgets on the homepage, CMS pages for policies, a blog for SEO,
  promotion coupons, and campaign landing pages

Email Notifications Enabled:
- Order confirmation
- Customer welcome
- Password reset

Carriers Registered:
- Default, FedEx, USPS, UPS - the platform's built-in list, none of which Vertex
  actually ships with


KNOWN STRENGTHS OF CURRENT IMPLEMENTATION

- One authoritative record for the catalog, customers, and orders - replacing three
  separate lists the company kept before 2024.
- Checkout is genuinely end-to-end automated: cart, tax, shipping selection, payment,
  order creation, and confirmation email happen with no staff involvement.
- Order status is derived from payment and shipment status rather than typed by a
  person, so it cannot silently disagree with reality inside the system.
- Stock is decremented at order placement and automatically returned on cancellation,
  preventing the double-selling that used to happen daily.
- Customers can look up and track their own orders, and guests can track by token,
  reducing basic status inquiries.
- The coupon and promotion engine supports campaign pricing without a developer.
- Merchandisers publish products, categories, homepage widgets, and CMS content
  without touching code.
- The platform is modular and event-driven - payment methods, carriers, order statuses,
  and subscribers can all be registered by an extension without forking the core.
- Open source with no license fee; the cost is the cloud VM and internal developer time.


TOP USER COMPLAINTS

- Products must be created one at a time in the admin; a 200-SKU supplier drop takes a
  merchandiser about three days. (P1)
- Product images sit on the application server's own disk, so image loading is slow on
  mobile and the media library is at risk on any server rebuild. (P2)
- Stock is a single number per product with no warehouse dimension, even though the
  company runs three physical sites. (P3)
- There is no purchase-order or supplier function, so reordering lives entirely in
  email and spreadsheets. (P4)
- Marketplace orders from Shopee, Lazada, and TikTok Shop are encoded by hand or not at
  all, so stock and sales figures never agree. (P5)
- Guest checkout orders are not linked to a customer account, so repeat buyers look
  like new customers. (P6)
- Nothing happens when a cart is abandoned - no reminder, no recovery. (P7)
- Cash-on-delivery orders stay unpaid in the system until someone marks them, so
  revenue is recognized days late. (P8)
- Stripe and PayPal payouts arrive net of fees and have to be matched to orders by hand
  every month. (P9)
- There is no state between "paid" and "shipped", so nobody outside the warehouse can
  tell whether an order has been picked or packed. (P10)
- The registered carriers are FedEx, USPS, and UPS; the company ships with J&T, LBC,
  Flash Express, and its own riders, so tracking links do not work. (P11)
- There is no returns or refund function at all - returns run on Messenger and a
  spreadsheet. (P12)
- Customers get an order confirmation and then silence until the parcel arrives; there
  is no dispatch notice and no SMS. (P13)
- Month-end sales, cost of goods, and tax figures are rebuilt in spreadsheets because
  nothing reaches the accounting book. (P14)


================================================================================
AS-IS SYSTEM LANDSCAPE (ARCHITECTURE OVERVIEW)
================================================================================

USERS (all access one self-hosted application over HTTPS):
  Customers | CX Agents | Merchandisers | Warehouse Ops | Finance
                              |
                              v
  +-------------------------------------------------------------+
  |          EVERSHOP 2.1.3 - SELF-HOSTED (Docker)               |
  |   Node 20 . Express . React SSR . GraphQL                    |
  |                                                              |
  |   [catalog] [checkout] [oms] [customer]                      |
  |   [promotion] [tax] [cms/pageBuilder] [auth]                 |
  |                                                              |
  |   NO returns, procurement, warehouse or accounting module    |
  |   Events: order_placed, shipment_created, shipment_delivered |
  +-------------------------------------------------------------+
       |                                          |
       v                                          v
  [PostgreSQL 13]                        [Local disk storage]
  catalog, orders, customers              product images, no CDN  (P2)

LIVE API INTEGRATIONS (solid, automatic):
  Stripe -> payment status written back automatically
  PayPal -> payment status written back automatically
  SMTP mail service -> 3 templates only

MANUAL BRIDGES (dashed, carried by staff):
  Courier portals (J&T, LBC, Flash, own riders) - re-keyed          (P11)
  Marketplace channels (Shopee, Lazada, TikTok, FB) - re-keyed      (P5)
  Accounting book (sales, COGS, VAT) - rebuilt by hand              (P14)
  Suppliers (purchase orders by email) - no system record           (P4)

SHADOW SYSTEMS (business data with no home in the platform):
  Picking & packing sheet / warehouse whiteboard                    (P10)
  Per-site stock sheet (Pasig, Cebu, Davao)                         (P3)
  Returns & refund log (Messenger, email, Excel)                    (P12)
  Payout reconciliation file (Stripe, PayPal, COD cash)             (P9)

LEGEND:
  Solid line = live system-to-system integration
  Dashed line = manual transfer or re-keying by staff
  (P#) = pain point, see Part 3


================================================================================
HOW AN ORDER CHANGES STATE (ORDER STATE MACHINE)
================================================================================

The platform does not let staff type an order status directly. Order status is DERIVED
from the combination of payment status and shipment status through the configured
psoMapping.

  Order placed (payment pending, shipment pending)
        |  pending:pending
        v
      [NEW] ---------- payment marked paid ----------> [PROCESSING]
        |  shipment created while unpaid (COD)               |
        +--------------------------------------------------->|
        |                                                    |
        |                                paid AND all items delivered
        |                                                    v
        |                                              [COMPLETED]
        |                                                    |
        |                                          closed by staff
        |                                                    v
        |                                                [CLOSED]
        |
        +-- canceled (stock returned) --> [CANCELED]
   [PROCESSING] -- canceled (stock returned) --> [CANCELED]

psoMapping rules:
  pending:pending  -> new
  pending:*        -> processing
  paid:*           -> processing
  paid:delivered   -> completed
  canceled:canceled-> canceled

WHAT IS MISSING:
- No state for picked, packed, or ready-to-ship. This is the root of P10.
- No state after delivery for returned or refunded. This is the root of P12.

Why this matters: the platform's view of an order jumps straight from "paid" to
"delivered". Every physical step in between - picking, quality check, packing, courier
booking, handover, and remittance - happens in the warehouse with no representation in
the system. That single design gap generates five of the fourteen pain points.


================================================================================
PART 2: AS-IS BUSINESS PROCESS MODELING
================================================================================

Processes to Include


1. Product and Catalog Management

1.  Supplier sends a price list and product specifications by email.
2.  Merchandising Lead selects which items to carry and sets the selling price.
3.  Photographer takes the product photos.
4.  Content Writer prepares the product description and other product details.
5.  Merchandiser creates each product in the admin panel one at a time.
6.  Product attributes, category, and collection are assigned.
7.  Product images are uploaded and stored in the server.
8.  Initial stock quantity is entered.
9.  The product is saved and becomes visible on the online store.
10. Merchandiser reviews the live product page.
11. Marketing features selected products on the homepage.

Information maintained for each product includes:
-  Product name and description
-  Selling price
-  Product images
-  Product attributes and specifications
-  Category and collection
-  Stock quantity


2. Inventory Management and Procurement

1.  Warehouse staff conduct a physical count of stock per site.
2.  Physical count is recorded in the inventory spreadsheet.
3.  Inventory Supervisor compares the physical count with the quantity in the system.
4.  Online stock quantity is adjusted when it does not match the sellable stock.
5.  Items below the reorder level are identified for restocking.
6.  Merchandising and Finance approve the purchase.
7.  Purchase order is sent to the supplier through email.
8.  Supplier confirms and delivers the items to the warehouse.
9.  Warehouse receives, counts, and inspects the delivery.
10. Discrepancies are settled with the supplier.
11. Accepted quantities are recorded in the inventory spreadsheet.
12. Stock quantity is updated in the admin panel.
13. Stock is also adjusted in each marketplace account.
14. Finance records the supplier invoice in the accounting system.


3. Customer Registration and Account Management

1.  Customer visits the online store.
2.  Customer registers an account using name, email, and password.
3.  The system creates the customer record.
4.  A welcome email is sent to the customer automatically.
5.  Customer signs in and manages their profile and address book.
6.  Customer can view their order history through their account.
7.  Some customers choose to check out as guests without registering.
8.  Guest orders are recorded using the email address only.
9.  Customer Service assists customers who need help with their account.
10. Password reset requests are processed automatically by the system.

Customer information managed includes:
-  Full name
-  Email address
-  Contact number
-  Shipping address
-  Billing address
-  Order history


4. Order Placement (Browsing, Cart, and Checkout)

1.  Customer browses the product categories or searches for an item.
2.  Customer opens the product page and reviews the details.
3.  Customer adds the item to the shopping cart.
4.  The cart computes the item total.
5.  Customer proceeds to checkout.
6.  Customer enters the contact and shipping information.
7.  Customer selects a shipping method.
8.  The system computes the tax and total amount.
9.  Customer may apply a discount coupon.
10. Customer selects a payment method.
11. Customer confirms the order.
12. The system creates the order record with a New status.
13. Stock is deducted from the available quantity.
14. Order confirmation email is sent to the customer.
15. Customer is shown the order confirmation page.


5. Payment Processing and Verification

1.  Customer selects a payment method during checkout.
2.  For online payment, the customer is directed to the payment gateway.
3.  Customer completes the payment authorization.
4.  The customer is returned to the online store.
5.  The system records the payment transaction.
6.  Payment status is updated to Paid or Failed automatically.
7.  For Cash on Delivery, the order remains unpaid until delivery.
8.  The parcel is delivered and the rider collects the payment.
9.  The rider remits the collection at the end of the shift.
10. Finance records the remittance and compares it with the delivered orders.
11. Staff mark each collected order as Paid in the admin panel.
12. Payment gateways release the payout to the company bank account.
13. Finance matches the payout against the orders.
14. Unmatched or incorrect amounts are investigated and settled.

Payment methods accepted include:
-  Credit and debit card through Stripe
-  Digital wallet through PayPal
-  Cash on Delivery


6. Order Fulfillment and Shipment

1.  Warehouse Supervisor reviews the list of orders for processing.
2.  Order list is prepared into the daily picking sheet.
3.  Warehouse staff pick the items from the shelves.
4.  Quality Checker inspects the items against the order.
5.  Items are packed, weighed, and labeled.
6.  Courier booking is made through the courier's booking platform.
7.  Tracking number and waybill are issued by the courier.
8.  Staff create the shipment record in the admin panel.
9.  Carrier name and tracking number are encoded in the shipment record.
10. Order shipment status is updated to Shipped.
11. Parcels are handed over to the courier.
12. Delivery status is monitored through the courier's platform.
13. Staff mark the shipment as Delivered once delivery is confirmed.
14. The order status is updated to Completed.

Courier services used include:
-  J&T Express
-  LBC
-  Flash Express
-  In-house company riders


7. Order Cancellation, Return, and Refund

1.  Customer requests a cancellation or return through chat, email, or phone call.
2.  Customer Service locates the order in the admin panel.
3.  Customer Service checks the current status of the order.
4.  If the order has not been shipped, the order is cancelled in the system.
5.  Stock is returned automatically for cancelled orders.
6.  If the order has been delivered, the request is recorded as a return case.
7.  Customer Service Supervisor reviews the request against the return policy.
8.  Approved returns are scheduled for pickup or return shipment.
9.  Warehouse receives the returned item.
10. Warehouse inspects the condition of the returned item.
11. The result of the inspection is recorded.
12. Resellable items are added back to the stock quantity.
13. Finance processes the refund to the customer.
14. The refund is recorded in the returns record and in the accounting system.
15. Customer Service informs the customer and closes the case.


8. Promotion and Campaign Management

1.  Marketing Lead plans the campaign mechanics and discount.
2.  Merchandising confirms the margin and available stock.
3.  Marketing creates the discount coupon in the system.
4.  Coupon conditions and validity dates are configured.
5.  Campaign landing page is created.
6.  Homepage banners and widgets are updated.
7.  Supporting blog post and page content are published.
8.  The same promotion is created separately in each marketplace account.
9.  Social media posts and advertisements are scheduled.
10. Customer Service is briefed on the campaign mechanics.
11. The campaign goes live and coupons are validated at checkout.
12. Marketing monitors the sales during the campaign.
13. Campaign results from all channels are consolidated after the campaign.


9. Customer Support, Order Tracking, and Reporting

1.  Customer receives the order confirmation email after placing the order.
2.  Customer checks the order status through the online store.
3.  Customer contacts Customer Service for updates.
4.  Customer Service opens the order in the admin panel.
5.  Customer Service checks the payment and shipment status.
6.  For unshipped orders, the warehouse is asked to confirm the status.
7.  For shipped orders, the courier platform is checked for the delivery status.
8.  Customer Service provides the update to the customer.
9.  Delivery problems are coordinated with the courier and the customer.
10. Delivery problems are recorded for monitoring.
11. At the end of the month, Finance exports the order records.
12. Sales, cost of goods sold, shipping cost, and tax are computed.
13. Figures are cross-checked with the payment records and returns record.
14. Final figures are recorded in the accounting system.
15. Sales report is presented to management.


================================================================================
PART 3: PAIN POINT IDENTIFICATION
================================================================================

The AS-IS diagram is annotated with numbered placeholders P1 through P14 at the points
where problems occur.

ID  | Process Area   | Pain Point Description | Business Impact | Current Mitigation
----|----------------|------------------------|-----------------|-------------------

P1  | Catalog
    | Products are created one at a time in the admin; there is no bulk import or
      export.
    | IMPACT: A 200-SKU supplier drop consumes about three merchandiser-days, so new
      stock reaches the site late and sells at a discount.
    | MITIGATION: Overtime encoding and phased publishing of the assortment.

P2  | Catalog / Media
    | Product images are written to the application server's local disk with no CDN and
      no object storage.
    | IMPACT: Slow image loading on mobile hurts conversion, and the entire media
      library is at risk on any server rebuild or migration.
    | MITIGATION: Weekly manual copy of the image folder to a shared drive.

P3  | Inventory
    | Stock is a single quantity per product with no warehouse or location dimension,
      although the company operates three sites.
    | IMPACT: Overselling of units that are physically in Cebu when the order ships
      from Pasig; wrong site allocation and reshipping cost.
    | MITIGATION: Per-site stock spreadsheet, and the online quantity is deliberately
      buffered downward.

P4  | Procurement
    | There is no supplier, purchase-order, or reorder-point function anywhere in the
      platform.
    | IMPACT: Stockouts on fast movers and over-buying on slow movers; no supplier
      lead-time history to plan against.
    | MITIGATION: Weekly manual reorder review from the stock spreadsheet.

P5  | Sales Channels
    | Shopee, Lazada, TikTok Shop, and Facebook Page orders and stock are managed
      entirely outside the platform.
    | IMPACT: The same physical unit is sold twice; total sales and true best-sellers
      cannot be seen anywhere without a manual merge.
    | MITIGATION: CX agents encode marketplace orders each morning and adjust stock in
      each seller center.

P6  | Customers
    | Guest checkout orders are stored against an email address and never link to a
      customer account.
    | IMPACT: Repeat buyers are counted as new customers, so lifetime value, retention,
      and segmentation are unmeasurable.
    | MITIGATION: CX matches orders to customers by email address on request.

P7  | Checkout
    | Nothing is triggered when a cart is abandoned - no reminder email, no recovery
      job.
    | IMPACT: Recoverable revenue is lost silently; the company cannot even quantify
      how much.
    | MITIGATION: None. Marketing runs generic remarketing ads not tied to the cart.

P8  | Payment / COD
    | Cash-on-delivery orders remain at payment status pending until a staff member
      marks them paid after rider remittance.
    | IMPACT: Revenue is recognized three to seven days late; the order grid does not
      reflect cash already collected; remittance disputes are hard to settle.
    | MITIGATION: Daily rider remittance sheet cross-checked by Finance before marking
      orders paid.

P9  | Payment / Reconciliation
    | Stripe and PayPal settle payouts net of fees on their own schedule, with no
      automated matching back to orders.
    | IMPACT: About two Finance days per month; unmatched transactions and unexplained
      shortfalls carried between periods.
    | MITIGATION: Manual line-by-line matching in a spreadsheet.

P10 | Fulfillment
    | The order state machine has no state between paid and shipped - nothing represents
      picked, packed, or ready for handover.
    | IMPACT: CX cannot answer "where is my order" without calling the warehouse;
      management has no visibility into fulfillment throughput or bottlenecks.
    | MITIGATION: Picking spreadsheet and a warehouse whiteboard.

P11 | Shipping
    | The registered carriers are FedEx, USPS, and UPS, while the company actually
      ships via J&T, LBC, Flash Express, and in-house riders.
    | IMPACT: Stored tracking links do not resolve, tracking numbers are typed twice,
      and delivery status must be read from an external portal by a person.
    | MITIGATION: CX sends the correct courier tracking link by chat; delivery is
      marked in the admin manually.

P12 | Returns and Refunds
    | There is no returns or RMA module. Post-delivery returns run on Messenger, email,
      and a spreadsheet, and the order record carries no refund history.
    | IMPACT: Money and stock move without a system record; disputed refunds cannot be
      evidenced; returned stock is restored by hand or not at all.
    | MITIGATION: Returns log spreadsheet; reStockAfterCancellation helps only on
      pre-shipment cancellation.

P13 | Customer Communication
    | Only three transactional emails exist - order confirmation, welcome, and password
      reset. There is no dispatch, out-for-delivery, or delivered notice, and no SMS.
    | IMPACT: High "where is my order" contact volume, roughly 40% of all support
      tickets, and lower delivery success on the first attempt.
    | MITIGATION: CX messages customers manually at dispatch for high-value orders only.

P14 | Reporting and Finance
    | The admin dashboard covers basic webstore sales; nothing flows to the accounting
      book, and marketplace figures live elsewhere.
    | IMPACT: Two days per month-end close, and sales figures that disagree depending
      on which source is quoted to management.
    | MITIGATION: Manual reconciliation across four sources before the books are closed.


PATTERN ACROSS ALL FOURTEEN:
Not one is a defect in the platform's code. Every one is a place where the business
does something the system was never configured or extended to model - a second
warehouse, a local courier, a marketplace, a return, a cash remittance. The
architecture already supports extending all of these; the company has simply never
done it.


================================================================================
PART 4: GAP ANALYSIS TABLES
================================================================================

--------------------------------------------------------------------------------
PRODUCT AND CATALOG MANAGEMENT (BP-01)
--------------------------------------------------------------------------------
Process Area: Product creation (P1)
  Current State: One product at a time through the admin form.
  Desired State: Bulk import from a supplier spreadsheet, with validation and a preview
                 before publishing.
  GAP: No import capability is configured or built.
  Risk/Impact: New assortments reach the site days late and miss their selling window.

Process Area: Media storage (P2)
  Current State: Images on the application server's local disk, no CDN.
  Desired State: Images on object storage served through a CDN, with responsive sizes.
  GAP: file_storage is set to local; no storage adapter configured.
  Risk/Impact: Slow mobile pages; total media loss on server rebuild.

Process Area: Pricing updates
  Current State: Edited per product when supplier costs change.
  Desired State: Bulk price and margin update by category or supplier.
  GAP: No bulk edit path.
  Risk/Impact: Selling below margin while updates are pending.

Process Area: Content quality
  Current State: Merchandiser visually reviews each live page.
  Desired State: Required-field and image checks before a product can be published.
  GAP: No completeness rules on publish.
  Risk/Impact: Products go live with missing specs, hurting conversion and returns rate.


--------------------------------------------------------------------------------
INVENTORY AND PROCUREMENT (BP-02)
--------------------------------------------------------------------------------
Process Area: Stock model (P3)
  Current State: One quantity per product for the whole company.
  Desired State: Stock held per warehouse, with the fulfilling site chosen by the
                 delivery address.
  GAP: The data model has no location dimension.
  Risk/Impact: Overselling, cross-shipping cost, and deliberate under-listing of real
               stock.

Process Area: Stock accuracy
  Current State: Physical count into a spreadsheet, compared by eye.
  Desired State: Cycle counts recorded against the system with variance reporting.
  GAP: No counting or adjustment workflow.
  Risk/Impact: Drift between book and physical stock discovered only at cut-off.

Process Area: Replenishment (P4)
  Current State: Weekly manual review of the stock spreadsheet.
  Desired State: Reorder points and low-stock alerts computed from sales velocity.
  GAP: No reorder-point or alerting function.
  Risk/Impact: Stockouts on best-sellers; capital tied up in slow movers.

Process Area: Purchase orders (P4)
  Current State: Emailed spreadsheets with no system record.
  Desired State: Purchase orders raised, received, and closed against the system.
  GAP: No supplier or PO entity exists.
  Risk/Impact: No lead-time history, no receiving evidence, weak supplier
               accountability.


--------------------------------------------------------------------------------
SALES CHANNELS (BP-08, CROSS-CHANNEL)
--------------------------------------------------------------------------------
Process Area: Channel stock (P5)
  Current State: Quantities maintained separately in each seller center.
  Desired State: One stock pool that every channel draws from.
  GAP: No channel integration of any kind.
  Risk/Impact: The same unit sold twice; cancellations that damage marketplace seller
               ratings.

Process Area: Channel orders (P5)
  Current State: Marketplace orders re-encoded by CX each morning, or not at all.
  Desired State: Orders from every channel appear in one order queue.
  GAP: No order ingestion from external channels.
  Risk/Impact: Missed orders, late dispatch, marketplace penalties.

Process Area: Campaign execution
  Current State: The same promotion built five times with different mechanics.
  Desired State: Campaign defined once and mapped per channel.
  GAP: Promotion module covers the webstore only.
  Risk/Impact: Inconsistent pricing across channels; customer complaints.

Process Area: Channel performance
  Current State: Results merged by hand after the campaign.
  Desired State: One view of sales by channel, campaign, and SKU.
  GAP: No consolidated reporting.
  Risk/Impact: Marketing spend allocated on incomplete evidence.


--------------------------------------------------------------------------------
CUSTOMER AND ACCOUNT MANAGEMENT (BP-03)
--------------------------------------------------------------------------------
Process Area: Guest orders (P6)
  Current State: Stored against an email address, never linked to an account.
  Desired State: Guest orders claimed automatically when the same email registers.
  GAP: No order-claiming logic on registration.
  Risk/Impact: No lifetime value, no retention measurement, no loyalty basis.

Process Area: Customer profile
  Current State: Name, email, and address book.
  Desired State: Profile enriched with order history, channel, and preferences.
  GAP: Customer record is thin and not linked across channels.
  Risk/Impact: Marketing cannot segment; support has no context.

Process Area: Account adoption
  Current State: Most buyers check out as guests.
  Desired State: Registration incentivized at checkout and post-purchase.
  GAP: No incentive or post-purchase account creation prompt.
  Risk/Impact: The customer base stays anonymous and un-marketable.

Process Area: Data protection
  Current State: Customer data held in one database with admin role access.
  Desired State: Documented retention and access policy under the Data Privacy Act.
  GAP: No retention rules or access audit.
  Risk/Impact: Compliance exposure on personal data held indefinitely.


--------------------------------------------------------------------------------
ORDER PLACEMENT AND CHECKOUT (BP-04)
--------------------------------------------------------------------------------
Process Area: Checkout flow
  Current State: Fully automated end to end - the strongest process in the company.
  Desired State: Retained as-is, with faster image delivery.
  GAP: Page weight from uncached local images.
  Risk/Impact: Mobile drop-off on slow connections.

Process Area: Abandoned carts (P7)
  Current State: Nothing happens; the cart is simply left.
  Desired State: Reminder sequence triggered after a defined idle period.
  GAP: No abandoned-cart subscriber or scheduled job exists.
  Risk/Impact: Silent, unmeasured revenue loss.

Process Area: Stock at checkout
  Current State: Decremented on order placement against the single national quantity.
  Desired State: Reserved against the correct warehouse at placement.
  GAP: Reservation has no location awareness.
  Risk/Impact: Orders accepted that the fulfilling site cannot serve.

Process Area: Shipping options
  Current State: Fixed methods; real courier availability is checked later by staff.
  Desired State: Serviceability and rate shown at checkout by destination.
  GAP: No courier rate or coverage lookup.
  Risk/Impact: Undeliverable addresses accepted; margin lost on mispriced shipping.


--------------------------------------------------------------------------------
PAYMENT PROCESSING (BP-05)
--------------------------------------------------------------------------------
Process Area: Online payment
  Current State: Stripe and PayPal write payment status back automatically.
  Desired State: Retained, with webhook confirmation for late or asynchronous results.
  GAP: Reliance on the browser return trip alone.
  Risk/Impact: Payments confirmed at the gateway but not in the store.

Process Area: COD recognition (P8)
  Current State: Order stays pending until staff mark it paid after remittance.
  Desired State: Remittance recorded in bulk against dispatched COD orders.
  GAP: No remittance or cash-collection function.
  Risk/Impact: Late revenue recognition; disputes over collected cash.

Process Area: Payout reconciliation (P9)
  Current State: Line-by-line matching in a spreadsheet each month.
  Desired State: Payouts imported and auto-matched, with an exception list for review.
  GAP: No settlement import or matching logic.
  Risk/Impact: Two Finance days per month; unexplained shortfalls.

Process Area: Refunds (P12)
  Current State: Issued in the gateway console; the order carries no refund record.
  Desired State: Refund raised against the order and reflected in its payment status.
  GAP: No refund transaction on the order.
  Risk/Impact: Books and store disagree; refunds cannot be evidenced.


--------------------------------------------------------------------------------
FULFILLMENT AND SHIPPING (BP-06)
--------------------------------------------------------------------------------
Process Area: Fulfillment states (P10)
  Current State: Order jumps from Processing to Shipped; picking and packing are
                 invisible.
  Desired State: Additional statuses registered for picked, packed, and ready for
                 handover.
  GAP: The platform supports registering extra statuses; none have been added.
  Risk/Impact: No throughput visibility; CX must phone the warehouse for every inquiry.

Process Area: Pick and pack
  Current State: Printed sheet and a whiteboard.
  Desired State: Picking list generated and confirmed against the order in the system.
  GAP: No warehouse workflow at all.
  Risk/Impact: Mis-picks, lost orders, no accountability per picker.

Process Area: Carrier setup (P11)
  Current State: FedEx, USPS, and UPS registered; J&T, LBC, and Flash actually used.
  Desired State: Local couriers registered with working tracking URLs.
  GAP: The carrier registry has never been configured for the real couriers.
  Risk/Impact: Dead tracking links; customer distrust; duplicate encoding.

Process Area: Delivery confirmation
  Current State: Staff read the courier portal and mark delivery manually.
  Desired State: Delivery status pulled from the courier and applied to the shipment.
  GAP: No carrier status integration.
  Risk/Impact: Orders sit at Processing after delivery; COD cash chased late.


--------------------------------------------------------------------------------
RETURNS AND REFUNDS (BP-07)
--------------------------------------------------------------------------------
Process Area: Return request (P12)
  Current State: Raised on Messenger or email; logged in a spreadsheet.
  Desired State: Return requested from the customer's own order page and tracked as a
                 case.
  GAP: No returns module exists in the platform.
  Risk/Impact: Requests lost in chat threads; inconsistent policy application.

Process Area: Return receiving
  Current State: Warehouse inspects and writes the outcome in a spreadsheet.
  Desired State: Receipt and condition recorded against the return case.
  GAP: No receiving step in the system.
  Risk/Impact: No evidence in disputes; returned items unaccounted for.

Process Area: Stock restoration
  Current State: Quantity edited back by hand, if remembered.
  Desired State: Approved resellable returns restore stock automatically.
  GAP: reStockAfterCancellation covers cancellation only, not post-delivery returns.
  Risk/Impact: Sellable stock invisible to the site; inventory drift.

Process Area: Refund record
  Current State: Exists only in the spreadsheet and the accounting book.
  Desired State: Refund attached to the order and visible to CX and Finance.
  GAP: Orders carry no refund history.
  Risk/Impact: Double refunds; unresolvable customer disputes.


--------------------------------------------------------------------------------
CUSTOMER COMMUNICATION (BP-09)
--------------------------------------------------------------------------------
Process Area: Transactional notices (P13)
  Current State: Confirmation, welcome, and password reset only.
  Desired State: Notices at dispatch, out for delivery, delivered, and refunded.
  GAP: No subscribers registered on shipment_created or shipment_delivered for
       customer email.
  Risk/Impact: Roughly 40% of support tickets are avoidable status questions.

Process Area: Channel (P13)
  Current State: Email only.
  Desired State: SMS or messaging for dispatch and delivery-day notices.
  GAP: Only one email service is registered.
  Risk/Impact: Low open rates; failed first delivery attempts.

Process Area: Order visibility (P10)
  Current State: Storefront shows Processing for days.
  Desired State: Storefront reflects real fulfillment progress.
  GAP: The states being hidden do not exist in the system.
  Risk/Impact: Customer anxiety and repeat contacts.

Process Area: Support context
  Current State: CX consults the admin plus the courier portal plus the warehouse.
  Desired State: One order view carrying payment, fulfillment, and delivery status.
  GAP: Information is split across three systems.
  Risk/Impact: Long handling times; inconsistent answers.


--------------------------------------------------------------------------------
REPORTING AND FINANCE INTEGRATION (BP-09, MONTH-END)
--------------------------------------------------------------------------------
Process Area: Sales reporting (P14)
  Current State: Admin dashboard covers the webstore only.
  Desired State: One report covering every channel, with margin by SKU.
  GAP: No consolidated reporting layer.
  Risk/Impact: Decisions made on partial sales data.

Process Area: Accounting handoff (P14)
  Current State: Finance rebuilds figures in spreadsheets and encodes them into the
                 books.
  Desired State: Sales, tax, and refunds exported to accounting on a schedule.
  GAP: No accounting integration or export format.
  Risk/Impact: Two days per close; transcription errors in the books.

Process Area: Tax and VAT
  Current State: Tax computed at checkout, then recomputed for filing.
  Desired State: Tax figures taken directly from the order records.
  GAP: No filing-ready tax report.
  Risk/Impact: Filing errors and BIR exposure.

Process Area: Data trust
  Current State: Every figure is verified before release.
  Desired State: The platform is accepted as the single source of truth.
  GAP: Four competing sources of the same numbers.
  Risk/Impact: Management sees different totals depending on who reports.


================================================================================
PART 5: NARRATIVE DOCUMENTATION REQUIREMENTS
================================================================================

REFLECTION QUESTIONS

1. WHICH PROCESS SEEMS MOST EFFICIENT TODAY? WHY?

Order placement (BP-04) is by far the most efficient process, and it is the only one
that runs from start to finish without a single staff action. A customer browses a
server-rendered catalog page, adds to cart, and the checkout composes shipping, tax,
and coupon validation before creating the order. At that moment the platform does four
things by itself: it creates the order with payment and shipment both pending, resolves
the order status to New through the configured mapping, decrements stock for every
item, and fires the order_placed event that sends the confirmation email. The whole
sequence takes under five minutes and costs the company nothing per transaction. The
reason it works is that everything it touches lives inside the platform - catalog,
cart, tax, promotion, and the order record are all one database and one application.
The moment a process needs anything outside that boundary, its efficiency collapses.


2. WHICH PROCESS SEEMS MOST BROKEN? WHY?

Order cancellation, return, and refund (BP-07) is the most broken, because the platform
has no returns module at all. Cancellation before dispatch is handled properly - the
order is canceled in the admin and stock is returned automatically because
reStockAfterCancellation is enabled. But once a parcel has been delivered, there is no
correct path. The request arrives on Messenger, the case is logged in a spreadsheet,
the returned item is inspected and its outcome written in the same spreadsheet, the
stock quantity is edited back by hand if someone remembers, and the refund is issued in
the payment gateway's own console. At the end of it, the order record in the system
looks exactly as it did before: still Completed, still fully paid, with no trace that
money and goods moved in the opposite direction.

That is what makes it the worst process rather than merely the most manual. It touches
cash, physical stock, and the customer relationship simultaneously, and none of the
three leave a record in the system of record. Roughly 190 cases a month run this way,
and it is the company's largest source of escalations and its least defensible process
in an audit.


3. WHERE DOES THE SYSTEM HELP YOUR FICTIONAL COMPANY THE MOST?

The platform's greatest contribution is that it made the catalog, the customer, and the
order one thing instead of three. Before 2024 the company ran a hosted storefront, a
separate product list, and an order log; today the storefront a customer sees and the
order grid the warehouse works from are the same data. Its second contribution is
subtler and more valuable: order status is derived, not typed. Because the configured
mapping resolves order status from payment status and shipment status, no one can set
an order to Completed while it is still unpaid or unshipped. That single design
decision eliminates an entire category of error that the company used to have
constantly. Third, stock decrements at placement and returns on cancellation without
anyone acting, which ended the daily double-selling of the same unit. And fourth, the
storefront gives customers self-service order lookup, including guest tracking by
token, which absorbs the simplest support questions before they reach an agent.


4. WHERE IS THE SYSTEM USED IN YOUR FICTIONAL COMPANY UNDERUTILIZED?

Almost everywhere the business is painful, the platform already provides the mechanism
and the company has simply never used it. This is the most important finding of the
whole analysis. The platform is a modular monolith with an explicit extension
architecture: every module registers what it provides during bootstrap, and the system
exposes registration points for payment methods, carriers, order statuses, shipment
statuses, email services, scheduled jobs, and event subscribers - plus hooks and a
GraphQL layer for anything external.

Against that, look at what Vertex actually runs. The carrier registry still holds
FedEx, USPS, and UPS while every parcel ships with J&T, LBC, or Flash Express - a
carrier can be registered with a working tracking URL, and no one has (P11). The order
status list stops at Processing while the warehouse works through six physical stages -
extra statuses can be registered, and no one has (P10). Events already fire on
shipment_created and shipment_delivered, which is exactly where a dispatch notice and a
delivery notice would attach - no subscriber listens (P13). Scheduled jobs can be
registered, which is how an abandoned-cart reminder would run - none exists (P7).
GraphQL is available for a marketplace sync or an accounting export - neither has been
built (P5, P14). Even the file storage setting is left at "local" when an
object-storage adapter is supported (P2).

The company is running an extensible platform as though it were a fixed product, and
paying the difference in staff hours and spreadsheets.


5. WHAT SURPRISED YOU ABOUT MODELING THESE PROCESSES?

Three things surprised me. The first is that the system is not the problem. I expected
to find that the platform was too basic for the business, but almost every gap turned
out to be a configuration or extension that was never done. The pain is at the boundary
between the system and the business, not inside the system.

The second is how much a state machine reveals. Drawing the order status diagram was
the moment the analysis clicked. The platform models an order as a function of payment
status and shipment status - and the instant that was on paper, it was obvious why the
warehouse needs a whiteboard, why CX must phone them, and why customers ask where their
order is. The company has six physical fulfillment stages and the system has zero
states for them. One diagram explained five separate complaints that had looked
unrelated in the list.

The third is that the spreadsheets are the real finding. The picking sheet, the
per-site stock sheet, the returns log, and the payout reconciliation file are not
workarounds around the system - they are running the warehouse, the inventory, the
returns desk, and the books alongside it. They hold data that no backup covers, no
report reads, and no audit can trace, and they exist entirely because four capabilities
were never configured. Modeling the AS-IS state did not just show me where the platform
is slow; it showed me where the company's operational data is quietly living outside it.


================================================================================
END OF ACTIVITY 1 - VERTEX COMMERCE INC.
Fajutagana, Kimberly | BSIT 3F2
================================================================================
