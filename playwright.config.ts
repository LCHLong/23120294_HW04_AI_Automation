import { defineConfig, devices } from '@playwright/test';

// Ensure localhost/127.0.0.1 bypasses any sandbox/system HTTP_PROXY
process.env.NO_PROXY = process.env.NO_PROXY
  ? `${process.env.NO_PROXY},localhost,127.0.0.1`
  : 'localhost,127.0.0.1';
process.env.no_proxy = process.env.NO_PROXY;

const studentId = process.env.STUDENT_ID || 'STUDENT_ID';
const runTimestamp = new Date().toISOString();
export const reportTitle = `Run by: ${studentId} | Timestamp: ${runTimestamp}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 30000,
  expect: {
    timeout: 5000,
  },
  metadata: {
    title: reportTitle,
    runBy: studentId,
    timestamp: runTimestamp,
  },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report', title: reportTitle }],
  ],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: {
          firefoxUserPrefs: {
            'network.security.ports.banned.override': '3000,5173,5174',
            'network.proxy.type': 0,
            'network.proxy.allow_hijacking_localhost': false,
          },
        },
      },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
