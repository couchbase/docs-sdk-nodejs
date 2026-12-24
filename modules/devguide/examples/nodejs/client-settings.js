'use strict'

const couchbase = require('couchbase')

async function main() {
  // tag::connect-options[]
  const cluster = await couchbase.connect(
    'couchbase://localhost?config_poll_interval=5000',
    {
      username: 'Administrator',
      password: 'password',
      timeouts: {
        kvTimeout: 5000,
        queryTimeout: 120000,
      },
      tracingConfig: {
        enableTracing: true,
        kvThreshold: 100,
      },
    }
  )
  // end::connect-options[]

  const result = await cluster.query('SELECT 1 AS one')
  console.log(result.rows)

  await cluster.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
