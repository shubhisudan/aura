// Quick script to verify environment variables are loaded
// Run: node verify-env.js

console.log('Checking environment variables...\n')

const requiredVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_MEASUREMENT_ID'
]

const fs = require('fs')
const path = require('path')

const envPath = path.join(__dirname, '.env')
const envContent = fs.readFileSync(envPath, 'utf8')

console.log('📄 .env file exists:', fs.existsSync(envPath))
console.log('📄 .env file content:\n')
console.log(envContent)
console.log('\n')

requiredVars.forEach(varName => {
  const regex = new RegExp(`^${varName}=(.+)$`, 'm')
  const match = envContent.match(regex)
  if (match) {
    const value = match[1].trim()
    console.log(`✅ ${varName}: ${value.substring(0, 20)}...`)
  } else {
    console.log(`❌ ${varName}: NOT FOUND`)
  }
})

console.log('\n⚠️  Note: Vite only reads .env files when the dev server starts.')
console.log('   If you just added these, restart your dev server: npm run dev')

