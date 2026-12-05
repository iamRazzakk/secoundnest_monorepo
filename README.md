# SecondNest: Multi-Garage Management PWA

> Developer reference doc. Client call transcript ar final proposal PDF theke banano.
> Ekhane shudhu **ki build korte hobe** ta ache. Price, hosting, tech stack ei file e rakha hoy nai.

---

## 0. Ek nojore project

- Ekta **multi-tenant SaaS**. Ek system e onek garage thakbe, prottek garage er data alada.
- Eta **PWA** (Progressive Web App), **native app na**. Mobile-first, responsive. Browser theke chalano jabe, phone e install kora jabe (Play Store/App Store lagbe na).
- Customer er **kono login nai**. Customer **magic link** diye dhukbe (link ta WhatsApp e jabe).
- **WhatsApp** hobe notification ar communication channel. Kintu kono action (approve, pay) hobe **PWA te**.
- Payment hobe **Razorpay** diye (UPI/card). Billing e **GST** calculation thakbe (India market).
- Network kharap thakleo kaj cholbe: data age **local e save** hobe, pore server e **sync** hobe.

---

## 1. Roles & Permissions

| Role                                            | Login               | Scope                                                                        |
| ----------------------------------------------- | ------------------- | ---------------------------------------------------------------------------- |
| **Super Admin** (Master Admin)                  | Haan                | Puro platform. Garage onboard/manage korbe, storage quota set korbe.         |
| **Garage Owner**                                | Haan                | Shudhu **nijer garage**: branding, services, prices, staff, customers, jobs. |
| **Garage Staff** (Service Advisor / Technician) | Haan                | Nijer garage er customer, vehicle, job, estimate, invoice.                   |
| **Customer**                                    | **Na** (magic link) | Shudhu nijer vehicle/job er page.                                            |

**Must-have rule:** tenant isolation. Ek garage onno garage er customer ba business data **kono bhabei** dekhte parbe na. Prottek query `garage_id` diye scope korte hobe.

> **Confirm kora baki:** ek garage e multiple staff login thakbe kina? Staff er moddhe alada role (advisor vs technician) lagbe kina?

---

## 2. Feature Modules

### M1. Super Admin Panel

- [ ] Super Admin login + dashboard (platform overview)
- [ ] Garage account **create / onboard / edit / disable**
- [ ] Prottek garage er credentials generate
- [ ] **Per-garage storage quota** set/limit kora + usage dekha
- [ ] Shob registered garage er list ar status

### M2. Garage Account & Settings

- [ ] Garage er nijer **secure login** ar **private dashboard**
- [ ] **Branding:** garage name, logo, color (customer side e oi garage er branding dekhabe)
- [ ] Advisor contact number (customer er "Call Advisor" button er jonno)
- [ ] **Google Review link** set kora
- [ ] GST settings
- [ ] Staff management (multi-staff confirm hole)

### M3. Service Catalogue & Pricing

- [ ] Garage nijer **service list** banabe (name, description, price)
- [ ] **Add-on services** CRUD, example:
  - Car wash, Car polishing, Wheel alignment
  - Engine oil check, Battery check, Brake oil check
  - Interior vacuum cleaning
- [ ] Prottek garage er catalogue ar price alada (tenant-scoped)

### M4. Customer & Vehicle Records

- [ ] Customer: **name + contact number**
- [ ] Vehicle: **registration/car number** + **type (Sedan / SUV / MUV)**
- [ ] Ek customer er multiple vehicle
- [ ] **History:** past service, repair record, invoice, vehicle details search kore dekha

### M5. Vehicle Check-in & Inspection

- [ ] Check-in flow: customer + vehicle info capture
- [ ] **5 ta guided walk-around photo** (step by step camera flow, prottek angle er jonno alada step)
- [ ] Staff kaj cholakalin **spare part / work er photo ba video** attach korte parbe
- [ ] Upload storage quota er moddhe thakbe (quota cross korle block/warning)
- [ ] Inspection photo customer er **magic link page** e dekhabe

### M6. Estimate Builder

- [ ] Estimate e line items: **parts + labour**
- [ ] **GST calculation** automatic
- [ ] Estimate customer ke pathano (WhatsApp + magic link)
- [ ] Customer **item-by-item approve / decline** korbe (puro estimate ekbare na)
- [ ] Approved item gula theke job/invoice update hobe

### M7. Job Board & Repair Workflow

- [ ] **Live job board** (garage side), board view e shob active job
- [ ] **5-stage job status switcher**
- [ ] Status change hole customer side e **live 5-step progress tracker** update hobe
- [ ] Status change hole WhatsApp notification trigger

> **Confirm kora baki:** 5 ta stage er exact naam. Ekta possible flow:
> `Checked-in → Inspection → Estimate Approval → In Repair → Ready / Delivered`

### M8. Invoice & Payment

- [ ] Approved items theke **final invoice** generate
- [ ] Customer magic link page e invoice dekhbe
- [ ] **Razorpay** payment (UPI / card)
- [ ] Payment success hole **PDF receipt** download
- [ ] Payment confirmation WhatsApp e jabe
- [ ] Payment status garage dashboard e update

### M9. Customer Portal (Magic Link, No Login)

Customer ekta unique, secure link pabe. Link khulle eguli korte parbe:

