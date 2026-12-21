/* global module */
// Prism (npm run mock) depends on `postman-collection`, but only to read Postman files. We serve
// openapi.json, so that code never runs. The real package pulls in versions of faker, lodash,
// semver and uuid with known vulnerabilities and has no fixed release. This workspace takes its
// place in the install. Remove the folder when Prism no longer needs it.
class Collection {
  constructor() {
    throw new Error('Postman collections are not supported here. Point Prism at openapi.json.');
  }
}

module.exports = { Collection };
