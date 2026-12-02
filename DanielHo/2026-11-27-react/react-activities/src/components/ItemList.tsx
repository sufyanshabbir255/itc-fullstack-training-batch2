type Product = {
  id: number;
  name: string;
  category: string;
};

type ItemListProps = {
  products: Product[];
};

export default function ItemList({
  products,
}: ItemListProps) {
  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          {product.name} ({product.category})
        </li>
      ))}
    </ul>
  );
}