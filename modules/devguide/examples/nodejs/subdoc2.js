'use strict'

const couchbase = require('couchbase')

async function go() {
  const cluster = await couchbase.connect('couchbase://localhost', {
    username: 'Administrator',
    password: 'password',
  })

  // Open a bucket to allow cluster-level querying
  var bucket = cluster.bucket('travel-sample')

  var collection = bucket.scope('tenant_agent_00').collection('users')

  await collection.upsert('hotel_1368', {
    title: 'Ayr (Scotland)',
    name: 'Enterkine House Hotel',
    address: 'by Annbank. Ayrshire',
    directions: '5 miles off A77, follow B742 to Mossblown then Annbank',
    phone: '+44 1292 520580',
    tollfree: null,
    email: null,
    fax: null,
    url: 'http://www.enterkine.com',
    checkin: '2.00pm',
    checkout: '11am',
    price: 'from £100',
    geo: {
      lat: 55.48034590743372,
      lon: -4.51612114906311,
      accuracy: 'ROOFTOP',
    },
    type: 'hotel',
    id: 1368,
    country: 'United Kingdom',
    city: 'South Ayrshire',
    state: null,
    reviews: [],
    public_likes: [
      'Georgette Rutherford V',
      'Ms. Devante Bruen',
      'Anderson Schmidt',
      'Mr. Kareem Harvey',
      'Tessie Shields',
      'Floyd Bradtke III',
      'Maurice McDermott',
      'Michel Franecki',
      'Laila Ernser',
    ],
    vacancy: true,
    description: 'four star country house hotel situated in 350 acres of woodland estate yet only 10 mins from Prestwick ,Ayr and Troon. Award winning food by Paul Moffat and team',
    alias: null,
    pets_ok: false,
    free_breakfast: true,
    free_internet: false,
    free_parking: false,
  })

  console.log('lookup-get')
  // tag::lookup-get[]
  var result = await collection.lookupIn('hotel_1368', [
    couchbase.LookupInSpec.get('country'),
  ])
  var country = result.content[0].value //'United Kingdom'
  // end::lookup-get[]

  console.log('lookup-exists')
  // tag::lookup-exists[]
  var result = await collection.lookupIn('hotel_1368', [
    couchbase.LookupInSpec.exists('geo.does_not_exist'),
  ])
  console.log('Path exists? ', result.content[0].value)

  // Path exists? false
  // end::lookup-exists[]

  console.log('lookup-multi')
  // tag::lookup-multi[]
  var result = await collection.lookupIn('hotel_1368', [
    couchbase.LookupInSpec.get('country'),
    couchbase.LookupInSpec.exists('geo.does_not_exist'),
  ])

  console.log(result.content[0].value) // United Kingdom
  console.log('Path exists?', result.content[1].value) // false
  // end::lookup-multi[]

  console.log('mutate-upsert')
  // tag::mutate-upsert[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.upsert('fax', '311-555-0151'),
  ])
  // end::mutate-upsert[]

  console.log('mutate-insert')
  // tag::mutate-insert[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.insert('alt_email', 'hotel1368-alt@example.com'),
  ])
  // Success

  try {
    await collection.mutateIn('hotel_1368', [
      couchbase.MutateInSpec.insert('alt_email', 'hotel1368-alt@example.com'),
    ])
  } catch (e) {
    if (e instanceof couchbase.PathExistsError) {
      console.log('Path already exists...')
    } else {
      throw e
    }
  }
  // end::mutate-insert[]

  console.log('mutate-multi')
  // tag::mutate-multi[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.remove('fax'),
    couchbase.MutateInSpec.replace('email', 'hotel1368@example.com'),
  ])
  // end::mutate-multi[]

  console.log('mutate-arrayappend')
  // tag::mutate-arrayappend[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.arrayAppend('public_likes', 'Mike Rutherford'),
  ])

  // public_likes is now ['Georgette Rutherford V', ..., 'Laila Ernser', 'Mike Rutherford']
  // end::mutate-arrayappend[]

  console.log('mutate-arrayprepend')
  // tag::mutate-arrayprepend[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.arrayPrepend('public_likes', 'John Smith'),
  ])

  // public_likes is now ['John Smith', 'Georgette Rutherford V', ...]
  // end::mutate-arrayprepend[]

  console.log('mutate-tl-arrayappend')
  // tag::mutate-tl-arrayappend[]
  await collection.upsert('my_array', [])
  await collection.mutateIn('my_array', [
    couchbase.MutateInSpec.arrayAppend('', 'some element'),
  ])

  // the document my_array is now ['some element']
  // end::mutate-tl-arrayappend[]

  console.log('mutate-tl-arrayappend-multi')
  // tag::mutate-tl-arrayappend-multi[]
  await collection.mutateIn('my_array', [
    couchbase.MutateInSpec.arrayAppend('', ['elem1', 'elem2', 'elem3'], {
      multi: true,
    }),
  ])

  // the document my_array is now ['some_element', 'elem1', 'elem2', 'elem3']
  // end::mutate-tl-arrayappend-multi[]

  console.log('mutate-tl-arrayappend-array')
  // tag::mutate-tl-arrayappend-array[]
  await collection.mutateIn('my_array', [
    couchbase.MutateInSpec.arrayAppend('', ['elem1', 'elem2', 'elem3']),
  ])

  // the document my_array is now ['some_element', ['elem1', 'elem2', 'elem3']]
  // end::mutate-tl-arrayappend-array[]

  console.log('mutate-tl-arrayappend-multibad')
  // tag::mutate-tl-arrayappend-multibad[]
  await collection.mutateIn('my_array', [
    couchbase.MutateInSpec.arrayAppend('', 'elem1'),
    couchbase.MutateInSpec.arrayAppend('', 'elem2'),
    couchbase.MutateInSpec.arrayAppend('', 'elem3'),
  ])
  // end::mutate-tl-arrayappend-multibad[]

  console.log('mutate-createpaths')
  try {
    // This fails due to https://issues.couchbase.com/browse/JSCBC-1045
    // TODO: Remove try/catch block when the above issue is fixed.
    // tag::mutate-createpaths[]
    await collection.mutateIn('hotel_1368', [
      couchbase.MutateInSpec.arrayAppend('some.path', 'Hello World', {
        createPath: true,
      }),
    ])
    // end::mutate-createpaths[]
  } catch (e) {
    if (e instanceof couchbase.PathNotFoundError) {
      console.log(e.toString())
    } else {
      throw e
    }
  }

  console.log('mutate-arrayaddunique')
  // tag::mutate-arrayaddunique[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.arrayAddUnique('public_likes', 'Terry Smith'),
  ])

  // => Success

  try {
    await collection.mutateIn('hotel_1368', [
      couchbase.MutateInSpec.arrayAddUnique('public_likes', 'Terry Smith'),
    ])
  } catch (e) {
    if (e instanceof couchbase.PathExistsError) {
      console.log('Path already exists, not adding unique value')
    } else {
      throw e
    }
  }
  // end::mutate-arrayaddunique[]

  console.log('mutate-arrayinsert')
  // tag::mutate-arrayinsert[]
  await collection.upsert('array', ['Hello', 'world'])
  await collection.mutateIn('array', [
    couchbase.MutateInSpec.arrayInsert('[1]', 'cruel'),
  ])
  // end::mutate-arrayinsert[]

  console.log('mutate-replace-element')
  // tag::mutate-replace-element[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.replace('public_likes[0]', 'Mike Rutherford'),
  ])
  // end::mutate-replace-element[]

  console.log('mutate-increment')
  // tag::mutate-increment[]
  var result = await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.increment('logins', 1),
  ])

  console.log(result.content[0]) // 1
  // end::mutate-increment[]

  console.log('mutate-decrement')
  // tag::mutate-decrement[]
  await collection.upsert('player432', {
    gold: 1000,
  })

  var result = await collection.mutateIn('player432', [
    couchbase.MutateInSpec.decrement('gold', 150),
  ])
  // => player 432 now has 850 gold remaining
  // end::mutate-decrement[]

  console.log('mutate-upsert-parents')
  try {
    // This fails due to https://issues.couchbase.com/browse/JSCBC-1045
    // TODO: Remove try/catch block when the above issue is fixed.
    // tag::mutate-upsert-parents[]
    await collection.mutateIn('hotel_1368', [
      couchbase.MutateInSpec.upsert(
        'level_0.level_1.foo.bar.phone',
        {
          num: '311-555-0101',
          ext: 16,
        },
        {
          createPath: true,
        }
      ),
    ])
    // end::mutate-upsert-parents[]
  } catch (e) {
    if (e instanceof couchbase.PathNotFoundError) {
      console.log(e.toString())
    } else {
      throw e
    }
  }

  console.log('mutate-store-semantics')
  // tag::mutate-store-semantics[]
  try {
    // Mutate fields in a document that may or may not exist.
    await collection.mutateIn(
      'alice-123',
      [
        couchbase.MutateInSpec.insert('name', 'Alice'),
        couchbase.MutateInSpec.upsert('email', 'alice@test.com'),
      ],
      {
        storeSemantics: couchbase.StoreSemantics.Upsert,
      }
    )
  } catch (e) {
    if (e instanceof couchbase.PathExistsError) {
      console.log('Path already exists, not adding unique value')
    } else {
      throw e
    }
  }
  // end::mutate-store-semantics[]

  console.log('mutate-cas')
  // tag::mutate-cas[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.arrayAppend('public_likes', 'Ann Smith'),
  ])
  // end::mutate-cas[]

  console.log('mutate-cas-noconflict')
  // tag::mutate-cas-noconflict[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.arrayAppend('reviews', {
      author: 'Nedra Cronin',
      content: 'Very nice hotel',
    }),
  ])
  // end::mutate-cas-noconflict[]

  console.log('cas')
  var res = await collection.get('hotel_1368')
  var SOME_CAS = res.cas
  // tag::cas[]
  await collection.mutateIn(
    'hotel_1368',
    [couchbase.MutateInSpec.insert('alt_address', '17 Olcott St')],
    {
      cas: SOME_CAS,
    }
  )
  // end::cas[]

  /* These examples currently blocked JSCBC-637
  console.log("mutate-persistto")
  // tag::mutate-persistto[]
  await collection.mutateIn(
    "hotel_1368",
    [couchbase.MutateInSpec.insert("alt_name", "Enterkine House")],
    {
      durabilityPersistTo: 1,
      durabilityReplicateTo: 1,
    }
  );
  // end::mutate-persistto[]

  console.log("mutate-durability")
  // tag::mutate-durability[]
  await collection.mutateIn(
    "couchbase123",
    [couchbase.MutateInSpec.insert("name", "mike")],
    {
      durabilityLevel: couchbase.DurabilityLevel.Majority,
    }
  );
  // end::mutate-durability[]
   */

  // tag::lookup-in-any-replica[]
  try {
    result = await collection.lookupInAnyReplica('hotel_1368', [
      couchbase.LookupInSpec.get('country'),
    ])
    const country = result.content[0].value //'United Kingdom'
    console.log(`Country=${country}`)
    console.log(`Is result replica=${result.isReplica}`)
  } catch (err) {
    if (err instanceof couchbase.PathNotFoundError) {
      console.log(`The version of the document on the server node 
      that responded quickest did not have the requested 
      field.`)
    } else if (err instanceof couchbase.DocumentUnretrievableError) {
      console.log('Document not present on any server node.')
    }
  }
  // end::lookup-in-any-replica[]

  // tag::lookup-in-all-replicas[]
  result = await collection.lookupInAllReplicas('hotel_1368', [
    couchbase.LookupInSpec.get('country'),
  ])
  result.forEach((res) => {
    try {
      const country = res.content[0].value //'United Kingdom'
      console.log(`Country=${country}`)
      console.log(`Is result replica=${res.isReplica}`)
    } catch (err) {
      if (err instanceof couchbase.PathNotFoundError) {
        console.log(`The version of the document on one of the server nodes 
        did not have the requested field.`)
      }
    }
  })
  // end::lookup-in-all-replicas[]

  console.log('xattr-write')
  // tag::xattr-write[]
  await collection.mutateIn('hotel_1368', [
    couchbase.MutateInSpec.upsert('audit.reviewed_by', 'jsmith', {
      xattr: true,
      createPath: true,
    }),
  ])
  // end::xattr-write[]

  console.log('xattr-read')
  // tag::xattr-read[]
  var result = await collection.lookupIn('hotel_1368', [
    couchbase.LookupInSpec.get('audit.reviewed_by', { xattr: true }),
  ])
  var reviewer = result.content[0].value // 'jsmith'
  // end::xattr-read[]


  cluster.close()
}
go()
  .then((res) => console.log('DONE:', res))
  .then(process.exit)
