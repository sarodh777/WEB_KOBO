import React, { useContext } from 'react';
import './Item.css';
import { ShopContext } from '../../Context/ShopContext';
import { Link } from 'react-router-dom';

const Item = (props) => {
  const { addToCart } = useContext(ShopContext);

  return (
    <div className='item'>
      <Link to={`/product/${props.id}`}>   {/* ✅ fixed here */}
        <img src={props.image} alt={props.name} className="item-img" />
      </Link>

      <p>{props.name}</p>
      <div className="item-prices">
        <div className="item-price-new">₹{props.new_price}</div>
        <div className="item-price-old">₹{props.old_price}</div>
      </div>

      {/* ✅ Add to Cart Button */}
      <button 
        className="add-to-cart-btn"
        onClick={() => addToCart(props.id)}
      >
        Add to Cart
      </button>
    </div>
  );
};

export default Item;
