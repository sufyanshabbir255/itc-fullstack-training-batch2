from dataclasses import dataclass

@dataclass
class Order:
    order_id: int
    customer: str
    food: str
    quantity: int