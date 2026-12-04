package com.popubec.service;

import com.popubec.entity.Product;
import com.popubec.entity.User;
import com.popubec.exception.ApiException;
import com.popubec.repository.ProductRepository;
import com.popubec.rules.ImageRules;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class ProductService {

    private static final int MAX_DESCRIPTION = 150;

    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    public List<Product> list() {
        return products.findAll();
    }

    public Product create(User owner, Product draft) {
        Product product = new Product();
        product.setTenantId(requireTenant(owner));
        return products.save(apply(product, draft));
    }

    public Product update(User owner, Long id, Product draft) {
        return products.save(apply(findOwned(owner, id), draft));
    }

    public void delete(User owner, Long id) {
        products.delete(findOwned(owner, id));
    }

    private Product findOwned(User owner, Long id) {
        Product product = products.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
        if (!product.getTenantId().equals(owner.getTenantId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have access to this.");
        }
        return product;
    }

    private Long requireTenant(User owner) {
        if (owner.getTenantId() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Set up your business profile first.");
        }
        return owner.getTenantId();
    }

    private Product apply(Product product, Product draft) {
        Map<String, String> errors = new LinkedHashMap<>();
        if (draft.getName() == null || draft.getName().isBlank()) errors.put("name", "Product name is required.");
        if (draft.getPrice() < 0) errors.put("price", "Enter a valid price.");
        if (draft.getDescription() != null && draft.getDescription().length() > MAX_DESCRIPTION) {
            errors.put("description", "Keep it under " + MAX_DESCRIPTION + " characters.");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors.values().iterator().next(), errors);
        }
        product.setName(draft.getName().trim());
        product.setPrice(draft.getPrice());
        product.setDescription(draft.getDescription() == null ? "" : draft.getDescription().trim());
        product.setImage(ImageRules.clean(draft.getImage(), "image"));
        return product;
    }
}
