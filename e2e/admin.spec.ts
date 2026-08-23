import { expect, test } from '@playwright/test';

const adminPhone = process.env.E2E_ADMIN_PHONE;
const adminPassword = process.env.E2E_ADMIN_PASSWORD;
const runMutations = process.env.E2E_ALLOW_MUTATIONS === 'true';
const uniqueSuffix = `${Date.now()}-${process.pid}`;
const farmerPhone = process.env.E2E_FARMER_PHONE || `9${uniqueSuffix.replace(/\D/g, '').slice(-9)}`;
const testAddress = `Playwright E2E ${uniqueSuffix}, Hyderabad`;
const fixturePhones = {
  kycTraining: '9999000101',
  role: '9999000102',
  district: '9999000103',
};

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.getByPlaceholder('Enter phone number').fill(adminPhone!);
  await page.getByPlaceholder('Enter password').fill(adminPassword!);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

async function visit(page: import('@playwright/test').Page, route: string, heading: string) {
  await page.goto(route);
  await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  await expect(page.getByText('Loading...')).toHaveCount(0);
}

test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title === 'rejects an invalid admin login through the backend') return;
  test.skip(!adminPhone || !adminPassword, 'Set E2E_ADMIN_PHONE and E2E_ADMIN_PASSWORD for a backend admin account.');
  await login(page);
});

test('rejects an invalid admin login through the backend', async ({ page }) => {
  await page.goto('/login');
  await page.getByPlaceholder('Enter phone number').fill('9999999999');
  await page.getByPlaceholder('Enter password').fill('not-the-admin-password');
  const response = page.waitForResponse(response => response.url().includes('/api/auth/admin-login/') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect((await response).status()).toBe(401);
  await expect(page.getByText('Invalid credentials')).toBeVisible();
});

test('loads every admin feature surface from the backend', async ({ page }) => {
  const routes = [
    ['/', 'Dashboard'], ['/bookings', 'Bookings'], ['/users', 'Users'],
    ['/partners', 'Service Partners'], ['/managers', 'Area Managers'], ['/kyc', 'KYC & Training'],
    ['/lead-partners', 'Lead Partners'], ['/commissions', 'Commission Rules'], ['/payments', 'Payments'],
    ['/commission', 'Commission'], ['/reports', 'Reports'], ['/settings', 'Settings'],
  ] as const;
  for (const [route, heading] of routes) await visit(page, route, heading);
});

test('supports read-only search, filters, and KYC/training navigation', async ({ page }) => {
  await page.goto('/users');
  await page.getByPlaceholder('Search by name, phone, district...').fill('playwright-no-match');
  await expect(page.getByText('No users found')).toBeVisible();
  await page.getByRole('button', { name: 'operator', exact: true }).click();

  await page.goto('/bookings');
  await page.getByPlaceholder('Search by booking ID, service, farmer...').fill('playwright-no-match');
  await expect(page.getByText('No bookings found')).toBeVisible();
  await page.getByRole('button', { name: 'pending', exact: true }).click();

  await page.goto('/partners');
  await page.getByRole('button', { name: /Machines by Area/ }).click();
  await expect(page.getByText(/No machine data available|total/).first()).toBeVisible();

  await page.goto('/kyc');
  await page.getByRole('button', { name: /Training Applications/ }).click();
  await expect(page.getByPlaceholder('Search by name, phone, or training type...')).toBeVisible();
});

test('validates an invalid commission rule without changing backend data', async ({ page }) => {
  await page.goto('/commissions');
  await page.getByPlaceholder('e.g. 10').fill('101');
  await page.getByRole('button', { name: 'Save Rule' }).click();
  await expect(page.getByText('Enter a valid percent (0–100)')).toBeVisible();
});

test.describe('mutating booking workflow', () => {
  test.skip(!runMutations, 'Set E2E_ALLOW_MUTATIONS=true to create a tagged farmer and booking, then progress it to completed.');

  test('creates a booking and progresses it from pending to completed', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/bookings');
    await page.getByRole('button', { name: 'New Booking' }).click();
    const modal = page.locator('.fixed.inset-0').last();
    await modal.getByPlaceholder('e.g. 9876543210').fill(farmerPhone);
    await modal.getByRole('button', { name: 'Lookup' }).click();
    await expect(modal.getByText('No existing farmer — a new account will be created.')).toBeVisible();
    await modal.getByPlaceholder('Full name').fill(`Playwright Farmer ${uniqueSuffix}`);
    await modal.locator('input').nth(2).fill('Hyderabad');
    await modal.locator('input').nth(3).fill('Telangana');
    await modal.getByRole('button', { name: 'Next' }).click();
    await modal.locator('select').selectOption('drone_spraying');
    await modal.getByPlaceholder('e.g. Paddy').fill('Paddy');
    await modal.locator('input[type="number"]').fill('2');
    await modal.locator('input[type="date"]').fill(new Date(Date.now() + 86_400_000).toISOString().slice(0, 10));
    await modal.getByPlaceholder('e.g. 9:00 AM').fill('9:00 AM');
    await modal.getByPlaceholder('Village, Mandal, District').fill(testAddress);
    await modal.getByRole('button', { name: 'Next' }).click();
    await expect(modal.getByText('Optionally assign an operator now, or skip to let the system auto-assign.')).toBeVisible();

    const createResponse = page.waitForResponse(response => response.url().includes('/api/bookings/admin-create/') && response.request().method() === 'POST');
    await modal.getByRole('button', { name: 'Create Booking' }).click();
    await expect((await createResponse).status()).toBe(201);

    const row = page.locator('tr').filter({ hasText: testAddress });
    await expect(row).toBeVisible();
    for (const status of ['confirmed', 'operator_assigned', 'on_the_way', 'in_progress', 'completed']) {
      const response = page.waitForResponse(response => response.url().includes('/api/bookings/admin-update/') && response.request().method() === 'POST');
      await row.getByRole('button', { name: status.replace(/_/g, ' '), exact: true }).click();
      await expect((await response).ok()).toBeTruthy();
      await expect(row).toContainText(status.replace(/_/g, ' '));
    }
  });
});

