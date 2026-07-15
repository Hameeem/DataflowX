FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
# Airflow is only needed in the Airflow container, not here - skip it in the light image
RUN grep -v "apache-airflow" requirements.txt > requirements.pipeline.txt \
    && pip install --no-cache-dir -r requirements.pipeline.txt

COPY . .

ENTRYPOINT ["python", "-m", "src.pipeline"]
