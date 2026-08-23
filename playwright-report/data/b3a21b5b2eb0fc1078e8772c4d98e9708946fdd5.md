# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin.spec.ts >> admin record-management workflows >> updates pricing and restores the original value
- Location: e2e/admin.spec.ts:193:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Save Pricing' })
    - locator resolved to <button disabled class="bg-green-700 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Save Pricing</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    44 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms

```

# Page snapshot

```yaml
- generic [ref=f2e1]:
  - button "Open Next.js Dev Tools" [ref=f2e7] [cursor=pointer]
  - alert [ref=f2e11]
  - complementary [ref=f2e12]:
    - generic [ref=f2e19]:
      - heading "ManaKrishi" [level=1] [ref=f2e20]
      - paragraph [ref=f2e21]: Admin Panel
    - navigation [ref=f2e22]:
      - link "Dashboard" [ref=f2e23] [cursor=pointer]:
        - /url: /
      - link "Bookings" [ref=f2e30] [cursor=pointer]:
        - /url: /bookings/
      - link "Users" [ref=f2e35] [cursor=pointer]:
        - /url: /users/
      - link "Partners" [ref=f2e42] [cursor=pointer]:
        - /url: /partners/
      - link "Area Managers" [ref=f2e49] [cursor=pointer]:
        - /url: /managers/
      - link "KYC Verification" [ref=f2e63] [cursor=pointer]:
        - /url: /kyc/
      - link "Lead Partners" [ref=f2e67] [cursor=pointer]:
        - /url: /lead-partners/
      - link "Commission Rules" [ref=f2e73] [cursor=pointer]:
        - /url: /commissions/
      - link "Payments" [ref=f2e79] [cursor=pointer]:
        - /url: /payments/
      - link "Reports" [ref=f2e83] [cursor=pointer]:
        - /url: /reports/
      - link "Settings" [ref=f2e87] [cursor=pointer]:
        - /url: /settings/
    - button "Logout" [ref=f2e93]
  - main [ref=f2e98]:
    - generic [ref=f2e99]:
      - heading "Settings" [level=1] [ref=f2e100]
      - generic [ref=f2e101]:
        - generic [ref=f2e103]:
          - heading "Service Pricing" [level=2] [ref=f2e104]
          - paragraph [ref=f2e105]: Price per acre for each service
        - generic [ref=f2e106]:
          - generic [ref=f2e107]:
            - generic [ref=f2e108]: 🚁
            - generic [ref=f2e109]:
              - generic [ref=f2e110]: Drone Spraying
              - generic [ref=f2e111]:
                - generic [ref=f2e112]: ₹
                - spinbutton [ref=f2e113]: "600"
                - generic [ref=f2e114]: / acre
          - generic [ref=f2e115]:
            - generic [ref=f2e116]: 🚜
            - generic [ref=f2e117]:
              - generic [ref=f2e118]: Tractor Rental
              - generic [ref=f2e119]:
                - generic [ref=f2e120]: ₹
                - spinbutton [ref=f2e121]: "700"
                - generic [ref=f2e122]: / acre
          - generic [ref=f2e123]:
            - generic [ref=f2e124]: ⚙️
            - generic [ref=f2e125]:
              - generic [ref=f2e126]: Rotavator
              - generic [ref=f2e127]:
                - generic [ref=f2e128]: ₹
                - spinbutton [ref=f2e129]: "500"
                - generic [ref=f2e130]: / acre
          - generic [ref=f2e131]:
            - generic [ref=f2e132]: 🌾
            - generic [ref=f2e133]:
              - generic [ref=f2e134]: Harvester
              - generic [ref=f2e135]:
                - generic [ref=f2e136]: ₹
                - spinbutton [ref=f2e137]: "1000"
                - generic [ref=f2e138]: / acre
          - generic [ref=f2e139]:
            - generic [ref=f2e140]: 🌱
            - generic [ref=f2e141]:
              - generic [ref=f2e142]: Seed Drill
              - generic [ref=f2e143]:
                - generic [ref=f2e144]: ₹
                - spinbutton [ref=f2e145]: "400"
                - generic [ref=f2e146]: / acre
          - generic [ref=f2e147]:
            - generic [ref=f2e148]: 💧
            - generic [ref=f2e149]:
              - generic [ref=f2e150]: Water Tanker
              - generic [ref=f2e151]:
                - generic [ref=f2e152]: ₹
                - spinbutton [ref=f2e153]: "800"
                - generic [ref=f2e154]: / acre
          - generic [ref=f2e155]:
            - generic [ref=f2e156]: 🔧
            - generic [ref=f2e157]:
              - generic [ref=f2e158]: Cultivator
              - generic [ref=f2e159]:
                - generic [ref=f2e160]: ₹
                - spinbutton [ref=f2e161]: "450"
                - generic [ref=f2e162]: / acre
          - generic [ref=f2e163]:
            - generic [ref=f2e164]: 🌿
            - generic [ref=f2e165]:
              - generic [ref=f2e166]: Fertilizer Spraying
              - generic [ref=f2e167]:
                - generic [ref=f2e168]: ₹
                - spinbutton [ref=f2e169]: "550"
                - generic [ref=f2e170]: / acre
        - button "Save Pricing" [disabled] [ref=f2e172]
      - generic [ref=f2e173]:
        - heading "General" [level=2] [ref=f2e174]
        - generic [ref=f2e175]:
          - generic [ref=f2e176]:
            - generic [ref=f2e177]: Support Phone
            - textbox [ref=f2e178]: "8886124318"
          - generic [ref=f2e179]:
            - generic [ref=f2e180]: Support Email
            - textbox [ref=f2e181]: support@manakrishi.in
          - generic [ref=f2e182]:
            - generic [ref=f2e183]: Dealer Commission (%)
            - spinbutton [active] [ref=f2e184]: "11"
