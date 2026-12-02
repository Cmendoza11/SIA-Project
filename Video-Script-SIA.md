# SIA I Individual Video Script

Vertex Commerce Inc.  |  EverShop Accounting Module  |  CJ R. Mendoza

Target: mga 8 minuto (pasok sa 5-10 minuto). Ang "Ipakita" ay ang nasa screen; ang "Sabihin" ay ang babasahin o ipapaliwanag mo sa sarili mong salita.

## Bago mag-record

1. Buksan sa browser at mag-login: http://52.63.85.26/admin/login
2. Buksan ang mga dokumento: AS-IS-Accounting-Mendoza.docx (individual AS-IS mo), API-Endpoints-Documentation-Mendoza.docx at SDLC-Documentation.docx.
3. Buksan ang PowerShell sa folder na Desktop\SIA-evershop (nandito ang demo-api.ps1).
4. Opsyonal: buksan sa VS Code ang evershop-dev\packages\evershop\src\modules\accounting\api\integrationTransaction.
5. HUWAG ipakita sa video ang integration-keys.txt, ang .env, o ang password mo. Hindi ipinapakita ng demo-api.ps1 ang mga key.
6. Mag-practice nang isang beses at i-time ang sarili. Bawat takbo ng demo ay nagdadagdag ng 3 bagong entry sa Journal Entries; normal iyon.

## 1. Pagpapakilala  (0:00 - 0:40)

**Ipakita:** Title page ng API Endpoints Documentation.

**Sabihin:** Good evening po, Sir. Ako po si CJ R. Mendoza, at ito po ang individual video ko para sa System Integration and Architecture 1. Ang company po namin ay Vertex Commerce Inc., isang online retailer ng electronics, computer peripherals at accessories. Ang system namin ay EverShop 2.1.3, at ang ginawa ko po ay ang Accounting module na may API para makakonekta ang ibang system. Ipapaliwanag ko po ang AS-IS process na pinagbasehan, ang API configuration, ang mga endpoint, ang process ng system, at magde-demo po ako nang live.


## 2. AS-IS business process  (0:40 - 1:50)

**Ipakita:** AS-IS-Accounting-Mendoza.docx: ang List of Business Processes.

**Sabihin:** Para sa individual AS-IS ko po, nag-focus ako sa Accounting lang. Walo po ang business process: accounting setup, chart of accounts maintenance, recording ng online store sales, recording ng customer payments, cancellations at refunds, transactions galing sa ibang system gaya ng Sales o POS, Procurement at Payroll, manual journal entries at corrections, at journal review at month-end reporting.

**Ipakita:** Section 3 (Online Store Sales) at Section 6 (Transactions from Other Systems), pati ang table ng typical entries.

**Sabihin:** Halimbawa po, kapag may order sa online store, awtomatikong gumagawa ang system ng sales entry: debit ang Accounts Receivable, credit ang Sales, Shipping Income at Output VAT. Kapag nabayaran, may payment entry, at kapag na-refund o na-cancel, may reversing entry. Sa Section 6 naman, ang Sales, Procurement at HR system ay nagpapadala ng transaction sa Accounting, chine-check kung kumpleto at balanse, at hindi tinatanggap ang doble. Ang accountant ang nagre-review, nagre-record ng manual na entry kapag kailangan, at nagche-check ng balances sa katapusan ng buwan. Ang API ang nagdudugtong ng mga prosesong ito, kaya iyon po ang susunod kong ipapaliwanag.


## 3. API configuration  (1:50 - 3:20)

**Ipakita:** API document, Section 1 Overview at ang Server configuration table.

**Sabihin:** Naka-deploy po ang system sa AWS EC2 gamit ang Docker. Dalawa ang container: ang application na Node.js at Express, at ang PostgreSQL database. Ang base URL po ay http://52.63.85.26, at ang integration API ay nasa /api/accounting/integration. JSON po ang format ng request at response, kaya sa POST ay naka-set ang Content-Type sa application/json.

**Sabihin:** Ang configuration po ay nasa environment variables ng server, hindi sa source code. Ang ACCOUNTING_API_KEYS ay may tig-isang key para sa Sales, Inventory at HR. Ang JWT secrets ay para sa admin token. Ang EVERSHOP_HOME_URL ay ang public address ng server, at ang DB variables ay para sa database.

**Ipakita:** Section 2 Authentication.

**Sabihin:** Dalawa po ang paraan ng authentication. Una, API key para sa mga system na kumokonekta. Ipinapadala ito sa header na X-API-Key, at sa key na iyon nakikilala ng server kung aling system ang nagpadala. Pangalawa, access token o JWT para sa administrator, sa Authorization header. Labinlimang minuto lang ang buhay ng access token, at may refresh token para makakuha ng bago.

**Ipakita:** (Opsyonal) VS Code: ang folder na integrationTransaction at ang route.json.

