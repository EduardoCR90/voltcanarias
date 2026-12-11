import { defineConfig, defineType } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { documents } from './schema.mjs';

const singletonTypes = ['brandSettings', 'home', 'blogSettings'];
const singletonIds = ['volt-brand', 'volt-home', 'volt-blog'];

export default defineConfig({
  name: 'default',
  title: 'Voltcanarias',
  projectId: 'mkqe6ycf',
  dataset: 'production',
  basePath: '/studio',
  plugins: [
    structureTool({
      structure: (S) => S.list().title('Voltcanarias').items([
        ...singletonTypes.map((type, index) => S.listItem()
          .title(documents.find((doc) => doc.name === type)?.title ?? type)
          .child(S.document().schemaType(type).documentId(singletonIds[index]))),
        S.divider(),
        ...S.documentTypeListItems().filter((item) => !singletonTypes.includes(item.getId() ?? '')),
      ]),
    }),
    visionTool(),
  ],
  schema: {
    types: documents.map((document) => defineType({ ...document, type: 'document' })),
    templates: (templates) => templates.filter((template) => !singletonTypes.includes(template.schemaType)),
  },
  document: {
    actions: (actions, context) => singletonTypes.includes(context.schemaType)
      ? actions.filter(({ action }) => action !== 'duplicate' && action !== 'delete')
      : actions,
  },
});
