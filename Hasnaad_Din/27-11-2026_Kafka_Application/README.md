# Food Ordering with Kafka

When a customer places a food order, the order is sent to **Kafka**.
Two services pick up every order **at the same time**:

- **Payment service**: takes the payment. If the bank is busy it **retries**. If it still fails, the order goes to the **dead letter queue**.
- **Notification service**: sends the customer an "order confirmed" SMS (printed on screen).

```
                                   ┌──> payment_service.py ──(fails)──> food-orders-dead-letter ──> dead_letter_viewer.py
order_service.py ──> food-orders ──┤
   (producer)         (topic)      └──> notification_service.py
```

**Contents:** [What is included](#what-is-included) · [Project files](#project-files) · [How to run the application](#how-to-run-the-application) · [How to run the tests](#how-to-run-the-tests) · [CI pipeline](#ci-pipeline-jenkins)

---

## What is included

| Requirement                           | Where                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------ |
| 3 Kafka brokers (KRaft, no ZooKeeper) | `docker-compose.yml`                                                     |
| Producer                              | `order_service.py`                                                       |
| Consumers                             | `payment_service.py`, `notification_service.py`, `dead_letter_viewer.py` |
| Retry logic                           | `with_retry()` in `payment.py`                                           |
| Dead letter queue                     | topic `food-orders-dead-letter`                                          |
| Schema Registry                       | `order_schema.json`, `schema_registry.py`                                |
| Batch settings                        | producer `linger_ms`, `batch_size`; consumer `max_poll_records`          |
| Unit tests                            | `tests/`                                                                 |
| CI: unit tests + vulnerability check  | `Jenkinsfile`                                                            |

---

## Project files

### Application code

| File                      | What it does                                                           |
| ------------------------- | ---------------------------------------------------------------------- |
| `config.py`               | All settings in one place (broker addresses, topic names, retry count) |
| `create_topics.py`        | Creates the two Kafka topics (run once)                                |
| `order_schema.json`       | The shape of an order (fields and types)                               |
| `schema_registry.py`      | Saves / downloads the schema and checks an order against it            |
| `order_service.py`        | **Producer**: places 5 sample orders                                   |
| `payment.py`              | Fake payment + retry logic                                             |
| `payment_service.py`      | **Consumer 1**: takes payment, sends failures to the dead letter queue |
| `notification_service.py` | **Consumer 2**: sends an SMS for every order                           |
| `dead_letter_viewer.py`   | Shows failed orders and why they failed                                |

### Tests

| File                    | What it tests                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `tests/test_payment.py` | A £0 order is rejected, retry succeeds on a later attempt, retry gives up after the limit |
| `tests/test_schema.py`  | A good order passes; missing field, wrong type and unknown field are rejected             |
| `pytest.ini`            | Tells pytest where to find the code                                                       |

The tests check the logic only, so **Kafka does not need to be running**.

### Demo dashboard

| File             | What it does                                                                                                                      |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `dashboard.py`   | Starts the 3 consumer services and shows their output on one web page (Python's built-in `http.server`, nothing extra to install) |
| `dashboard.html` | The web page: a **Place 5 orders** button, a **Stop everything** button and 4 live output boxes                                   |

The dashboard does not change any Kafka code. It runs the same scripts you would run by hand.

### Setup and CI

| File                 | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `docker-compose.yml` | Starts 3 Kafka brokers, Schema Registry and Kafka UI |
| `requirements.txt`   | Python libraries: `kafka-python`, `pytest`           |
| `Dockerfile`         | Builds an image of the project (used by Jenkins)     |
| `Jenkinsfile`        | CI pipeline: Build, Unit Tests, Vulnerability Check  |

---

## How to run the application

You need **Docker Desktop** and **Python 3**.

**1. Start Kafka**

```
docker compose up -d
```

Wait about 45 seconds. `docker ps` should show 5 containers: kafka1, kafka2, kafka3, schema-registry, kafka-ui.

**2. Install the Python libraries**

```
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

(The activate line is for Windows. On Mac/Linux use `source .venv/bin/activate`.)

**3. Create the topics** (first time only)

```
python create_topics.py
```

**4. Start the services.** Choose **one** of the two options below (not both, or the orders get split between two copies of each service).

**Option A: demo dashboard (one window)**

```
python dashboard.py
```

Open http://localhost:8000 and click **Place 5 orders**. All 4 outputs appear side by side.
Stop with **Ctrl+C** in the terminal, or the **Stop everything** button. After using the button, wait about a minute before starting again.

**Option B: separate terminals**

Start each service in its own terminal (activate the venv in each one):

```
python payment_service.py
```

```
python notification_service.py
```

```
python dead_letter_viewer.py
```

Then place orders in another terminal:

```
python order_service.py
```

### What you will see

Payment service:

```
Order 1 from partition 0
   attempt 1 failed: bank not responding
   OK: paid £9.99
Order 5 from partition 0
   attempt 1 failed: total must be more than 0
   attempt 2 failed: total must be more than 0
   attempt 3 failed: total must be more than 0
   FAILED -> sent to dead letter queue: total must be more than 0
```

Notification service:

```
SMS to Ali: your Pizza Palace order is confirmed
```

Dead letter viewer:

```
Order 5 failed: total must be more than 0
```

Useful pages:

- Kafka UI (topics, messages, consumer groups): http://localhost:8085
- Schema Registry: http://localhost:8081/subjects

**Stop** each service with **Ctrl+C**. Stop Kafka with `docker compose down`.

---

## How to run the tests

```
python -m pytest -v
```

Expected result: `7 passed`.

---

## CI pipeline (Jenkins)

The `Jenkinsfile` has three stages:

1. **Build**: `docker build` creates an image with the code and libraries.
2. **Unit Tests**: runs `pytest -v` inside the image. Any failing test stops the pipeline.
3. **Vulnerability Check**: runs `pip-audit` on `requirements.txt`, which checks every library against the public list of known security vulnerabilities. Any known vulnerability fails the build.