**Sabihin:** Sa code po, bawat endpoint ay may sariling folder. Nasa route.json ang method at path, may middleware na nagche-check ng API key, at ang business rules ay nasa services folder.


## 4. API endpoints  (3:20 - 4:40)

**Ipakita:** Section 3 Endpoint Summary table.

**Sabihin:** Labing-isa po ang endpoint na naka-dokumento.

- Apat ang para sa integration: GET ping para i-test ang koneksyon at key; GET accounts para makuha ang Chart of Accounts; POST transactions, ang pinakamahalaga, kung saan ipinapadala ang benta, pagbili o payroll; at GET journal-entries para basahin ang mga naitala, na puwedeng i-filter ayon sa source, reference o type.

- Dalawa ang para sa authentication na galing sa EverShop: POST user tokens para mag-sign in, at POST token refresh.

- Lima ang para sa administrator: create, update at delete ng account, at create at delete ng manual na journal entry.

**Ipakita:** Section 4.3: field table, sample request at sample error.

**Sabihin:** Sa POST transactions po, required ang reference, type, date, description, at hindi bababa sa dalawang linya na may account code at debit o credit. Halimbawa itong cash sale na 1,120 pesos na may VAT: debit ang Cash on Hand ng 1,120, credit ang Sales Revenue ng 1,000, at credit ang Output VAT Payable ng 120. Pantay ang debit at credit.


## 5. Process ng system  (4:40 - 5:40)

**Ipakita:** Section 4.5 How the System Processes a Transaction.

**Sabihin:** Ganito po ang daloy kapag may system na nagpadala ng transaction:

1. Chine-check ang API key. Kapag mali o wala, 401.
2. Chine-check ang reference, type, description at date. Kapag mali, 422.
3. Tinitingnan kung naipadala na dati ang parehong reference at type. Kung oo, ibinabalik ang lumang entry na may duplicate true, kaya walang double posting.
4. Chine-check ang bawat linya: existing at active ang account, at pantay ang total debit at credit. Kapag hindi, 422.
5. Sine-save ang journal entry at lahat ng linya sa iisang database transaction, kaya kung may pumalya, walang masasave na kalahati.
6. Sumasagot ng 201 at lumalabas agad sa Accounting.

**Sabihin:** Bukod po sa API, awtomatiko ring nagpo-post ang online store: kapag may order, bayad, refund o cancellation, gumagawa agad ng journal entry.


## 6. Live demo  (5:40 - 7:50)

**Ipakita:** PowerShell sa folder na SIA-evershop. I-type:

```powershell
powershell -ExecutionPolicy Bypass -File .\demo-api.ps1
```

**Sabihin:** Pindutin ang Enter sa bawat step at sabihin ito:

1. Maling key: tinanggihan po, 401.
2. Tamang key ng Sales: 200, at nakilala ng server na Sales system ang tumawag.
3. Ito po ang Chart of Accounts na galing sa API.
4. Nag-post ang Sales ng benta na 1,120 na may VAT: 201, at may entry number na.
5. Ipinadala ko ulit ang parehong benta: 200 at duplicate true, kaya walang nadoble.
6. Procurement system: bumili ng paninda na 5,000 plus 600 na input VAT, utang sa supplier.
7. HR system: payroll na 20,000 na may kaltas na contributions at withholding tax.
8. Hindi balanseng entry, 100 laban sa 90: tinanggihan, 422, at sinabi kung bakit.
9. Binasa ko ang mga entry na galing sa HR gamit ang filter na source=hr.

**Ipakita:** Browser: http://52.63.85.26/admin/accounting/journal-entries (buksan ang bagong entry), tapos http://52.63.85.26/admin/accounting/accounts

**Sabihin:** Makikita po rito na pumasok na sa Accounting ang mga transaction galing sa tatlong system, may source at reference para ma-trace ni Finance, at nagbago ang balance ng mga account.


## 7. Pagtatapos  (7:50 - 8:20)

**Ipakita:** Bumalik sa Chart of Accounts o sa title page.

**Sabihin:** Sa kabuuan po, gaya ng nakita sa AS-IS ko, ang pagre-record ng benta, bayad, refund, pagbili at sahod ay napupunta na sa iisang central na Accounting na may API. Kailangan lang ng ibang system ang base URL at sariling API key para makapagpadala ng transaction, at sinisiguro ng system na balanse, kumpleto at hindi doble ang bawat entry. Ang susunod na improvement po ay HTTPS na may domain name. Maraming salamat po, Sir.


## Kung may pumalya habang nagre-record

- Kung "Unable to connect" ang demo: i-check ang internet, tapos buksan ang http://52.63.85.26/admin/login. Kung hindi rin bumukas, naka-stop ang AWS instance; i-start ito sa AWS console.

- Kung nag-error ang isang step, ituloy lang at ipaliwanag ang inaasahang sagot (401, 200, 201, 422) gamit ang API document.

