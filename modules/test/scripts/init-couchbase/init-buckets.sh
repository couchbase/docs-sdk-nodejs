#!/bin/bash

# exit immediately if a command fails or if there are unset vars
set -euo pipefail

CB_USER="${CB_USER:-Administrator}"
CB_PSWD="${CB_PSWD:-password}"
CB_HOST=localhost

CB_BUCKET_RAMSIZE="${CB_BUCKET_RAMSIZE:-128}"

echo "couchbase-cli bucket-create travel-sample..."
/opt/couchbase/bin/couchbase-cli bucket-create \
    -c ${CB_HOST} -u ${CB_USER} -p ${CB_PSWD} \
    --bucket travel-sample \
    --bucket-type couchbase \
    --bucket-ramsize ${CB_BUCKET_RAMSIZE} \
    --bucket-replica 0 \
    --bucket-priority low \
    --bucket-eviction-policy fullEviction \
    --storage-backend couchstore \
    --enable-flush 1 \
    --enable-index-replica 0 \
    --wait

sleep 5

echo "cbimport travel-sample..."
/opt/couchbase/bin/cbimport json --format sample --verbose \
    -c ${CB_HOST} -u ${CB_USER} -p ${CB_PSWD} \
    -b travel-sample \
    -d file:///opt/couchbase/samples/travel-sample.zip

echo "Waiting for the travel-sample indexes to be online..."
until curl --fail -s -u ${CB_USER}:${CB_PSWD} http://${CB_HOST}:8093/query/service \
    --data-urlencode "statement=SELECT RAW COUNT(*) FROM system:indexes WHERE state != 'online'" |
    jq -e '.results[0] == 0' >/dev/null; do
    echo "Waiting for the travel-sample indexes to be online. Trying again in 5 seconds."
    sleep 5
done

echo "create airports dataset"
curl --fail -s -u ${CB_USER}:${CB_PSWD} -H "Content-Type: application/json" -d '{
    "statement": "CREATE DATASET airports ON `travel-sample` WHERE `type`=\"airport\";",
    "pretty":true,
    "client_context_id":"test"
}' http://${CB_HOST}:8095/analytics/service

# echo "create scoped airport dataset"
# curl --fail -v -u ${CB_USER}:${CB_PSWD} -H "Content-Type: application/json" -d '{
#     "statement": "ALTER COLLECTION `travel-sample`.`inventory`.`airport` ENABLE ANALYTICS;",
#     "pretty":true,
#     "client_context_id":"test"
# }' http://${CB_HOST}:8095/analytics/service

# curl --fail -v -u ${CB_USER}:${CB_PSWD} -H "Content-Type: application/json" -d '{
#     "statement": "CONNECT LINK Local;",
#     "pretty":true,
#     "client_context_id":"test"
# }' http://${CB_HOST}:8095/analytics/service

echo "sleep 10 to allow stabilization..."
sleep 10

echo
echo "create index-hotel-description"
curl --fail -s -u ${CB_USER}:${CB_PSWD} -X PUT \
    http://${CB_HOST}:8094/api/index/index-hotel-description \
    -H 'cache-control: no-cache' \
    -H 'content-type: application/json' \
    -d @/init-couchbase/index-hotel-description.json

echo
echo "Waiting for index-hotel-description to be ready..."
until curl --fail -s -u ${CB_USER}:${CB_PSWD} http://${CB_HOST}:8094/api/index/index-hotel-description/count |
    jq -e '.count' | grep 917 >/dev/null; do # there are 917 docs to be processed in this index...
    echo "Waiting for index-hotel-description to be ready. Trying again in 10 seconds."
    sleep 10
done

echo
echo "create the scoped search indexes"
for index in vector-index vector-and-fts-index index-hotel-description; do
    file=/init-couchbase/vector-index.json
    if [ "${index}" = index-hotel-description ]; then file=/init-couchbase/index-hotel-description.json; fi
    jq --arg name "${index}" '.name = $name | del(.uuid, .sourceUUID)' "${file}" |
        curl --fail -s -u ${CB_USER}:${CB_PSWD} -X PUT \
            http://${CB_HOST}:8094/api/bucket/travel-sample/scope/inventory/index/${index} \
            -H 'content-type: application/json' -d @-
done

echo "Done."
