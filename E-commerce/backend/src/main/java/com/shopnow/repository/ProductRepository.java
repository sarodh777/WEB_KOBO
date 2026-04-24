package com.shopnow.repository;

import com.shopnow.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategory(String category);
    List<Product> findByAvailableTrue();
    List<Product> findByCategoryAndAvailableTrue(String category);
    long countByAvailableTrue();
}
