import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: 'y26b5kuh', dataset: 'production'},
  deployment: {appId: 'a8bobrloe6ec3kf6okj2s4jf'},
  server: {hostname: 'localhost', port: 3334},
  typegen: {
    path: '../src/sanity/queries.ts',
    schema: 'schema.json',
    generates: '../src/sanity/generated.ts',
    overloadClientMethods: false,
  },
})
