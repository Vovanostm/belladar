import { test, expect } from '@playwright/test';

test.describe('Contacts feedback form', () => {
	test('submits successfully with valid payload', async ({ page }) => {
		await page.goto('/contacts', { waitUntil: 'domcontentloaded' });

		const form = page.getByTestId('contact-form');
		await expect(form).toBeVisible();

		await form.getByLabel('Name').fill('Test User');
		await form.getByLabel('Phone').fill('+7 (900) 000-00-00');
		await form.getByLabel('Email').fill('test@example.com');
		await form.getByLabel('Message').fill('Please call me back tomorrow.');
		await form.getByRole('checkbox').check();

		await form.getByRole('button', { name: 'Send' }).click();

		await expect(page).toHaveURL(/\/contacts\?success=true/);
		await expect(page.getByText('Спасибо, заявка отправлена.')).toBeVisible();
	});
});
