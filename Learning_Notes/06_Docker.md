# 06 — Docker

## What It Is

Docker packages an application with everything it needs to run (code,
dependencies, runtime, system libraries) into a **container** — a
lightweight, isolated environment that runs identically no matter what
machine it's on.

## Why Companies Use It

- "Works on my machine" stops being a problem — the container has the
  exact same Python version, libraries, and OS packages everywhere
- Makes onboarding new engineers fast: `docker-compose up` instead of a
  multi-page setup guide
- Makes deployment consistent: the same container that ran in testing runs
  in production

## Docker vs Virtual Machines (common interview question)

A VM virtualizes an entire operating system (heavy, slow to start, GBs in
size). A container shares the host machine's OS kernel and only packages
the application layer (lightweight, starts in seconds, MBs in size).
Containers are for isolating *applications*; VMs are for isolating entire
*operating systems*.

## How Our Project Uses It

- `Dockerfile` — defines the pipeline's container: starts from a slim
  Python 3.11 image, installs dependencies, copies the code
- `docker-compose.yml` — defines TWO containers working together:
  1. `postgres` — the database, auto-initialized with `sql/init_schema.sql`
  2. `dataflowx_pipeline` — runs the ETL pipeline against that database
  
  Compose also handles the *order* they start in (`depends_on` +
  `healthcheck` ensures Postgres is actually ready to accept connections
  before the pipeline container tries to connect — a common source of
  flaky failures if not handled).

## Key Concepts

- **Image**: the blueprint (built once from a Dockerfile)
- **Container**: a running instance of an image
- **Volume**: persists data outside the container's lifecycle (our
  `pgdata` volume means the database survives even if you restart the
  container)
- **docker-compose**: a tool for defining and running multi-container
  applications together

## Common Interview Questions

- "What's the difference between a Docker image and a container?"
- "Why use Docker Compose instead of running each container manually?"
- "What's a volume, and why does the database need one?" (without it, all
  data is lost every time the container restarts)
- "How does the pipeline container know to wait for Postgres to be ready?"
  (the `healthcheck` + `depends_on: condition: service_healthy` in
  `docker-compose.yml`)
