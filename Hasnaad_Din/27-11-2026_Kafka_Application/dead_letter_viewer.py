# Shows orders that failed, and why
import json

from kafka import KafkaConsumer

import config

consumer = KafkaConsumer(
    config.DEAD_LETTER_TOPIC,
    bootstrap_servers=config.BROKERS,
    group_id="dead-letter-viewer",
    auto_offset_reset="earliest",
)

print("Dead letter queue: (Ctrl+C to stop)")
try:
    for message in consumer:
        order = json.loads(message.value)
        error = dict(message.headers)["error"].decode()
        print(f"Order {order['order_id']} failed: {error}")
except KeyboardInterrupt:
    consumer.close()