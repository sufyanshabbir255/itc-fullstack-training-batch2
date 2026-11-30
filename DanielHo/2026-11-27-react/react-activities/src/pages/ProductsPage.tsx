import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Button from "../components/Button";
import Card from "../components/Card";
import SearchFilter from "../components/SearchFilter";
import ItemList from "../components/ItemList";

type Product = {
  id: number;
  name: string;
  category: string;
};

export default function ProductsPage() {
  /*
    Parent State
  */

  const [products, setProducts] =
    useState<Product[]>([
      {
        id: 1,
        name: "Laptop",
        category: "Electronics",
      },
      {
        id: 2,
        name: "Phone",
        category: "Electronics",
      },
      {
        id: 3,
        name: "Book",
        category: "Education",
      },
      {
        id: 4,
        name: "Desk",
        category: "Furniture",
      },
    ]);

  const [search, setSearch] =
    useState("");

  const [debouncedSearch,
    setDebouncedSearch] =
    useState("");

  /*
    Lifting State Up

    SearchFilter child updates
    state owned by parent.
  */
  const handleSearchChange =
    useCallback((value: string) => {
      setSearch(value);
    }, []);

  /*
    Debouncing

    Wait 500ms after
    user stops typing.
  */
  useEffect(() => {
    const timer =
      setTimeout(() => {
        setDebouncedSearch(search);
      }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  /*
    Avoid expensive filtering
    on every render.
  */

  const filteredProducts =
    useMemo(() => {
      console.log(
        "Filtering Products..."
      );

      return products.filter(
        (product) =>
          product.name
            .toLowerCase()
            .includes(
              debouncedSearch.toLowerCase()
            )
      );
    }, [
      products,
      debouncedSearch,
    ]);

  /*
    useCallback

    Same function reference
    between renders.
  */

  const addProduct =
    useCallback(() => {
      const newProduct = {
        id: Date.now(),
        name: "New Product",
        category: "Misc",
      };

      setProducts((prev) => [
        ...prev,
        newProduct,
      ]);
    }, []);

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "2rem",
      }}
    >
      <h1>
        React Concepts Demo
      </h1>

      <Card title="Search Products">
        <SearchFilter
          value={search}
          onChange={
            handleSearchChange
          }
        />
      </Card>

      <Card title="Actions">
        <Button
          label="Add Product"
          onClick={addProduct}
        />
      </Card>

      <Card title="Filtered Products">
        <p>
          Search:
          {" "}
          <strong>
            {debouncedSearch}
          </strong>
        </p>

        <ItemList
          products={
            filteredProducts
          }
        />
      </Card>
    </div>
  );
}