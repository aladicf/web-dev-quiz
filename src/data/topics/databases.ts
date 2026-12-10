import type { Topic } from '../types';

export const databases: Topic = {
  slug: 'databases',
  title: 'Databases and SQL',
  blurb:
    'Relational vs document databases, keys and normalization, joins, indexes, transactions and ACID, the N+1 problem, ORMs, migrations, pagination and safe queries.',
  questions: [
    // --- Data models ------------------------------------------------------------------
    {
      id: 'db-relational-vs-document-1',
      prompt: 'What is the main difference between a relational database (like PostgreSQL) and a document database (like MongoDB)?',
      options: [
        { text: 'Relational stores rows in tables with a fixed schema and joins them; document stores nested JSON-like documents', why: 'Correct. The data model is the real difference: related tables joined at query time vs self-contained documents.' },
        { text: 'Relational databases run on a single server only, while document databases are the ones that can scale out', why: 'Both kinds can be replicated and scaled. PostgreSQL has read replicas and sharding tools; MongoDB can run on one server.' },
        { text: 'Document databases do not support indexes, so every query has to scan the whole collection to find matches', why: 'Document databases support indexes too, including on nested fields.' },
        { text: 'Relational databases are for small projects and document databases are always the better choice in production', why: 'Neither is "always better". Most business data is relational, which is why PostgreSQL is a common default.' },
      ],
      answer: 0,
      explanation:
        'In a relational database, data is split into tables (users, orders, products) linked by keys, and SQL joins them back together. The schema is enforced, and transactions across tables are normal. In a document database, you store whole objects (an order with its line items inside it), which fits data that is read and written as one unit and whose shape varies. A good rule of thumb: if your data has many relationships and you need consistency across them, start relational.',
      sayIt: 'Relational databases store linked tables with a fixed schema and join them; document databases store self-contained nested documents.',
      docs: { title: 'MongoDB docs: Data modeling', url: 'https://www.mongodb.com/docs/manual/data-modeling/' },
    },
    {
      id: 'db-foreign-key-1',
      prompt: 'What is a foreign key?',
      options: [
        { text: 'A column that refers to the primary key of another table, so the database keeps the link between rows valid', why: 'Correct. For example `orders.user_id` refers to `users.id`, and the database rejects an order for a user that does not exist.' },
        { text: 'A key that is generated outside the database, for example a UUID that the application creates before inserting a row', why: 'Where an ID is generated has nothing to do with foreign keys. That is just a client-generated primary key.' },
        { text: 'A secret key that encrypts a column, so data from one table cannot be read by queries on a different table', why: 'Foreign keys are about relationships between tables, not encryption.' },
        { text: 'The primary key of a table that lives in a different database, used to connect two separate database servers', why: 'A foreign key normally points to another table in the same database.' },
      ],
      answer: 0,
      explanation:
        'A **primary key** uniquely identifies a row (`users.id`). A **foreign key** in another table points to it (`orders.user_id REFERENCES users(id)`). The constraint guarantees referential integrity: you cannot insert an order for user 999 if that user does not exist, and you choose what happens when a user is deleted (`ON DELETE CASCADE` deletes their orders too, `RESTRICT` blocks the delete).',
      example: {
        lang: 'sql',
        code: `CREATE TABLE orders (
  id         bigserial PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total      numeric(10, 2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);`,
      },
      sayIt: 'A foreign key is a column that points to another table\'s primary key, and the database enforces that the link is valid.',
      docs: { title: 'PostgreSQL docs: Foreign keys', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK' },
    },
    {
      id: 'db-normalization-1',
      prompt: 'What is normalization in database design, and why do it?',
      options: [
        { text: 'Storing each fact in one place and linking to it, so an update cannot leave copies that disagree', why: 'Correct. If the customer address lives in one row, changing it once changes it everywhere.' },
        { text: 'Converting all text in the database to lowercase so that searching and sorting give consistent results', why: 'That is data cleaning, not normalization in the database design sense.' },
        { text: 'Putting all data into one wide table so that every query can read what it needs without any joins at all', why: 'That is the opposite: denormalization. It speeds up some reads but creates duplicated data.' },
        { text: 'Scaling numeric columns to values between 0 and 1 so that different columns can be compared with each other', why: 'That is normalization in statistics or machine learning, a different meaning of the word.' },
      ],
      answer: 0,
      explanation:
        'If every order row repeats the customer\'s name and address, changing the address means updating many rows, and missing one leaves the data inconsistent. Normalizing moves the customer into its own table and orders store `customer_id`. Sometimes you **denormalize** on purpose (store a copied value, or a precomputed count) for read speed, but then you own keeping the copies in sync.',
      sayIt: 'Normalization stores each fact once and links to it, so data cannot drift out of sync; you denormalize only on purpose for speed.',
      docs: { title: 'Wikipedia: Database normalization', url: 'https://en.wikipedia.org/wiki/Database_normalization' },
    },
    {
      id: 'db-unique-1',
      prompt: 'Your sign-up code checks "is this email taken?" before inserting a user, yet duplicate accounts still appear. What is the reliable fix?',
      options: [
        { text: 'Add a `UNIQUE` constraint on the email column and handle the error the database returns on a duplicate', why: 'Correct. Only the database can enforce uniqueness across concurrent requests.' },
        { text: 'Run the "is this email taken?" check twice in a row, so that the second check catches whatever the first one missed', why: 'Two requests can still both pass both checks before either inserts. It is a race condition.' },
        { text: 'Disable the sign-up button after the first click, so that a user cannot submit the same form twice', why: 'That helps with double clicks but not with two tabs, two devices, scripts, or retries.' },
        { text: 'Cache the list of taken emails in memory on the server and check new sign-ups against that list instead', why: 'Each server instance has its own memory, and the race between check and insert is still there.' },
      ],
      answer: 0,
      explanation:
        '"Check, then insert" is a classic race: two requests both check, both see no user, both insert. A `UNIQUE` constraint (or unique index) makes the database reject the second insert atomically. Your code catches that error (in PostgreSQL, error code `23505`) and returns a friendly "this email is already registered". The same idea applies to any invariant: enforce it in the database, not only in application code.',
      sayIt: 'Enforce uniqueness with a database constraint, because a check-then-insert in application code races under concurrent requests.',
      docs: { title: 'PostgreSQL docs: Unique constraints', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-UNIQUE-CONSTRAINTS' },
    },

    // --- Querying ---------------------------------------------------------------------
    {
      id: 'db-joins-1',
      prompt: 'You want every user, including users with no orders, together with their orders. Which join do you need?',
      options: [
        { text: '`users LEFT JOIN orders`, which keeps every user and fills the order columns with `NULL` when there is no match', why: 'Correct. A left join keeps all rows from the left table.' },
        { text: '`users INNER JOIN orders`, because an inner join returns every row from both of the tables that are joined', why: 'An inner join returns only rows that match on both sides, so users without orders disappear.' },
        { text: '`users CROSS JOIN orders`, because it pairs each user with the orders that have that user\'s ID', why: 'A cross join pairs every user with every order, ignoring IDs entirely.' },
        { text: 'No join is possible here, so you need two separate queries and must merge the results in application code', why: 'This is exactly what an outer join is for.' },
      ],
      answer: 0,
      explanation:
        '`INNER JOIN` returns only matching pairs. `LEFT JOIN` returns every row from the left table, with `NULL`s where the right side has no match, which also lets you find rows with no match (`WHERE orders.id IS NULL` finds users who never ordered). `RIGHT JOIN` is the mirror image and `FULL JOIN` keeps unmatched rows from both sides.',
      example: {
        lang: 'sql',
        code: `SELECT u.id, u.email, o.id AS order_id, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
ORDER BY u.id;`,
      },
      sayIt: 'An inner join keeps only matching rows; a left join keeps every row from the left table and fills missing matches with NULL.',
      docs: { title: 'PostgreSQL tutorial: Joins between tables', url: 'https://www.postgresql.org/docs/current/tutorial-join.html' },
    },
    {
      id: 'db-group-by-1',
      prompt: 'What is the difference between `WHERE` and `HAVING` in a query that uses `GROUP BY`?',
      options: [
        { text: '`WHERE` filters rows before they are grouped; `HAVING` filters the groups after aggregates like `COUNT` are computed', why: 'Correct. "Customers with more than 5 orders" needs `HAVING COUNT(*) > 5`.' },
        { text: 'They are interchangeable, and `HAVING` is only an older spelling of `WHERE` that is kept for compatibility', why: 'They run at different stages. `WHERE` cannot refer to aggregates like `COUNT(*)`.' },
        { text: '`HAVING` filters rows before grouping, and `WHERE` is applied to the final result after the sorting is done', why: 'It is the other way round: `WHERE` comes first, `HAVING` after grouping.' },
        { text: '`WHERE` works only on text columns, and `HAVING` is the version you use when filtering numeric columns', why: 'Neither depends on the column type.' },
      ],
      answer: 0,
      explanation:
        'Logical order of a query: `FROM` / `JOIN` → `WHERE` (filter rows) → `GROUP BY` → aggregates → `HAVING` (filter groups) → `SELECT` → `ORDER BY` → `LIMIT`. Filter in `WHERE` whenever you can, since it shrinks the data before the expensive grouping step.',
      example: {
        lang: 'sql',
        code: `SELECT user_id, COUNT(*) AS order_count
FROM orders
WHERE created_at >= '2026-01-01'   -- rows
GROUP BY user_id
HAVING COUNT(*) > 5;               -- groups`,
      },
      sayIt: 'WHERE filters rows before grouping, HAVING filters groups after the aggregates are computed.',
      docs: { title: 'PostgreSQL tutorial: Aggregate functions', url: 'https://www.postgresql.org/docs/current/tutorial-agg.html' },
    },
    {
      id: 'db-sql-injection-1',
      prompt: 'How do you prevent SQL injection when a query includes user input?',
      options: [
        { text: 'Use parameterized queries (placeholders), so input is sent as data and can never become part of the SQL', why: 'Correct. The database receives the SQL and the values separately.' },
        { text: 'Build the query with string concatenation, but first remove any single quotes from the user\'s input', why: 'Escaping by hand misses cases (other quote styles, numeric contexts, encodings). Parameters remove the problem entirely.' },
        { text: 'Validate the input only in the browser, so that dangerous characters never make it to the server', why: 'Attackers can send requests directly, skipping any browser checks.' },
        { text: 'Use a `POST` request instead of `GET`, so that the input is not visible in the URL or in the server logs', why: 'The method does not matter. A body value pasted into SQL is just as injectable.' },
      ],
      answer: 0,
      explanation:
        'SQL injection happens when input is glued into the query text, so `\' OR 1=1 --` changes what the query means. With placeholders (`$1`, `?`) the query is parsed first and the values are bound afterwards, so they are always treated as data. ORMs and query builders parameterize for you; be careful with their "raw SQL" escape hatches. Also give the app\'s database user only the permissions it needs.',
      example: {
        lang: 'ts',
        code: `// Vulnerable: input becomes part of the SQL text
await db.query(\`SELECT * FROM users WHERE email = '\${email}'\`);

// Safe: input is sent separately as a parameter
await db.query('SELECT * FROM users WHERE email = $1', [email]);`,
      },
      sayIt: 'Use parameterized queries so user input is always treated as data and never becomes part of the SQL.',
      docs: { title: 'OWASP: SQL injection prevention cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
    },

    // --- Performance ------------------------------------------------------------------
    {
      id: 'db-index-1',
      prompt: 'What is a database index, and what does it cost?',
      options: [
        { text: 'A sorted lookup structure that makes finding rows fast, at the cost of extra storage and slower writes', why: 'Correct. Every insert, update and delete also has to update each index on the table.' },
        { text: 'A numbered list of every row in the table, which the database creates on its own for each column', why: 'Indexes (apart from the primary key) are created on purpose, on the columns you query by.' },
        { text: 'A cache of recent query results that the database keeps in memory, and that has no cost at all for writes', why: 'That describes a query cache. An index is a data structure on columns, kept up to date on every write.' },
        { text: 'A backup copy of the table that the database can switch to if the main table becomes damaged or lost', why: 'Indexes are not backups.' },
      ],
      answer: 0,
      explanation:
        'Without an index, `WHERE email = ...` has to scan every row. A B-tree index on `email` lets the database jump straight to the match, like the index at the back of a book. Index the columns you filter, join and sort on often, but not everything: each index takes space and slows down writes. Primary keys and `UNIQUE` constraints get an index automatically; foreign key columns usually need one added by hand.',
      sayIt: 'An index is a lookup structure that makes reads by a column fast, at the cost of storage and slower writes.',
      docs: { title: 'PostgreSQL docs: Indexes', url: 'https://www.postgresql.org/docs/current/indexes-intro.html' },
    },
    {
      id: 'db-explain-1',
      prompt: 'A query has become slow. What is the first tool to understand why?',
      options: [
        { text: '`EXPLAIN ANALYZE`, which shows the plan the database used, such as a full table scan instead of an index', why: 'Correct. The plan shows where the time goes, so you fix the real cause.' },
        { text: 'Add an index to every column in the table, then check whether the query got faster than it was before', why: 'Guessing adds write cost and may not touch the real problem. Look at the plan first.' },
        { text: 'Move the data to a bigger database server, because a slow query almost always means the hardware is too small', why: 'Most slow queries come from a missing index or a bad query, which bigger hardware only hides for a while.' },
        { text: 'Cache the result in the browser, so that the query only runs the first time each user opens the page', why: 'Caching can help later, but it does not tell you why the query is slow.' },
      ],
      answer: 0,
      explanation:
        '`EXPLAIN` shows the plan the database chose; `EXPLAIN ANALYZE` actually runs the query and shows real timings and row counts for each step. Look for sequential scans on big tables, estimated row counts far from the actual counts, and slow sorts. Then fix the cause: add the right index, rewrite the query, or fetch less data.',
      sayIt: 'Run EXPLAIN ANALYZE to see the query plan and where the time goes, then fix that, instead of guessing.',
      docs: { title: 'PostgreSQL docs: Using EXPLAIN', url: 'https://www.postgresql.org/docs/current/using-explain.html' },
    },
    {
      id: 'db-n-plus-one-1',
      prompt: 'A page lists 50 posts and shows each author\'s name. The logs show 51 database queries. What is this problem called, and how do you fix it?',
      options: [
        { text: 'The N+1 problem: one query for the posts, then one per post. Load the authors in one query with a join or `IN (...)`', why: 'Correct. Fetch related data in bulk instead of once per row.' },
        { text: 'A missing index on the posts table: add one so that each of the 51 queries runs faster than it does now', why: 'An index makes each query faster but you still make 51 round trips. The number of queries is the problem.' },
        { text: 'Connection pool exhaustion: raise the maximum number of connections so that all 51 queries can run in parallel', why: 'More connections let you make more wasteful queries at once; they do not remove them.' },
        { text: 'Nothing is wrong: databases are fast, so 51 small queries cost about the same as a single larger one', why: 'Each query has a network round trip and overhead. With 1,000 rows it becomes 1,001 queries.' },
      ],
      answer: 0,
      explanation:
        'N+1 usually hides in a loop or in an ORM\'s lazy loading: `for (const post of posts) post.author.name` quietly runs a query per post. Fix it by fetching the related rows together: a join, a second query with `WHERE id IN (...)`, or the ORM\'s eager loading (`include` in Prisma, `with` in Drizzle). In GraphQL, a DataLoader batches these lookups.',
      example: {
        lang: 'ts',
        code: `// N+1: one query for posts, then one per post
const posts = await db.post.findMany();
for (const post of posts) {
  post.author = await db.user.findUnique({ where: { id: post.authorId } });
}

// Fixed: two queries in total, or one with a join
const postsWithAuthors = await db.post.findMany({ include: { author: true } });`,
      },
      sayIt: 'N+1 is one query for a list plus one per item; fix it by loading related data in bulk with a join, IN, or eager loading.',
      docs: { title: 'Prisma docs: Query optimization', url: 'https://www.prisma.io/docs/orm/prisma-client/queries/advanced/query-optimization-performance' },
    },
    {
      id: 'db-pagination-1',
      prompt: 'Why can `LIMIT 20 OFFSET 100000` be slow, and what is the usual alternative?',
      options: [
        { text: 'The database still reads and skips 100,000 rows; cursor pagination uses `WHERE id > last_seen_id` instead', why: 'Correct. A cursor (keyset) lets an index jump straight to the right spot.' },
        { text: 'It is never slow, because `OFFSET` jumps directly to the requested row using the table\'s primary key', why: 'OFFSET has to walk past the skipped rows; it cannot jump.' },
        { text: '`LIMIT` is slow on large tables, so the usual fix is to load all of the rows and paginate them in JavaScript', why: 'Loading everything is far slower and uses much more memory.' },
        { text: 'The query is slow because of the number 20, and asking for 100 rows per page would make it much faster', why: 'The page size is not the issue; the offset is.' },
      ],
      answer: 0,
      explanation:
        'Offset pagination is simple and lets you jump to page N, but it gets slower the deeper you go, and rows inserted while the user pages through can cause duplicates or skipped items. Cursor (keyset) pagination remembers the last item seen and asks for the next ones (`WHERE created_at < $1 ORDER BY created_at DESC LIMIT 20`). It stays fast at any depth and suits infinite scroll, but you cannot jump straight to page 50.',
      sayIt: 'OFFSET still reads every skipped row, so deep pages get slow; cursor pagination continues from the last seen key using an index.',
      docs: { title: 'Use The Index, Luke: Paging through results', url: 'https://use-the-index-luke.com/no-offset' },
    },
    {
      id: 'db-pool-1',
      prompt: 'Why do back-end apps use a database connection pool?',
      options: [
        { text: 'Opening a connection is slow and the database allows only so many, so a pool reuses a fixed set of them', why: 'Correct. Requests borrow a connection and give it back instead of connecting each time.' },
        { text: 'A pool stores the results of recent queries, so repeated queries are answered without asking the database', why: 'That would be a cache. A pool holds connections, not results.' },
        { text: 'A pool spreads each query across several databases at once, so that every query finishes faster than before', why: 'A pool talks to one database; it does not split queries.' },
        { text: 'A pool is needed only for document databases, because SQL databases accept any number of connections', why: 'SQL databases have connection limits too; PostgreSQL in particular has a fairly low default.' },
      ],
      answer: 0,
      explanation:
        'Each new connection needs a network handshake, authentication and memory on the database server. A pool keeps a few connections open and lends them out. In serverless setups, every function instance may open its own pool, which can exhaust the database\'s connection limit, so those setups often add an external pooler (such as PgBouncer or the provider\'s built-in one).',
      sayIt: 'A connection pool reuses a small set of open database connections, because connecting is slow and connections are limited.',
      docs: { title: 'node-postgres docs: Pooling', url: 'https://node-postgres.com/features/pooling' },
    },

    // --- Consistency ------------------------------------------------------------------
    {
      id: 'db-transaction-1',
      prompt: 'Transferring money means subtracting from one account and adding to another. Why run both updates in a transaction?',
      options: [
        { text: 'So both updates succeed or neither does; if the second fails, the first is rolled back automatically', why: 'Correct. Money is never subtracted without being added somewhere.' },
        { text: 'So that the two updates run faster, because a transaction lets the database run both of them in parallel', why: 'Transactions are about correctness, not speed.' },
        { text: 'So that the updates are logged for auditing, which is the main purpose of a transaction in a database', why: 'Logging can be done without transactions; atomicity is the point here.' },
        { text: 'So that other users cannot read either account ever again until an administrator has unlocked the rows', why: 'Locks taken by a transaction are released when it commits or rolls back.' },
      ],
      answer: 0,
      explanation:
        'Wrap related writes in `BEGIN` ... `COMMIT`. If anything fails in between, `ROLLBACK` undoes all of it, so the data never ends up half-changed. ORMs expose this as `db.$transaction(...)` or `db.transaction(async (tx) => ...)`. Keep transactions short: they hold locks, and a long one blocks other requests.',
      example: {
        lang: 'sql',
        code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;  -- or ROLLBACK if anything failed`,
      },
      sayIt: 'A transaction makes a group of writes all-or-nothing, so a failure halfway rolls everything back.',
      docs: { title: 'PostgreSQL tutorial: Transactions', url: 'https://www.postgresql.org/docs/current/tutorial-transactions.html' },
    },
    {
      id: 'db-acid-1',
      prompt: 'What does ACID stand for in databases?',
      options: [
        { text: 'Atomicity, consistency, isolation, durability: the guarantees a transaction gives', why: 'Correct. All-or-nothing, valid states only, no interference, and survives a crash once committed.' },
        { text: 'Availability, caching, indexing, distribution: the features that make a database fast', why: 'Those are real concerns, but they are not what ACID means.' },
        { text: 'Authentication, control, integrity, data: the parts of a secure database setup', why: 'ACID is about transactions, not security.' },
        { text: 'Asynchronous, concurrent, independent, distributed: how modern databases scale', why: 'Not the meaning of ACID.' },
      ],
      answer: 0,
      explanation:
        '**Atomicity**: all of a transaction\'s changes apply, or none do. **Consistency**: a transaction moves the data from one valid state to another (constraints hold). **Isolation**: concurrent transactions do not see each other\'s half-done work (how strictly depends on the isolation level). **Durability**: once committed, the data survives a crash. Relational databases are ACID by default; many NoSQL databases trade some of this for scale or availability.',
      sayIt: 'ACID is atomicity, consistency, isolation and durability: the guarantees that make transactions safe.',
      docs: { title: 'Wikipedia: ACID', url: 'https://en.wikipedia.org/wiki/ACID' },
    },

    // --- Tooling ----------------------------------------------------------------------
    {
      id: 'db-orm-1',
      prompt: 'What is an ORM (like Prisma or Drizzle), and what is a common trade-off?',
      options: [
        { text: 'A library that maps tables to objects in your language; it saves boilerplate but can hide slow queries', why: 'Correct. You get types and less SQL, but you should still know what queries it runs.' },
        { text: 'A kind of database that stores objects directly, so there are no tables or SQL underneath the ORM at all', why: 'An ORM sits on top of a normal database and generates SQL for it.' },
        { text: 'A tool that makes any query fast on its own, so you no longer have to think about indexes or joins at all', why: 'The ORM generates SQL; whether it is fast still depends on indexes and the query shape.' },
        { text: 'A security layer that sits in front of the database, and its main purpose is to block SQL injection attacks', why: 'ORMs do parameterize queries, which prevents injection, but that is a side benefit, not what they are.' },
      ],
      answer: 0,
      explanation:
        'An object-relational mapper lets you write `db.user.findMany({ where: { active: true } })` instead of SQL strings, with types generated from your schema. The cost is an abstraction: it is easy to write N+1 loops or fetch far more columns than needed without noticing. Turn on query logging in development, and fall back to raw (parameterized) SQL for complex reports.',
      sayIt: 'An ORM maps database tables to typed objects in code, saving boilerplate, but you still need to watch the SQL it generates.',
      docs: { title: 'Prisma Data Guide: What is an ORM?', url: 'https://www.prisma.io/dataguide/types/relational/what-is-an-orm' },
    },
    {
      id: 'db-migrations-1',
      prompt: 'What are database migrations?',
      options: [
        { text: 'Versioned scripts that change the schema step by step, kept in git and run the same way in every environment', why: 'Correct. Every environment reaches the same schema by running the same steps in order.' },
        { text: 'Moving a database from one hosting provider to another, which is something you do once in a project\'s life', why: 'That is a data migration in the everyday sense; schema migrations happen with almost every feature.' },
        { text: 'Changing the schema by hand in the production database console whenever a new feature needs a new column', why: 'Manual changes drift between environments and cannot be reviewed or repeated. Migrations replace them.' },
        { text: 'Automatic backups that the database takes before each deploy, so a release can be undone if anything breaks', why: 'Backups are separate. A migration is a schema change.' },
      ],
      answer: 0,
      explanation:
        'Each migration is a small file such as `20261210_add_orders_status.sql`, reviewed like code and applied in order by a tool (Prisma Migrate, Drizzle Kit, Flyway and so on), which records which ones already ran. For zero-downtime deploys, make changes in steps that old and new code can both live with: add a nullable column, deploy code that writes it, backfill, then make it required and remove the old one later.',
      sayIt: 'Migrations are versioned, reviewed schema changes that run in order, so every environment ends up with the same schema.',
      docs: { title: 'Martin Fowler: Evolutionary database design', url: 'https://martinfowler.com/articles/evodb.html' },
    },
  ],
};
