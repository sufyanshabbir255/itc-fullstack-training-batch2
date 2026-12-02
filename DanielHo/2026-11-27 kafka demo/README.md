Go to project folder

```bash
cd ./2026-11-27 kafka demo/
```

Create virtual environment

```bash
# Windows
python3 -m venv venv
venv\Scripts\activate

# Unix
python3 -m venv venv
source venv/bin/activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run consumers in separate terminals:

```bash
python -m consumers.payment_consumer
python -m consumers.kitchen_consumer
python -m consumers.delivery_consumer
```

Produce an order:

```bash
python -m producer.order_producer
```

Outputs:

```bash
# Order producer
Order submitted.

# Payment consumer
Payment received for Order 1

# Kitchen consumer
Kitchen preparing Pizza

# Delivery consumer
Driver picked up order 1 for John

```
