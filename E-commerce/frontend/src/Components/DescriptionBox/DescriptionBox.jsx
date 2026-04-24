import React from 'react';
import './DescriptionBox.css';

const DescriptionBox = () => {
    return (
        <div className='descriptionbox'>
            <div className="descriptionbox-navigator">
                <div className="descriptionbox-nav-box">Description</div>
                <div className="descriptionbox-nav-box fade">Reviews (122)</div>
            </div>

            <div className="descriptionbox-description">
                <p>
                    An e-commerce website is an online platform that facilitates the buying and selling of goods or services over the internet...
                </p>
                <p>
                    The core function of an e-commerce platform is to provide consumers with a convenient way to shop from anywhere...
                </p>
            </div>
        </div>
    );
};

export default DescriptionBox;