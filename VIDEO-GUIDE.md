# VIDEO GUIDE: SIA Final Defense (mga 8 minuto)

**GAWIN** = ang gagawin mo sa screen. **SABIHIN** = ang babasahin mo.

---

## BAGO MAG-RECORD

1. Buksan ang folder na `Downloads\SIA-Final-Defense`, tapos buksan ang:
   - `AS-IS-Accounting-Mendoza.docx`
   - `API-Endpoints-Documentation-Mendoza.docx`
2. Sa browser, mag-login sa `http://52.63.85.26/admin/login`
3. Buksan ang PowerShell at i-paste ito. **Huwag munang pindutin ang Enter.**

```powershell
cd "$env:USERPROFILE\Desktop\SIA-evershop"; powershell -ExecutionPolicy Bypass -File .\demo-api.ps1
```

4. Isara ang chat at ibang tabs. Huwag ipakita ang password o ang `integration-keys.txt`.
5. Pindutin ang record (sa Windows: `Win + Alt + R`, o gamitin ang OBS). Kung buong screen ang kailangan, OBS o Snipping Tool ang gamitin.

---

## PART 1: Pagpapakilala (0:00)

**GAWIN:** Ipakita ang unang page ng API document.

**SABIHIN:**
> Good evening po, Sir. Ako po si CJ R. Mendoza, at ito po ang individual video ko para sa System Integration and Architecture 1. Ang company po namin ay Vertex Commerce Inc., isang online retailer ng electronics, computer peripherals at accessories. Ang system namin ay EverShop, at ang ginawa ko po ay ang Accounting module na may API para makakonekta ang ibang system. Ipapaliwanag ko po ang AS-IS process, ang API configuration, ang mga endpoint, ang process ng system, at magde-demo po ako.

---

## PART 2: AS-IS Business Process (0:40)

**GAWIN:** Buksan ang AS-IS Accounting. Ipakita ang List of Business Processes.

**SABIHIN:**
> Nag-focus po ako sa Accounting. Walo po ang business process: accounting setup, chart of accounts, recording ng online store sales, recording ng customer payments, cancellations at refunds, transactions galing sa ibang system, manual journal entries, at month-end reporting.

**GAWIN:** Mag-scroll sa Section 3, tapos sa Section 6.

**SABIHIN:**
> Kapag may order sa online store, awtomatikong gumagawa ang system ng sales entry. Kapag nabayaran, may payment entry. Kapag na-refund o na-cancel, may reversing entry. Ang Sales, Procurement at HR system naman ay nagpapadala ng transaction sa Accounting. Chine-check kung kumpleto at balanse, at hindi tinatanggap ang doble. Ang accountant ang nagre-review at nagche-check ng balances sa katapusan ng buwan.

---

## PART 3: API Configuration (1:50)

**GAWIN:** API document, Section 1 (Overview at Server configuration).

**SABIHIN:**
> Naka-deploy po ang system sa AWS EC2 gamit ang Docker. Dalawa ang container: ang application na Node.js at Express, at ang PostgreSQL database. Ang base URL po ay 52.63.85.26, at ang integration API ay nasa slash api slash accounting slash integration. JSON po ang format ng request at response. Ang mga key at secret ay nasa environment variables ng server at wala sa source code.

**GAWIN:** Section 2 (Authentication).

**SABIHIN:**
> Dalawa po ang authentication. Una, API key para sa mga system na kumokonekta. Ipinapadala ito sa header na X-API-Key, at doon nakikilala ng server kung Sales, Inventory o HR ang tumatawag. Pangalawa, access token para sa administrator. Labinlimang minuto lang ang buhay nito, at may refresh token para makakuha ng bago.

---

## PART 4: API Endpoints (3:10)

**GAWIN:** Section 3 (Endpoint Summary table).

**SABIHIN:**
> Labing-isa po ang endpoint. Apat ang para sa integration: ping para i-test ang koneksyon, accounts para makuha ang Chart of Accounts, transactions para magpadala ng benta, pagbili o payroll, at journal entries para basahin ang mga naitala. Dalawa ang para sa authentication: sign in at refresh ng token. Lima ang para sa administrator: mag-create, mag-update at mag-delete ng account, at mag-create at mag-delete ng journal entry.

**GAWIN:** Section 4.3 (sample request).

**SABIHIN:**
> Sa POST transactions po, required ang reference, type, date, description, at hindi bababa sa dalawang linya. Halimbawa, cash sale na 1,120 pesos na may VAT: debit ang Cash on Hand ng 1,120, credit ang Sales Revenue ng 1,000, at credit ang Output VAT ng 120. Pantay ang debit at credit.

---

## PART 5: Process ng System (4:30)

**GAWIN:** Section 4.5 (How the System Processes a Transaction).

**SABIHIN:**
> Ganito po ang daloy. Una, chine-check ang API key; kapag mali, 401. Pangalawa, chine-check ang reference, type, date at description. Pangatlo, tinitingnan kung naipadala na dati, para walang double posting. Pang-apat, chine-check ang mga account at kung balanse; kapag mali, 422. Panghuli, sine-save ang entry sa iisang database transaction at sumasagot ng 201.

---

## PART 6: Live Demo (5:20)

**GAWIN:** Pumunta sa PowerShell at pindutin ang Enter. Lalabas ang step 1. Basahin ang sasabihin, tapos Enter ulit para sa susunod.

| Step | SABIHIN |
|---|---|
| 1 | Maling API key po, kaya tinanggihan: 401. |
| 2 | Tamang key ng Sales: 200, at nakilala ang Sales system. |
| 3 | Ito po ang Chart of Accounts galing sa API. |
| 4 | Nag-post ang Sales ng benta na 1,120: 201, may entry number na. |
| 5 | Ipinadala ulit ang parehong benta: duplicate true, kaya walang nadoble. |
| 6 | Procurement: bumili ng paninda na 5,600, utang sa supplier. |
| 7 | HR: payroll na 20,000, may kaltas na contributions at tax. |
| 8 | Hindi balanse, 100 laban sa 90: tinanggihan, 422. |
| 9 | Binasa po ang mga entry na galing sa HR. |

**GAWIN:** Sa browser, buksan ang `http://52.63.85.26/admin/accounting/journal-entries`, buksan ang isang bagong entry, tapos pumunta sa `http://52.63.85.26/admin/accounting/accounts`

**SABIHIN:**
> Makikita po na pumasok na sa Accounting ang mga transaction galing sa tatlong system, may source at reference para ma-trace, at nagbago ang balance ng mga account.

---

## PART 7: Pagtatapos (7:40)

**SABIHIN:**
> Sa kabuuan po, ang pagre-record ng benta, bayad, refund, pagbili at sahod ay napupunta na sa iisang central na Accounting na may API. Sinisiguro ng system na balanse, kumpleto at hindi doble ang bawat entry. Ang susunod na improvement ay HTTPS na may domain name. Maraming salamat po, Sir.

**GAWIN:** I-stop ang recording.

---

## PAGKATAPOS

- Panoorin nang isang beses. Dapat **5 hanggang 10 minuto**, malinaw ang boses, at walang nakitang password o key.
- Kung nag-error ang demo, ituloy lang at ipaliwanag ang inaasahang sagot (401, 200, 201, 422).
- Kung hindi bumukas ang website, naka-stop ang AWS instance; i-start ito sa AWS console.
