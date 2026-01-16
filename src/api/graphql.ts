import { GraphQLClient } from "graphql-request";
import { getToken } from "../auth/auth";

export function makeGqlClient(): GraphQLClient {
  const endpoint = import.meta.env.VITE_BFF_GRAPHQL_URL as string;

  return new GraphQLClient(endpoint, {
    headers: () => {
      const t = getToken();
      return t ? { Authorization: `Bearer ${t}` } : {};
    },
  });
}
