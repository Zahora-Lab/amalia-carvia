#!/usr/bin/env node
// Da el rol de superadmin del CMS a un correo (crea la cuenta si no existe).
// Uso: npm run cms:superadmin -- correo@ejemplo.org
// Usa SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (del .env o del entorno). Es la única forma de
// nombrar a una superadmin: desde el panel solo se dan accesos de admin.
import { createClient } from '@supabase/supabase-js'

const email = process.argv[2]?.trim().toLowerCase()
const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

/** @param {string} message @returns {never} */
function fail(message) {
  console.error(`✖ ${message}`)
  process.exit(1)
}

if (!email?.includes('@')) fail('Indica el correo: npm run cms:superadmin -- correo@ejemplo.org')
if (!url || !serviceKey) fail('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env')

const { admin } = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
}).auth
const app_metadata = { role: 'superadmin' }

const PAGE_SIZE = 200
let found
for (let page = 1; !found; page++) {
  const { data, error } = await admin.listUsers({ page, perPage: PAGE_SIZE })
  if (error) fail(error.message)
  found = data.users.find((user) => user.email === email)
  if (data.users.length < PAGE_SIZE) break
}

const { error } = found
  ? await admin.updateUserById(found.id, { app_metadata })
  : await admin.createUser({ email, email_confirm: true, app_metadata })
if (error) fail(error.message)
console.log(`✔ ${email} es superadmin en ${new URL(url).host}`)
