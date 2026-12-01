# All settings in one place, change if requested

# Our 3 Kafka brokers (if one is down, the others still work)
BROKERS = ["localhost:9092", "localhost:9093", "localhost:9094"]
SCHEMA_REGISTRY_URL = "http://localhost:8081"

ORDERS_TOPIC = "food-orders"
DEAD_LETTER_TOPIC = "food-orders-dead-letter"

MAX_RETRIES = 3