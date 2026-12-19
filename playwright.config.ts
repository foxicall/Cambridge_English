import {defineConfig} from '@playwright/test'
import {existsSync} from 'node:fs'

export default defineConfig({
  testDir: 'e2e', workers: 2, timeout: 60000, expect: {timeout: 12000},
  use: {
    baseURL:'http://localhost:3000',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
      args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']
    }
  }
})
