#!/usr/bin/env node
// Copyright (C) 2026 Danijel Kusić. SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { checkTranslation } from './index.js'
const args = process.argv.slice(2)
if (args.length !== 2) {
  console.error('Usage: ai-translation-guard SOURCE TARGET')
  process.exitCode = 2
} else {
  try {
    const read = path => new TextDecoder('utf-8', {fatal:true}).decode(readFileSync(path))
    const result = checkTranslation(read(args[0]), read(args[1]))
    console.log(JSON.stringify(result))
    process.exitCode = result.ok ? 0 : 1
  } catch (error) {
    console.error('Cannot read UTF-8 input:', error.code || 'invalid input')
    process.exitCode = 2
  }
}