test.describe('admin record-management workflows', () => {
  test.skip(!runMutations, 'Set E2E_ALLOW_MUTATIONS=true after seeding the local E2E fixtures.');

  test('approves KYC and completes a training application', async ({ page }) => {
    await page.goto('/kyc');
    await page.getByPlaceholder('Search by name or phone...').fill(fixturePhones.kycTraining);
    const kycCard = page.locator('.bg-white.rounded-xl.border').filter({ hasText: fixturePhones.kycTraining });
    const kycResponse = page.waitForResponse(response => response.url().includes('/api/auth/kyc/review/') && response.request().method() === 'POST');
    await kycCard.getByRole('button', { name: 'Approve KYC' }).click();
    await expect((await kycResponse).ok()).toBeTruthy();
    await expect(kycCard).toHaveCount(0);

    await page.getByRole('button', { name: /Training Applications/ }).click();
    await page.getByPlaceholder('Search by name, phone, or training type...').fill(fixturePhones.kycTraining);
    const trainingCard = page.locator('.bg-white.rounded-xl.border').filter({ hasText: fixturePhones.kycTraining });
    const approveResponse = page.waitForResponse(response => response.url().includes('/api/auth/training/admin/') && response.request().method() === 'POST');
    await trainingCard.getByRole('button', { name: 'Approve', exact: true }).click();
    await expect((await approveResponse).ok()).toBeTruthy();
    const completeResponse = page.waitForResponse(response => response.url().includes('/api/auth/training/admin/') && response.request().method() === 'POST');
    await trainingCard.getByRole('button', { name: 'Mark Completed' }).click();
    await expect((await completeResponse).ok()).toBeTruthy();
    await expect(trainingCard.getByText('Completed')).toBeVisible();
  });

  test('changes a user role and restores it', async ({ page }) => {
    await page.goto('/users');
    await page.getByPlaceholder('Search by name, phone, district...').fill(fixturePhones.role);
    const row = page.locator('tr').filter({ hasText: fixturePhones.role });
    await row.getByRole('button', { name: 'Change Role' }).click();
    await row.locator('select').selectOption('operator');
    await row.getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText('operator');
    await row.getByRole('button', { name: 'Change Role' }).click();
    await row.locator('select').selectOption('farmer');
    await row.getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText('farmer');
  });

  test('changes an operator district and restores it', async ({ page }) => {
    await page.goto('/partners');
    await page.getByPlaceholder('Search by name, phone, district, service...').fill(fixturePhones.district);
    const row = page.locator('tr').filter({ hasText: fixturePhones.district });
    await row.getByRole('button', { name: 'Change District' }).click();
    await row.getByPlaceholder('District').fill('E2E Updated District');
    await row.getByPlaceholder('State').fill('E2E State');
    await row.getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText('E2E Updated District');
    await row.getByRole('button', { name: 'Change District' }).click();
    await row.getByPlaceholder('District').fill('E2E Original District');
    await row.getByPlaceholder('State').fill('E2E Original State');
    await row.getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText('E2E Original District');
  });

  test('saves and deletes a dedicated commission rule', async ({ page }) => {
    const district = `E2E Commission ${uniqueSuffix}`;
    await page.goto('/commissions');
    await page.locator('select').first().selectOption('drone_spraying');
    await page.getByPlaceholder('e.g. Hyderabad (blank = all)').fill(district);
    await page.getByPlaceholder('e.g. 10').fill('12.5');
    const saveResponse = page.waitForResponse(response => response.url().includes('/api/bookings/commission-rules/') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Save Rule' }).click();
    await expect((await saveResponse).status()).toBe(201);
    const row = page.locator('tr').filter({ hasText: district });
    await expect(row).toContainText('12.5%');
    const deleteResponse = page.waitForResponse(response => response.url().includes('/api/bookings/commission-rules/') && response.request().method() === 'DELETE');
    await row.getByRole('button').click();
    await expect((await deleteResponse).ok()).toBeTruthy();
    await expect(row).toHaveCount(0);
  });

  test('updates pricing and restores the original value', async ({ page }) => {
    await page.goto('/settings');
    const price = page.locator('input[type="number"]').first();
    const original = await price.inputValue();
    await price.fill(String(Number(original) + 1));
    await page.getByRole('button', { name: 'Save Pricing' }).click();
    await expect(page.getByText('✓ Saved successfully')).toBeVisible();
    await price.fill(original);
    await page.getByRole('button', { name: 'Save Pricing' }).click();
    await expect(page.getByText('✓ Saved successfully')).toBeVisible();
  });
});
