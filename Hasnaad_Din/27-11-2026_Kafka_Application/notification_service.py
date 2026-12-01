# CONSUMER 2: sends the customer a message for every order
import json

from kafka import KafkaConsumer

import config

consumer = KafkaConsumer(
    config.ORDERS_TOPIC,
    bootstrap_servers=config.BROKERS,
    group_id="notification-service",  # a different group, so it ALSO gets every order
    auto_offset_reset="earliest",
    max_poll_interval_ms=60000,
)

print("Notification service started. Waiting for orders... (Ctrl+C to stop)")
try:
    for message in consumer:
        order = json.loads(message.value)
        print(f"SMS to {order['customer']}: your {order['restaurant']} order is confirmed")
except KeyboardInterrupt:
    consumer.close()