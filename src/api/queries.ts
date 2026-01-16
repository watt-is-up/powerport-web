export const QUERY_PROVIDER_STATIONS = /* GraphQL */ `
  query ProviderStations {
    providerStations {
      id
      price
      power
      groupId
      locationXCoord
      locationYCoord
    }
  }
`;

// providerSessions is JSON passthrough in your BFF
export const QUERY_PROVIDER_SESSIONS = /* GraphQL */ `
  query ProviderSessions($limit: Int!) {
    providerSessions(limit: $limit)
  }
`;
