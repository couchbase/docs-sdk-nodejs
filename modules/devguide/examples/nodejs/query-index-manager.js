'use strict'

const couchbase = require('couchbase')

async function main() {
  // tag::creating-index-mgr[]
  const cluster = await couchbase.connect('couchbase://localhost', {
    username: 'Administrator',
    password: 'password',
  })
  const collection = cluster
    .bucket('travel-sample')
    .scope('tenant_agent_01')
    .collection('users')
  const queryIndexMgr = collection.queryIndexes()
  // end::creating-index-mgr[]

  console.info('\nExample - [primary]\n')
  // tag::primary[]
  await queryIndexMgr.createPrimaryIndex({
    // Set this if you wish to use a custom name
    // name: 'custom_name',
    ignoreIfExists: true,
  })
  // end::primary[]

  console.info('\nExample - [secondary]')
  // tag::secondary[]
  try {
    await queryIndexMgr.createIndex('tenant_agent_01_users_email', [
      'preferred_email',
    ])
  } catch (IndexExistsError) {
    console.info('Index already exists')
  }
  // end::secondary[]

  console.info('\nExample - [defer-indexes]')
  // tag::defer-indexes[]
  try {
    // Create a deferred index
    await queryIndexMgr.createIndex(
      'tenant_agent_01_users_phone',
      ['preferred_phone'],
      { deferred: true }
    )

    // Build any deferred indexes within `travel-sample`.tenant_agent_01.users
    await queryIndexMgr.buildDeferredIndexes()

    // Wait for indexes to come online
    await queryIndexMgr.watchIndexes(
      ['tenant_agent_01_users_phone'],
      30000 // milliseconds
    )
  } catch (IndexExistsError) {
    console.info('Index already exists')
  }
  // end::defer-indexes[]

  console.info('\nExample - [drop-primary-or-secondary-index]\n')
  // tag::drop-primary-or-secondary-index[]
  // Drop a primary index
  await queryIndexMgr.dropPrimaryIndex()

  // Drop a secondary index
  await queryIndexMgr.dropIndex('tenant_agent_01_users_email')
  // end::drop-primary-or-secondary-index[]
}

main()
  .catch((err) => {
    console.log('ERR:', err)
    process.exit(1)
  })
  .then(process.exit)
