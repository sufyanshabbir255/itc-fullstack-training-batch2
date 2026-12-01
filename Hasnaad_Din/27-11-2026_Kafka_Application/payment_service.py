# CONSUMER 1: takes payment for every order (with retry + dead letter queue)
import json

from kafka import KafkaConsumer, KafkaProducer

import config
import payment
import schema_registry

consumer = KafkaConsumer(
    config.ORDERS_TOPIC,
    bootstrap_servers=config.BROKERS,
    group_id="payment-service",
    auto_offset_reset="earliest",   # start from the first order
    max_poll_records=5,             # BATCH: read up to 5 orders at a time
    max_poll_interval_ms=60000,
)
dead_letter = KafkaProducer(bootstrap_servers=config.BROKERS)

print("Payment service started. Waiting for orders... (Ctrl+C to stop)")
try:
    for message in consumer:
        order = json.loads(message.value)
        schema_id = int(dict(message.headers)["schema_id"])
        print(f"Order {order['order_id']} from partition {message.partition}")
        try:
            schema_registry.check_order(order, schema_registry.get_schema(schema_id))
            result = payment.with_retry(payment.take_payment, order, config.MAX_RETRIES)
            print("   OK:", result)
        except Exception as error:
            dead_letter.send(config.DEAD_LETTER_TOPIC, value=message.value,
                             headers=[("error", str(error).encode())])
            dead_letter.flush()
            print("   FAILED -> sent to dead letter queue:", error)
except KeyboardInterrupt:
    consumer.close()  # tell Kafka this service has stopped