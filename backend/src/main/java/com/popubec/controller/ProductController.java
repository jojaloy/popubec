package com.popubec.controller;

import com.popubec.entity.Product;
import com.popubec.entity.User;
import com.popubec.security.Access;
import com.popubec.service.ProductService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService products;
    private final Access access;

    public ProductController(ProductService products, Access access) {
        this.products = products;
        this.access = access;
    }

    @GetMapping
    public List<Product> list() {
        return products.list();
    }

    @PostMapping
    public Product create(@RequestBody Product draft, HttpServletRequest request) {
        return products.create(access.requireRole(request, User.TENANT), draft);
    }

    @PutMapping("/{id}")
    public Product update(
            @PathVariable Long id, @RequestBody Product draft, HttpServletRequest request) {
        return products.update(access.requireRole(request, User.TENANT), id, draft);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpServletRequest request) {
        products.delete(access.requireRole(request, User.TENANT), id);
    }
}
