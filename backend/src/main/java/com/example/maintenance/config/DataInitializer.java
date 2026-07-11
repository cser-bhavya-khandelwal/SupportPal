package com.example.maintenance.config;

import com.example.maintenance.entity.*;
import com.example.maintenance.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResolutionPolicyRepository policyRepository;

    @Autowired
    private MaintenanceRequestRepository requestRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (tenantRepository.count() == 0) {
            seedData();
        }
    }

    private void seedData() {
        String commonPassword = passwordEncoder.encode("password");

        // === Tenant 1: Apex Offices ===
        Tenant apex = Tenant.builder().name("Apex Offices").build();
        apex = tenantRepository.save(apex);

        // Resolution Policies for Apex
        ResolutionPolicy apexLow = ResolutionPolicy.builder().tenant(apex).priority(Priority.LOW).resolutionTimeHours(72).build();
        ResolutionPolicy apexMed = ResolutionPolicy.builder().tenant(apex).priority(Priority.MEDIUM).resolutionTimeHours(24).build();
        ResolutionPolicy apexHigh = ResolutionPolicy.builder().tenant(apex).priority(Priority.HIGH).resolutionTimeHours(4).build();
        policyRepository.save(apexLow);
        policyRepository.save(apexMed);
        policyRepository.save(apexHigh);

        // Users for Apex
        User apexManager = User.builder().tenant(apex).name("Alice Manager").email("manager1@apex.com").password(commonPassword).role(Role.MANAGER).enabled(true).build();
        User apexStaff1 = User.builder().tenant(apex).name("Bob Staff").email("staff1@apex.com").password(commonPassword).role(Role.STAFF).enabled(true).build();
        User apexStaff2 = User.builder().tenant(apex).name("Charlie Staff").email("staff2@apex.com").password(commonPassword).role(Role.STAFF).enabled(true).build();
        User apexUser1 = User.builder().tenant(apex).name("David User").email("user1@apex.com").password(commonPassword).role(Role.USER).enabled(true).build();
        User apexUser2 = User.builder().tenant(apex).name("Eva User").email("user2@apex.com").password(commonPassword).role(Role.USER).enabled(true).build();
        userRepository.save(apexManager);
        userRepository.save(apexStaff1);
        userRepository.save(apexStaff2);
        userRepository.save(apexUser1);
        userRepository.save(apexUser2);

        // Requests for Apex
        MaintenanceRequest req1 = MaintenanceRequest.builder()
                .tenant(apex)
                .title("Leaking Faucet in Cafeteria")
                .description("The main sink faucet in the 2nd-floor cafeteria is dripping constantly, causing water pooling on the counter.")
                .category(Category.PLUMBING)
                .priority(Priority.LOW)
                .reportedBy(apexUser1)
                .status(Status.OPEN)
                .dueAt(LocalDateTime.now().plusHours(72))
                .overdue(false)
                .build();

        MaintenanceRequest req2 = MaintenanceRequest.builder()
                .tenant(apex)
                .title("Server Room AC Unit Malfunctioning")
                .description("The temperature in the server room is rising. The auxiliary AC unit is blinking red and blowing warm air.")
                .category(Category.ELECTRICAL)
                .priority(Priority.HIGH)
                .reportedBy(apexUser2)
                .assignedTo(apexStaff1)
                .status(Status.ASSIGNED)
                .dueAt(LocalDateTime.now().plusHours(4))
                .overdue(false)
                .build();

        // Overdue Request (created in past with dueAt in past)
        MaintenanceRequest req3 = MaintenanceRequest.builder()
                .tenant(apex)
                .title("Conference Room Projector Bulb Broken")
                .description("Bulb is blown in Conference Room B. Need replacement before Monday's board meeting.")
                .category(Category.OTHER)
                .priority(Priority.LOW) // Will escalate to MEDIUM on scheduler run
                .reportedBy(apexUser1)
                .status(Status.OPEN)
                .dueAt(LocalDateTime.now().minusHours(2)) // Already overdue
                .overdue(false)
                .build();

        requestRepository.save(req1);
        requestRepository.save(req2);
        requestRepository.save(req3);


        // === Tenant 2: Nova Residences ===
        Tenant nova = Tenant.builder().name("Nova Residences").build();
        nova = tenantRepository.save(nova);

        // Resolution Policies for Nova (different hours than Apex)
        ResolutionPolicy novaLow = ResolutionPolicy.builder().tenant(nova).priority(Priority.LOW).resolutionTimeHours(48).build();
        ResolutionPolicy novaMed = ResolutionPolicy.builder().tenant(nova).priority(Priority.MEDIUM).resolutionTimeHours(12).build();
        ResolutionPolicy novaHigh = ResolutionPolicy.builder().tenant(nova).priority(Priority.HIGH).resolutionTimeHours(2).build();
        policyRepository.save(novaLow);
        policyRepository.save(novaMed);
        policyRepository.save(novaHigh);

        // Users for Nova
        User novaManager = User.builder().tenant(nova).name("Frank Manager").email("manager2@nova.com").password(commonPassword).role(Role.MANAGER).enabled(true).build();
        User novaStaff1 = User.builder().tenant(nova).name("Grace Staff").email("staff1@nova.com").password(commonPassword).role(Role.STAFF).enabled(true).build();
        User novaStaff2 = User.builder().tenant(nova).name("Hank Staff").email("staff2@nova.com").password(commonPassword).role(Role.STAFF).enabled(true).build();
        User novaUser1 = User.builder().tenant(nova).name("Ivy User").email("user1@nova.com").password(commonPassword).role(Role.USER).enabled(true).build();
        User novaUser2 = User.builder().tenant(nova).name("Jack User").email("user2@nova.com").password(commonPassword).role(Role.USER).enabled(true).build();
        userRepository.save(novaManager);
        userRepository.save(novaStaff1);
        userRepository.save(novaStaff2);
        userRepository.save(novaUser1);
        userRepository.save(novaUser2);

        // Requests for Nova
        MaintenanceRequest reqNova1 = MaintenanceRequest.builder()
                .tenant(nova)
                .title("No Hot Water in Building 3")
                .description("Multiple tenants reporting that hot water is completely out since this morning in building 3.")
                .category(Category.PLUMBING)
                .priority(Priority.HIGH)
                .reportedBy(novaUser1)
                .status(Status.OPEN)
                .dueAt(LocalDateTime.now().plusHours(2))
                .overdue(false)
                .build();

        MaintenanceRequest reqNova2 = MaintenanceRequest.builder()
                .tenant(nova)
                .title("Hallway Light Bulbs Flickering")
                .description("Light bulbs in the main corridor of Building 1 floor 3 are flickering aggressively.")
                .category(Category.ELECTRICAL)
                .priority(Priority.MEDIUM)
                .reportedBy(novaUser2)
                .assignedTo(novaStaff2)
                .status(Status.IN_PROGRESS)
                .repairNote("Inspected the wiring; it looks okay. Ordered replacement LED tubes.")
                .dueAt(LocalDateTime.now().plusHours(12))
                .overdue(false)
                .build();

        requestRepository.save(reqNova1);
        requestRepository.save(reqNova2);
    }
}
