const couchbase = require('couchbase')

// #tag::stored-fields[]
class Account {
  constructor(username, email, sessionId) {
    this.username = username
    this.email = email
    this.sessionId = sessionId
  }

  toJSON() {
    return { username: this.username, email: this.email }
  }
}

async function storeAccount(collection) {
  const account = new Account('jsmith', 'jsmith@example.com', 'a1b2c3')

  await collection.upsert('account-jsmith', account)

  // Stored document: {"username":"jsmith","email":"jsmith@example.com"}
}
// #end::stored-fields[]

async function main() {
  const cluster = await couchbase.connect('couchbase://localhost', {
    username: 'Administrator',
    password: 'password',
  })
  const collection = cluster.bucket('travel-sample').defaultCollection()

  await storeAccount(collection)

  const result = await collection.get('account-jsmith')
  console.log(JSON.stringify(result.content))

  await cluster.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
