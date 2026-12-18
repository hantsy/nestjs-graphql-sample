import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    root: '.',
    include: ['test/**/*.e2e-spec.ts'],
    // All specs share one MongoDB instance and the data initializer deletes
    // and re-seeds collections, so files must not run concurrently.
    // Replaces Jest's `--runInBand`.
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      SEED_DATABASE: 'true',
      // A dedicated database name: the local MongoDB on 27017 is shared with
      // other sample projects, whose databases must not be seeded/cleared.
      MONGODB_URI: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/nestjs_graphql_e2e_test',
    },
  },
});