```

# Test source

```ts
  98  |     await modal.locator('select').selectOption('drone_spraying');
  99  |     await modal.getByPlaceholder('e.g. Paddy').fill('Paddy');
  100 |     await modal.locator('input[type="number"]').fill('2');
  101 |     await modal.locator('input[type="date"]').fill(new Date(Date.now() + 86_400_000).toISOString().slice(0, 10));
  102 |     await modal.getByPlaceholder('e.g. 9:00 AM').fill('9:00 AM');
  103 |     await modal.getByPlaceholder('Village, Mandal, District').fill(testAddress);
  104 |     await modal.getByRole('button', { name: 'Next' }).click();
  105 |     await expect(modal.getByText('Optionally assign an operator now, or skip to let the system auto-assign.')).toBeVisible();
  106 | 
  107 |     const createResponse = page.waitForResponse(response => response.url().includes('/api/bookings/admin-create/') && response.request().method() === 'POST');
  108 |     await modal.getByRole('button', { name: 'Create Booking' }).click();
  109 |     await expect((await createResponse).status()).toBe(201);
  110 | 
  111 |     const row = page.locator('tr').filter({ hasText: testAddress });
  112 |     await expect(row).toBeVisible();
  113 |     for (const status of ['confirmed', 'operator_assigned', 'on_the_way', 'in_progress', 'completed']) {
  114 |       const response = page.waitForResponse(response => response.url().includes('/api/bookings/admin-update/') && response.request().method() === 'POST');
  115 |       await row.getByRole('button', { name: status.replace(/_/g, ' '), exact: true }).click();
  116 |       await expect((await response).ok()).toBeTruthy();
  117 |       await expect(row).toContainText(status.replace(/_/g, ' '));
  118 |     }
  119 |   });
  120 | });
  121 | 
  122 | test.describe('admin record-management workflows', () => {
  123 |   test.skip(!runMutations, 'Set E2E_ALLOW_MUTATIONS=true after seeding the local E2E fixtures.');
  124 | 
  125 |   test('approves KYC and completes a training application', async ({ page }) => {
  126 |     await page.goto('/kyc');
  127 |     await page.getByPlaceholder('Search by name or phone...').fill(fixturePhones.kycTraining);
  128 |     const kycCard = page.locator('.bg-white.rounded-xl.border').filter({ hasText: fixturePhones.kycTraining });
  129 |     const kycResponse = page.waitForResponse(response => response.url().includes('/api/auth/kyc/review/') && response.request().method() === 'POST');
  130 |     await kycCard.getByRole('button', { name: 'Approve KYC' }).click();
  131 |     await expect((await kycResponse).ok()).toBeTruthy();
  132 |     await expect(kycCard).toHaveCount(0);
  133 | 
  134 |     await page.getByRole('button', { name: /Training Applications/ }).click();
  135 |     await page.getByPlaceholder('Search by name, phone, or training type...').fill(fixturePhones.kycTraining);
  136 |     const trainingCard = page.locator('.bg-white.rounded-xl.border').filter({ hasText: fixturePhones.kycTraining });
  137 |     const approveResponse = page.waitForResponse(response => response.url().includes('/api/auth/training/admin/') && response.request().method() === 'POST');
  138 |     await trainingCard.getByRole('button', { name: 'Approve', exact: true }).click();
  139 |     await expect((await approveResponse).ok()).toBeTruthy();
  140 |     const completeResponse = page.waitForResponse(response => response.url().includes('/api/auth/training/admin/') && response.request().method() === 'POST');
  141 |     await trainingCard.getByRole('button', { name: 'Mark Completed' }).click();
  142 |     await expect((await completeResponse).ok()).toBeTruthy();
  143 |     await expect(trainingCard.getByText('Completed')).toBeVisible();
  144 |   });
  145 | 
  146 |   test('changes a user role and restores it', async ({ page }) => {
  147 |     await page.goto('/users');
  148 |     await page.getByPlaceholder('Search by name, phone, district...').fill(fixturePhones.role);
  149 |     const row = page.locator('tr').filter({ hasText: fixturePhones.role });
  150 |     await row.getByRole('button', { name: 'Change Role' }).click();
  151 |     await row.locator('select').selectOption('operator');
  152 |     await row.getByRole('button', { name: 'Save' }).click();
  153 |     await expect(row).toContainText('operator');
  154 |     await row.getByRole('button', { name: 'Change Role' }).click();
  155 |     await row.locator('select').selectOption('farmer');
  156 |     await row.getByRole('button', { name: 'Save' }).click();
  157 |     await expect(row).toContainText('farmer');
  158 |   });
  159 | 
  160 |   test('changes an operator district and restores it', async ({ page }) => {
  161 |     await page.goto('/partners');
  162 |     await page.getByPlaceholder('Search by name, phone, district, service...').fill(fixturePhones.district);
  163 |     const row = page.locator('tr').filter({ hasText: fixturePhones.district });
  164 |     await row.getByRole('button', { name: 'Change District' }).click();
  165 |     await row.getByPlaceholder('District').fill('E2E Updated District');
  166 |     await row.getByPlaceholder('State').fill('E2E State');
  167 |     await row.getByRole('button', { name: 'Save' }).click();
  168 |     await expect(row).toContainText('E2E Updated District');
  169 |     await row.getByRole('button', { name: 'Change District' }).click();
  170 |     await row.getByPlaceholder('District').fill('E2E Original District');
  171 |     await row.getByPlaceholder('State').fill('E2E Original State');
  172 |     await row.getByRole('button', { name: 'Save' }).click();
  173 |     await expect(row).toContainText('E2E Original District');
  174 |   });
  175 | 
  176 |   test('saves and deletes a dedicated commission rule', async ({ page }) => {
  177 |     const district = `E2E Commission ${uniqueSuffix}`;
  178 |     await page.goto('/commissions');
  179 |     await page.locator('select').first().selectOption('drone_spraying');
  180 |     await page.getByPlaceholder('e.g. Hyderabad (blank = all)').fill(district);
  181 |     await page.getByPlaceholder('e.g. 10').fill('12.5');
  182 |     const saveResponse = page.waitForResponse(response => response.url().includes('/api/bookings/commission-rules/') && response.request().method() === 'POST');
  183 |     await page.getByRole('button', { name: 'Save Rule' }).click();
  184 |     await expect((await saveResponse).status()).toBe(201);
  185 |     const row = page.locator('tr').filter({ hasText: district });
  186 |     await expect(row).toContainText('12.5%');
  187 |     const deleteResponse = page.waitForResponse(response => response.url().includes('/api/bookings/commission-rules/') && response.request().method() === 'DELETE');
  188 |     await row.getByRole('button').click();
  189 |     await expect((await deleteResponse).ok()).toBeTruthy();
  190 |     await expect(row).toHaveCount(0);
  191 |   });
  192 | 
  193 |   test('updates pricing and restores the original value', async ({ page }) => {
  194 |     await page.goto('/settings');
  195 |     const price = page.locator('input[type="number"]').first();
  196 |     const original = await price.inputValue();
  197 |     await price.fill(String(Number(original) + 1));
> 198 |     await page.getByRole('button', { name: 'Save Pricing' }).click();
      |                                                              ^ Error: locator.click: Test timeout of 30000ms exceeded.
  199 |     await expect(page.getByText('✓ Saved successfully')).toBeVisible();
  200 |     await price.fill(original);
  201 |     await page.getByRole('button', { name: 'Save Pricing' }).click();
  202 |     await expect(page.getByText('✓ Saved successfully')).toBeVisible();
  203 |   });
  204 | });
  205 | 
```