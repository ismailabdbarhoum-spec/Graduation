const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');
const { swaggerOptions } = require('../docs/swagger.config');
const env = require('./env');

const SNAPSHOT_PATH = path.join(__dirname, '..', '..', 'openapi', 'openapi.snapshot.json');

function deepMergeComponents(base = {}, overlay = {}) {
  return {
    ...base,
    ...overlay,
    schemas: { ...(base.schemas || {}), ...(overlay.schemas || {}) },
    responses: { ...(base.responses || {}), ...(overlay.responses || {}) },
    parameters: { ...(base.parameters || {}), ...(overlay.parameters || {}) },
    securitySchemes: { ...(base.securitySchemes || {}), ...(overlay.securitySchemes || {}) },
  };
}

/**
 * Merge OpenAPI objects: JSDoc-generated spec overrides snapshot paths/components.
 * Remove snapshot bridge once every route has @openapi JSDoc.
 */
function mergeOpenApiSpecs(snapshot, generated) {
  if (!snapshot) return generated;
  return {
    ...snapshot,
    ...generated,
    openapi: generated.openapi || snapshot.openapi,
    info: { ...snapshot.info, ...generated.info },
    tags: generated.tags?.length ? generated.tags : snapshot.tags,
    paths: { ...(snapshot.paths || {}), ...(generated.paths || {}) },
    components: deepMergeComponents(snapshot.components, generated.components),
  };
}

function buildServers() {
  return [
    {
      url: `http://localhost:${env.port}`,
      description: `Local development (PORT=${env.port})`,
    },
    {
      url: env.publicApiUrl,
      description: 'Production — override with PUBLIC_API_URL',
    },
  ];
}
// load the snapshot file
function loadSnapshot() {
  try {
    // eslint-disable-next-line import/no-dynamic-require, global-require
    return require(SNAPSHOT_PATH);
  } catch {
    return null;
  }
}

function loadSwaggerDocument() {
  const generated = swaggerJsdoc(swaggerOptions);
  const snapshot = loadSnapshot();
  const doc = mergeOpenApiSpecs(snapshot, generated);
  doc.servers = buildServers();
  return doc;
}

module.exports = {
  loadSwaggerDocument,
  SNAPSHOT_PATH,
};
