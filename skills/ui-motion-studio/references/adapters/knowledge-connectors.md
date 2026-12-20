# Knowledge-connector adapter

List and search before bulk retrieval. Fetch summaries and metadata first, then request only the evidence windows needed for a proposition. Normalize results to `SourceBundle`; keep connector IDs and private locators out of the public Skill. Use the connector's configured authentication flow—never request credentials in chat. If unavailable, use a local export or supplied text.
