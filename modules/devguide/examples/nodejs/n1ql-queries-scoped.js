var couchbase = require('couchbase');

const cluster = new couchbase.Cluster(
  'couchbase://localhost',
  { username: 'Administrator', password: 'password' }
)

async function start() {
  console.log('start')
}

// tag::queryscope[]
const bucket = cluster.bucket("travel-sample");
const scope = bucket.scope("inventory");

async function queryScope() {
  const query = `
    SELECT airportname, city FROM airport
    WHERE city='San Jose'
  `;

  try {
    let result = await scope.query(query)
    console.log("Result:", result)
    return result
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::queryscope[]

// tag::queryplaceholders[]
async function queryPlaceholders() {
  const query = `
  SELECT airportname, city FROM airport
  WHERE city=$1
  `;
  const options = { parameters: ['San Jose'] }

  try {
    let result = await scope.query(query, options)
    console.log("Result:", result)
    return result
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::queryplaceholders[]

// tag::queryresults[]
async function queryResults() {
  const query = `
  SELECT airportname, city FROM airport
  WHERE tz LIKE '%Los_Angeles'
    AND airportname LIKE '%Intl';
  `
  try {
    let results = await scope.query(query);
    results.rows.forEach((row) => {
      console.log('Query row: ', row)
    })
    return results
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::queryresults[]

// tag::querynamed[]
async function queryNamed() {
  const query = `
    SELECT airportname, city FROM airport
    WHERE city=$CITY;
  `
  const options = { parameters: { CITY: 'Reno' } }

  try {
    let result = await scope.query(query, options)
    console.log("Result:", result)
    return result
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::querynamed[]

// tag::querytimeout[]
async function queryTimeout() {
  const query = `
    SELECT airportname, city FROM airport
    WHERE city='San Jose'
  `
  const options = { timeout: 10000 }

  try {
    let result = await scope.query(query, options)
    console.log("Result:", result)
    return result
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::querytimeout[]

// tag::queryusereplica[]
async function queryUseReplica() {
  const query = `
    SELECT airportname, city FROM airport
    WHERE city='San Jose'
  `
  const options = { useReplica: true }

  try {
    let result = await scope.query(query, options)
    console.log("Result:", result)
    return result
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::queryusereplica[]

// tag::queryprepared[]
async function queryPrepared() {
  const query = `
    SELECT airportname, city
    FROM \`travel-sample\`.inventory.airport
    WHERE city=$1;
  `
  const options = { adhoc: false, parameters: ['London'] }

  try {
    let result = await cluster.query(query, options)
    result.rows.forEach((row) => {
      console.log('Query row: ', row)
    })
    return result
  } catch (error) {
    console.error('Query failed: ', error)
  }
}
// end::queryprepared[]

start()
  .then(queryScope)
  .then(queryPlaceholders)
  .then(queryNamed)
  .then(queryResults)
  .then(queryTimeout)
  .then(queryUseReplica)
  .then(queryPrepared)
  .then(process.exit);
