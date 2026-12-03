import type { YogaInitialContext } from 'graphql-yoga'

/** リゾルバが受け取る context。認証は作らないので、yoga の既定のものだけ */
export type GraphQLContext = YogaInitialContext
