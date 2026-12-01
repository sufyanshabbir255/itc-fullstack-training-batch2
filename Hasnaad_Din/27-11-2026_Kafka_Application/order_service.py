# PRODUCER: customers place food orders -> sent to Kafka
import json

from kafka import KafkaProducer

import config
import schema_registry

schema = json.load(open("order_schema.json"))
schema_id = schema_registry.register_schema(schema)
print("Order schema registered, id =", schema_id)

producer = KafkaProducer(
    bootstrap_servers=config.BROKERS,
    acks="all",          # wait until all brokers have saved the order
    linger_ms=20,        # BATCH: wait 20 ms to collect orders into one batch
    batch_size=16384,    # BATCH: max batch size in bytes
    reconnect_backoff_max_ms=1000,  # if a broker is down, quickly try the others
)

orders = [
    {"order_id": 1, "customer": "Ali", "restaurant": "Pizza Palace", "items": ["Margherita"], "total": 9.99},
    {"order_id": 2, "customer": "Sara", "restaurant": "Burger Barn", "items": ["Cheeseburger", "Fries"], "total": 12.50},
    {"order_id": 3, "customer": "John", "restaurant": "Sushi Spot", "items": ["Salmon Roll"], "total": 15.00},
    {"order_id": 4, "customer": "Mia", "restaurant": "Curry House", "items": ["Chicken Tikka"], "total": 11.25},
    {"order_id": 5, "customer": "Test", "restaurant": "Pizza Palace", "items": ["Garlic Bread"], "total": 0},  # bad
]

for order in orders:
    schema_registry.check_order(order, schema)  # only send orders that match the schema
    producer.send(
        config.ORDERS_TOPIC,
        key=str(order["order_id"]).encode(),
        value=json.dumps(order).encode(),
        headers=[("schema_id", str(schema_id).encode())],
    )
    print("Order placed:", order["order_id"], order["customer"])

producer.flush()  # make sure everything is sent before the program ends