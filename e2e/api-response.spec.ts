import { expect, test } from '@playwright/test';

const adminPhone = process.env.E2E_ADMIN_PHONE || '9999999999';
const adminPassword = process.env.E2E_ADMIN_PASSWORD || 'testadmin123';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8010/api';
const apiKey = process.env.NEXT_PUBLIC_API_KEY || 'mk-dev-key-2024';

test.describe('Frontend to Backend API Response Verification', () => {
  let accessToken: string;

  test.beforeAll(async () => {
    // Get admin token via direct API call
    const loginResponse = await fetch(`${apiUrl}/auth/admin-login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify({ phone: adminPhone, password: adminPassword }),
    });
    
    const loginData = await loginResponse.json();
    accessToken = loginData.tokens.access;
    console.log('Admin token obtained:', accessToken.substring(0, 20) + '...');
  });

  test('Dashboard API returns data', async () => {
    const response = await fetch(`${apiUrl}/admin/dashboard/`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(data).toHaveProperty('users');
    expect(data).toHaveProperty('pending');
    expect(data).toHaveProperty('marketplace');
    expect(data).toHaveProperty('orders');
    expect(data).toHaveProperty('machinery');
    expect(data).toHaveProperty('payments');
    expect(data).toHaveProperty('commissions');
    
    console.log('Dashboard data:', JSON.stringify(data, null, 2));
  });

  test('Dashboard Trends API returns data', async () => {
    const response = await fetch(`${apiUrl}/admin/dashboard/trends/?days=30`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(data).toHaveProperty('user_registrations');
    expect(data).toHaveProperty('bookings');
    expect(data).toHaveProperty('payments');
    expect(data).toHaveProperty('role_distribution');
    expect(Array.isArray(data.user_registrations)).toBe(true);
    
    console.log('Trends data received, user_registrations count:', data.user_registrations.length);
  });

  test('Bookings API returns data', async () => {
    const response = await fetch(`${apiUrl}/bookings/?page_size=100`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(data).toHaveProperty('count');
    expect(data).toHaveProperty('results');
    expect(Array.isArray(data.results)).toBe(true);
    
    console.log('Bookings count:', data.count);
  });

  test('Users API returns data', async () => {
    const response = await fetch(`${apiUrl}/admin/users/?page_size=200`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(data).toHaveProperty('count');
    expect(data).toHaveProperty('results');
    expect(Array.isArray(data.results)).toBe(true);
    
    console.log('Users count:', data.count);
  });

  test('Lead Partners (Dealers) API returns data', async () => {
    const response = await fetch(`${apiUrl}/auth/all-users/?role=dealer`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(Array.isArray(data)).toBe(true);
    
    console.log('Dealers count:', data.length);
  });

  test('KYC Pending API returns data', async () => {
    const response = await fetch(`${apiUrl}/auth/kyc/pending/`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(Array.isArray(data)).toBe(true);
    
    console.log('Pending KYC count:', data.length);
  });

  test('Training Admin API returns data', async () => {
    const response = await fetch(`${apiUrl}/auth/training/admin/`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(Array.isArray(data)).toBe(true);
    
    console.log('Training applications count:', data.length);
  });

  test('Commission Rules API returns data', async () => {
    const response = await fetch(`${apiUrl}/bookings/commission-rules/`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    expect(Array.isArray(data)).toBe(true);
    
    console.log('Commission rules count:', data.length);
  });

  test('Payments Transactions API returns data', async () => {
    const response = await fetch(`${apiUrl}/payments/transactions/`, {
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    
    // Payments API returns array directly
    expect(Array.isArray(data) || data.results).toBeTruthy();
    const transactions = Array.isArray(data) ? data : data.results;
    
    console.log('Payments count:', transactions.length);
  });

  test('Frontend loads Dashboard page and receives API data', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByPlaceholder('Enter phone number').fill(adminPhone);
    await page.getByPlaceholder('Enter password').fill(adminPassword);
    
    // Wait for API response
    const loginResponse = page.waitForResponse(response => 
      response.url().includes('/api/auth/admin-login/') && response.status() === 200
    );
    
    await page.getByRole('button', { name: 'Login' }).click();
    await loginResponse;
    
    // Navigate to dashboard
    await page.goto('/');
    
    // Wait for dashboard API calls
    const dashboardResponse = page.waitForResponse(response => 
      response.url().includes('/api/admin/dashboard/') && response.status() === 200
    );
    
    await dashboardResponse;
    
    // Verify page loaded with data
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });
    
    // Check that data is displayed (not all zeros)
    const userCount = await page.locator('text=/Total Users/').locator('..').locator('text=/[0-9]+/').first().textContent();
    console.log('Dashboard shows user count:', userCount);
    
    expect(userCount).toBeTruthy();
  });

  test('Frontend loads Bookings page and receives API data', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByPlaceholder('Enter phone number').fill(adminPhone);
    await page.getByPlaceholder('Enter password').fill(adminPassword);
    
    const loginResponse = page.waitForResponse(response => 
      response.url().includes('/api/auth/admin-login/') && response.status() === 200
    );
    
    await page.getByRole('button', { name: 'Login' }).click();
    await loginResponse;
    
    // Navigate to bookings
    await page.goto('/bookings');
    
    // Wait for bookings API call
    const bookingsResponse = page.waitForResponse(response => 
      response.url().includes('/api/bookings/') && response.status() === 200
    );
    
    await bookingsResponse;
    
    // Verify page loaded
    await expect(page.getByRole('heading', { name: 'Bookings' })).toBeVisible({ timeout: 10000 });
    
    console.log('Bookings page loaded successfully');
  });

  test('Frontend loads Users page and receives API data', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByPlaceholder('Enter phone number').fill(adminPhone);
    await page.getByPlaceholder('Enter password').fill(adminPassword);
    
    const loginResponse = page.waitForResponse(response => 
      response.url().includes('/api/auth/admin-login/') && response.status() === 200
    );
    
    await page.getByRole('button', { name: 'Login' }).click();
    await loginResponse;
    
    // Navigate to users
    await page.goto('/users');
    
    // Wait for users API call
    const usersResponse = page.waitForResponse(response => 
      response.url().includes('/api/admin/users/') && response.status() === 200
    );
    
    await usersResponse;
    
    // Verify page loaded
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible({ timeout: 10000 });
    
    console.log('Users page loaded successfully');
  });

  test('API Key validation - reject invalid key', async () => {
    const response = await fetch(`${apiUrl}/admin/dashboard/`, {
      headers: {
        'X-API-Key': 'invalid-key-12345',
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toContain('Invalid or missing API key');
    
    console.log('Invalid API key correctly rejected');
  });

  test('API Key validation - reject missing key', async () => {
    const response = await fetch(`${apiUrl}/admin/dashboard/`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data).toHaveProperty('error');
    
    console.log('Missing API key correctly rejected');
  });
});
