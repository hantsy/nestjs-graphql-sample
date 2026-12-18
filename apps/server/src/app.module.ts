import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MongooseModule } from '@nestjs/mongoose';
import { join } from 'path';
import { PostModule } from './post/post.module';
import { validationSchema } from './config/validation';
import mongodbConfig from './config/mongodb.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      // @nestjs/config 12 runs validationSchema through the Standard Schema
      // interface (schema['~standard'].validate). For Joi-vendor schemas it
      // injects allowUnknown:true and abortEarly:false itself as defaults
      // (see dist/utils/validate-with-schema.util.js), so the
      // validationOptions that used to carry them here are no longer needed
      // -- and no longer typecheck against the standard-schema options.
      validationSchema,
      load: [mongodbConfig],
    }),
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.MONGODB_URI || 'mongodb://localhost/blog',
      }),
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      introspection: true,
    }),
    PostModule,
  ],
})
export class AppModule {}
