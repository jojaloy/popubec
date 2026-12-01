package com.popubec.config;

import com.popubec.entity.Application;
import com.popubec.entity.PopUpEvent;
import com.popubec.entity.Product;
import com.popubec.entity.Rating;
import com.popubec.entity.Tenant;
import com.popubec.entity.User;
import com.popubec.repository.ApplicationRepository;
import com.popubec.repository.EventRepository;
import com.popubec.repository.ProductRepository;
import com.popubec.repository.RatingRepository;
import com.popubec.repository.TenantRepository;
import com.popubec.repository.UserRepository;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Fills an empty database with the same demo data the React app started with.
 * Demo passwords: admin123, tenant123, user123. Turn it off with SEED_DEMO_DATA=false.
 */
@Component
public class DemoDataSeeder implements ApplicationRunner {

    private static final String TBC = PopUpEvent.TO_BE_CONFIRMED;

    private final boolean enabled;
    private final UserRepository users;
    private final TenantRepository tenants;
    private final ProductRepository products;
    private final EventRepository events;
    private final ApplicationRepository applications;
    private final RatingRepository ratings;
    private final PasswordEncoder encoder;

    public DemoDataSeeder(
            @Value("${popubec.seed-demo-data}") boolean enabled,
            UserRepository users,
            TenantRepository tenants,
            ProductRepository products,
            EventRepository events,
            ApplicationRepository applications,
            RatingRepository ratings,
            PasswordEncoder encoder) {
        this.enabled = enabled;
        this.users = users;
        this.tenants = tenants;
        this.products = products;
        this.events = events;
        this.applications = applications;
        this.ratings = ratings;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (enabled && users.count() == 0) seed();
    }

    /** Wipe events, tenants, products, applications, ratings and non-admin accounts, then reseed. */
    @Transactional
    public void reset() {
        ratings.deleteAll();
        applications.deleteAll();
        products.deleteAll();
        events.deleteAll();
        tenants.deleteAll();
        users.deleteByRoleNot(User.ADMIN);
        users.findAll().forEach(admin -> {
            admin.setTenantId(null);
            users.save(admin);
        });
        seed();
    }

    @Transactional
    public void seed() {
        if (!users.existsByEmail("admin@popubec.ph")) {
            user("Pop-Up Admin", "admin@popubec.ph", "admin123", User.ADMIN, null);
        }

        Tenant secondSpin = tenant("Second Spin Vintage", "Thrift clothing", "Curated pre-loved tees and denim.");
        Tenant kalamay = tenant("Kalamay Corner", "Food", "Local sweets and snacks.");
        Tenant tinta = tenant("Tinta Prints", "Crafts", "Hand-printed stickers and tote bags.");

        user("Second Spin Vintage", "tenant@popubec.ph", "tenant123", User.TENANT, secondSpin.getId());
        User mika = user("Mika Dela Cruz", "user@popubec.ph", "user123", User.USER, null);
        User jun = user("Jun Reyes", "jun@popubec.ph", "user123", User.USER, null);

        product(secondSpin, "Vintage denim jacket", 650, "Pre-loved, size M, light wash.");
        product(secondSpin, "Graphic band tee", 250, "Soft worn-in cotton, assorted sizes.");
        product(kalamay, "Kalamay (small tub)", 80, "Sticky sweet rice treat, made fresh.");
        product(kalamay, "Puto maya set", 120, "Purple rice cakes with ripe mango.");
        product(tinta, "Sticker pack", 100, "Five hand-printed vinyl stickers.");
        product(tinta, "Printed tote bag", 350, "Canvas tote, one-of-a-kind design.");

        PopUpEvent vol1 = event("Pop-Up Thrift Market Vol. 1",
            "A community flea market where small businesses rent tents to sell thrifted finds, crafts, and more.", 24);
        event("Pop-Up Thrift Market Vol. 2",
            "The next edition: more tents, more tenants, and a bigger food corner.", 30);

        application(secondSpin, vol1, "T1", "T1", Application.APPROVED, "tenant@popubec.ph",
            "Vintage denim jackets, graphic band tees", "2027-01-05T09:00:00Z", "2027-01-06T09:00:00Z");
        application(kalamay, vol1, "T2", "T2", Application.CONFIRMED, TBC,
            "Kalamay, puto maya", "2027-01-04T09:00:00Z", "2027-01-05T09:00:00Z");
        application(tinta, vol1, "T7", null, Application.PENDING, TBC,
            "Sticker packs, printed tote bags", "2027-01-07T09:00:00Z", null);

        rating(mika, Rating.TENANT, secondSpin.getId(), 5);
        rating(jun, Rating.TENANT, secondSpin.getId(), 4);
        rating(jun, Rating.EVENT, vol1.getId(), 5);
    }

    private User user(String name, String email, String password, String role, Long tenantId) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(password));
        user.setRole(role);
        user.setTenantId(tenantId);
        return users.save(user);
    }

    private Tenant tenant(String name, String category, String description) {
        Tenant tenant = new Tenant();
        tenant.setName(name);
        tenant.setCategory(category);
        tenant.setDescription(description);
        tenant.setContact("");
        return tenants.save(tenant);
    }

    private void product(Tenant tenant, String name, double price, String description) {
        Product product = new Product();
        product.setTenantId(tenant.getId());
        product.setName(name);
        product.setPrice(price);
        product.setDescription(description);
        products.save(product);
    }

    private PopUpEvent event(String name, String description, int totalTents) {
        PopUpEvent event = new PopUpEvent();
        event.setName(name);
        event.setDate(TBC);
        event.setStartTime("");
        event.setEndTime("");
        event.setVenue(TBC);
        event.setDescription(description);
        event.setTotalTents(totalTents);
        event.setStatus(PopUpEvent.PUBLISHED);
        return events.save(event);
    }

    private void application(Tenant tenant, PopUpEvent event, String preferred, String tent,
            String status, String email, String products, String submitted, String reviewed) {
        Application application = new Application();
        application.setTenantId(tenant.getId());
        application.setEventId(event.getId());
        application.setPreferredTentId(preferred);
        application.setTentId(tent);
        application.setStatus(status);
        application.setContactPerson(TBC);
        application.setContactNumber(TBC);
        application.setEmail(email);
        application.setBusinessSummary(tenant.getDescription());
        application.setProductsOffered(products);
        application.setRemarks("");
        application.setSubmittedAt(Instant.parse(submitted));
        application.setReviewedAt(reviewed == null ? null : Instant.parse(reviewed));
        applications.save(application);
    }

    private void rating(User user, String type, Long targetId, int score) {
        Rating rating = new Rating();
        rating.setUserId(user.getId());
        rating.setTargetType(type);
        rating.setTargetId(targetId);
        rating.setScore(score);
        ratings.save(rating);
    }
}
