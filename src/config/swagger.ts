import path from 'node:path';
import swaggerUi from 'swagger-ui-express';
import SwaggerParser from '@apidevtools/swagger-parser';

const swaggerDocumentPath = path.resolve(process.cwd(), 'src/docs/swagger.yaml');

const getswaggerDocument = async () => {
  return await SwaggerParser.bundle(swaggerDocumentPath);
};

export { swaggerUi, getswaggerDocument };
