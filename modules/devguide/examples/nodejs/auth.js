// Example requires:
//  - /etc/hosts (or C:\Windows\System32\Drivers\etc\hosts on Windows)
//     with `127.0.0.1 node2.example.com`
'use strict'

const couchbase = require('couchbase')

async function getToken() {
  return 'your-jwt'
}

async function go() {
  // tag::rbac-auth[]
  var cluster = await couchbase.connect('couchbase://localhost', {
    username: 'Administrator',
    password: 'password',
  })
  // end::rbac-auth[]

  // tag::many-hosts[]
  cluster = await couchbase.connect(
    'couchbase://node1.example.com,node2.example.com',
    {
      username: 'Administrator',
      password: 'password',
    }
  )
  // end::many-hosts[]

  try {
    // tag::alt-addresses[]
    cluster = await couchbase.connect(
      'couchbase://192.168.56.101:1234,192.168.56.102:5678',
      {
        username: 'Administrator',
        password: 'password',
      }
    )
    // end::alt-addresses[]
  } catch (e) {
    console.log('[alt-addresses] requires an alternate address\n')
  }

  try {
    // tag::alt-addresses-external[]
    cluster = await couchbase.connect(
      'couchbase://localhost?network=external',
      {
        username: 'Administrator',
        password: 'password',
      }
    )
    // end::alt-addresses-external[]
  } catch (e) {
    console.log('[alt-addresses-external] requires an alternate address\n')
  }

  try {
    // tag::tls-cacert[]
    cluster = await couchbase.connect('couchbases://127.0.0.1', {
      username: 'Administrator',
      password: 'password',
      security: {
        trustStorePath: '/path/to/ca/certificates.pem',
      },
    })
    // end::tls-cacert[]
  } catch (e) {
    console.log('[tls-cacert] requires a valid certificate\n')
  }

  try {
    // tag::cert-auth[]
    cluster = await couchbase.connect('couchbase://localhost', {
      authenticator: new couchbase.CertificateAuthenticator(
        '/path/to/client/certificate.pem',
        '/path/to/client/key.pem'
      ),
      security: {
        trustStorePath: '/path/to/ca/certificates.pem',
      }
    })
    // end::cert-auth[]
  } catch (e) {
    console.log('[cert-auth] requires a valid certificate\n')
  }

  try {
    // tag::jwt-connect[]
    // Replace getToken() with code that gets a token from your identity provider.
    const token = await getToken()

    cluster = await couchbase.connect('couchbases://your-ip', {
      authenticator: new couchbase.JwtAuthenticator(token),
    })
    // end::jwt-connect[]

    // tag::jwt-refresh[]
    const newToken = await getToken()
    cluster.updateCredentials(new couchbase.JwtAuthenticator(newToken))
    // end::jwt-refresh[]
  } catch (e) {
    console.log('[jwt-connect] requires a valid token\n')
  }
}
go()
  .then((res) => console.log('DONE:', res))
  .then(process.exit)
