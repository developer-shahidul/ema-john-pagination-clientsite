import React, { useEffect, useState } from "react";
import {
  addToDb,
  deleteShoppingCart,
  getShoppingCart,
} from "../../utilities/fakedb";
import Cart from "../Cart/Cart";
import Product from "../Product/Product";
import "./Shop.css";
import { Link, useLoaderData } from "react-router-dom";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  // console.log('cart', cart)

  const count = useLoaderData();
  // console.log(count.count);

  // const itemsPerPage = 10;
  const numberOfPages = Math.ceil((count.count) / itemsPerPage);
  // console.log("number of pages", numberOfPages)

  // const pages = [];
  // for (let i = 0; i < numberOfPages; i++) {            
  //   pages.push(i);
  // }

  const pages = [...Array(numberOfPages).keys()];
  // console.log("pages", pages)

  const handleItemsPerPage = (e) => {
    // console.log(e.target.value)
    const valu = parseInt(e.target.value)
    // console.log(valu)
    setItemsPerPage(valu)
    setCurrentPage(1)
  }

  const handlePrevPage = () => {
    if (currentPage - 1 > 0) {
      setCurrentPage(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < pages.length) {
      setCurrentPage(currentPage + 1)
    }
  }
  /**
   * done 1. get the total number of products
   * done 2. numbers of items per page dynamic
   * todo 3. get the current page
   * 
   * 
   */

  useEffect(() => {
    fetch(`http://localhost:3000/products?page=${currentPage}&limit=${itemsPerPage}`)
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    const storedCart = getShoppingCart();
    // If no items in localStorage, nothing to fetch
    if (Object.keys(storedCart).length === 0) {
      setCart([]);
      return;
    }

    // Fetch ALL products to find cart items regardless of current page
    fetch(`http://localhost:3000/products?page=1&limit=10000`)
      .then((res) => res.json())
      .then((allProducts) => {
        const savedCart = [];
        for (const id in storedCart) {
          const addedProduct = allProducts?.find((product) => product._id === id);
          if (addedProduct) {
            const quantity = storedCart[id];
            addedProduct.quantity = quantity;
            savedCart.push(addedProduct);
          }
        }
        setCart(savedCart);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // quantity বাড়ানো add করো
  const handleAddToCart = (product) => {

    // cart.push(product); '
    let newCart = [];
    // const newCart = [...cart, product];
    // if product doesn't exist in the cart, then set quantity = 1
    // if exist update quantity by 1
    const exists = cart.find((pd) => pd._id === product._id);
    if (!exists) {
      product.quantity = 1;
      newCart = [...cart, product];
    } else {
      exists.quantity = exists.quantity + 1;
      const remaining = cart.filter((pd) => pd._id !== product._id);
      newCart = [...remaining, exists];
    }

    setCart(newCart);
    addToDb(product._id);
  };

  const handleClearCart = () => {
    setCart([]);
    deleteShoppingCart();
  };

  return (
    <div className="shop-container">
      <div className="products-container">
        {products?.map((product) => (
          <Product
            key={product._id}
            product={product}
            handleAddToCart={handleAddToCart}
          ></Product>
        ))}
      </div>
      <div className="cart-container">
        <Cart cart={cart} handleClearCart={handleClearCart}>
          <Link className="proceed-link" to="/orders">
            <button className="btn-proceed">Review Order</button>
          </Link>
        </Cart>
      </div>
      <div className="pagination">
        <p>current Page : {currentPage}</p>
        <button onClick={handlePrevPage}>prev</button>
        {pages?.map((page) => <button
          className={currentPage === page + 1 ? "selected" : ""}
          onClick={() => { setCurrentPage(page + 1) }}
          key={page}>{page + 1}</button>)}
        <button onClick={handleNextPage}>next</button>
        <select value={itemsPerPage} onChange={handleItemsPerPage} name="" id="">
          <option value="5">5</option>
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="30">30</option>
          <option value="40">40</option>
          <option value="50">50</option>
        </select>
      </div>
    </div>
  );
};

export default Shop;
