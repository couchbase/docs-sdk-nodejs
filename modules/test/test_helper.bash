setup() {
	DEVGUIDE_DIR=../modules/devguide/examples/nodejs
	HOWTOS_DIR=$DEVGUIDE_DIR
	PROJECT_DOCS_DIR=../modules/project-docs/examples
	HELLO_WORLD_DIR=$DEVGUIDE_DIR
	CONCEPT_DOCS_DIR=../modules/concept-docs/examples

	# Loads bats libraries from the Docker container `/` directory.
	load '../../node_modules/bats-support/load'
	load '../../node_modules/bats-assert/load'
}

function runExample() {
	cd $1
	run timeout 120 node $2
}

function runTSExample() {
	cd $1
	run timeout 120 ts-node $2
}

diag() {
	printf ' # %s\n' "$@" >&3
}