- [ ] Live **5-step job progress tracker** dekha
- [ ] Check-in ar inspection **photo** dekha
- [ ] **Estimate** ar repair details review
- [ ] Repair item **approve / decline**
- [ ] **Final invoice** dekha
- [ ] **Razorpay** e pay kora
- [ ] **PDF receipt** download
- [ ] Garage ke **rate** kora + **Google Review** link e jaoa
- [ ] **"Call Advisor"** button (assigned advisor ke direct call)
- [ ] **Add-on services** browse kore **"Buy Now"**
- [ ] **Extra repair request** pathano (M10)
- [ ] Oi garage er branding e dekhabe

> Dev note: magic link token unguessable hote hobe, ek job/vehicle e scoped thakbe. Expiry rule ki hobe seta decide korte hobe.

### M10. Attention Items & Additional Repair Requests

Regular servicing er baire customer extra kaj request korte parbe.

**Categories (shob gulay photo upload thakbe):**

- Minor denting & painting
- Mechanical repair
- Electrical repair
- Tyre change/replacement

**Flow:**

```
Customer category select kore
  → photo upload + problem describe kore
  → "Ask for Quote" submit
  → Service Advisor review kore custom quotation pathay
  → Customer quote review kore "Buy Now" diye approve kore
```

- [ ] Customer side request form
- [ ] Garage side request inbox + quotation banano
- [ ] Quote customer ke pathano (WhatsApp + link)
- [ ] "Buy Now" approve → job e add / payment

### M11. WhatsApp Notifications & Communication

WhatsApp shudhu notify korbe ar link pathabe. Asol action PWA te hobe.

**Automated message trigger:**

- [ ] Vehicle check-in
- [ ] Inspection complete / photo ready
- [ ] Repair progress (status change)
- [ ] Estimate ready
- [ ] Approval request (example: part er photo approve korte bola)
- [ ] Payment confirmation

**Requirement:**

- [ ] Message jabe **oi garage er business identity** theke
- [ ] Prottek message e **PWA er deep link** thakbe (estimate / photo / repair request / payment / approval page)
- [ ] Advisor dorkar hole customer er sathe WhatsApp e manually kotha bolte parbe

> **Confirm kora baki:** WhatsApp provider/integration method, approved message templates. Template gula age theke approve korate hoy, tai eta early start korte hobe.

### M12. Offline Support & Sync

- [ ] Network kharap hole supported data **local e save** (example: check-in form, photo queue)
- [ ] Connection fire ashle **auto sync**
- [ ] WhatsApp send, payment, live server data er jonno **online lagbe** (UI te clear dekhate hobe)
- [ ] Sync status indicator (pending / synced / failed)

> **Confirm kora baki:** kon kon screen/action offline e kaj korbe, ar sync er somoy **conflict** hole ki hobe.

### M13. PWA

- [ ] Installable (manifest, icons, add-to-home-screen)
- [ ] Mobile-first responsive UI (garage staff phone theke chalabe)
- [ ] Camera access (check-in photo, part photo/video)

---

## 3. Core Data Entities (rough)

```
Garage            (branding, gst, review_link, advisor_contact, storage_quota, storage_used)
User              (super_admin | garage_owner | staff) → garage_id
Customer          (name, phone) → garage_id
Vehicle           (reg_number, type: sedan|suv|muv) → customer_id
Job               (status: 5 stage, magic_link_token) → vehicle_id, garage_id
InspectionMedia   (photo/video, step 1–5 | extra) → job_id
Estimate          → job_id
EstimateItem      (part | labour, qty, price, gst, approval: pending|approved|declined)
Invoice           → job_id
Payment           (razorpay ids, status, receipt_pdf) → invoice_id
Service           (add-on: name, description, price) → garage_id
RepairRequest     (category, description, photos, status) → job/vehicle
Quotation         → repair_request_id
Rating            (score, comment) → job_id
NotificationLog   (whatsapp, template, status) → job_id
```

---

## 4. Main User Flow (end to end)

```
1. Super Admin garage onboard kore → garage login pay
2. Garage branding + service catalogue + price setup kore
3. Car ashe → Staff check-in kore (customer, vehicle, 5 photo)
        → Customer WhatsApp e magic link pay
4. Inspection → Estimate build (parts + labour + GST)
        → Customer item-wise approve/decline kore
5. Job board e status update hote thake → customer live tracker e dekhe
6. Kaj shesh → Final invoice → Customer Razorpay e pay kore → PDF receipt
7. Customer rating dey / Google Review e jay
   (Majhe je kono somoy: add-on "Buy Now" ba extra repair "Ask for Quote")
```

---

## 5. Development er Age Confirm Korte Hobe

- [ ] 5 ta job stage er final naam ar workflow
- [ ] Garage onboarding model, roles/permissions, ek garage e multiple staff login thakbe kina
- [ ] Per-garage storage quota, max file size, photo/video format
- [ ] Offline e kon action support hobe + sync conflict handling
- [ ] WhatsApp provider, message templates
- [ ] Razorpay merchant account (client er), payment config
- [ ] GST rules, garage branding, service catalogue, add-on price
- [ ] Magic link expiry/security rule
- [ ] Ek customer er multiple active job thakle magic link kemon kaj korbe

> **Scope rule:** ei file e je feature nai, ba pore workflow change hole, seta alada kore discuss kore agree korar por implement hobe.

---

## 6. UI / Workflow Reference (client er deya)

Reference hisebe dekhar jonno. Copy korar jonno na.

- GarageSolo: https://www.getapp.com.au/software/2400996/garagesolo
- Garage Desk: https://www.getapp.com.au/software/2102143/garage-desk
- MechMate: https://sourceforge.net/software/product/MechMate/
- Tekmetric (digital vehicle inspection + customer approval): https://tekmetric.com/post/digital-vehicle-inspection-software-increase-sales-aro
