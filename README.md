# SupportPal - Multi-Tenant Enterprise Maintenance SaaS Hub

SupportPal is a portfolio-grade multi-tenant SaaS maintenance request tracking platform. It is built to showcase secure database-level tenant isolation, role-based access control (RBAC), JWT authentication, and automated SLA ticket escalation. 

This application is designed specifically as a portfolio demonstration for recruiters and technical interviewers to explore. It focuses on clean software architecture and system-level data separation rather than consumer-facing modules like billing, forgot-password, or email verification.

---

## 🚀 Live Demo & Quick Access
* **Live Application URL**: `[INSERT_YOUR_DEPLOYMENT_URL_HERE]` (e.g. Vercel, Render, or AWS Cloudfront)
* **API Server Documentation**: `[INSERT_YOUR_BACKEND_URL_HERE]/swagger-ui.html`

### Explore Demo (Apex Offices)
To explore the system quickly without creating an account, use the **Explore Demo** buttons on the login page. This will autofill the credentials for the pre-seeded tenant **Apex Offices**:

* **MANAGER**: `manager1@apex.com` (Configure SLA policies, manage users, assign tickets)
* **STAFF**: `staff1@apex.com` (View assigned work orders, update status, submit repair notes)
* **RESIDENT/USER**: `user1@apex.com` (Submit maintenance tickets, track own ticket history)
* **Development Password**: `password` (used for all seeded demo accounts)

---

## 🏛 Multi-Tenant Architecture & Security

SupportPal uses a **shared-database, shared-schema multi-tenancy model** using **Hibernate Filters** and **Spring AOP**.

### Tenant vs. Role Separation
* **Tenant Isolation**: Controls **whose** data a user can access. A user belonging to Tenant A (e.g., Apex Offices) cannot query, modify, or view any record belonging to Tenant B (e.g., Nova Residences).
* **Role Permissions (RBAC)**: Controls **what** operations a user can perform inside their tenant organization.

### Enforcing Data Isolation
1. **Stateless JWT Injection**: The user's `tenantId` and `role` are embedded in the signed JWT token payload. The backend never accepts `tenantId` from request bodies or URL parameters.
2. **Context Propagation**: Upon token verification, the `JwtAuthenticationFilter` extracts the `tenantId` and sets it in a ThreadLocal-based `TenantContext`.
3. **Aspect-Oriented Interception**: The `TenantFilterAspect` intercepts all Hibernate database operations and automatically enables the tenant filter on the database session:
   ```java
   session.enableFilter("tenantFilter").setParameter("tenantId", tenantId);
   ```
   This automatically appends `AND tenant_id = :tenantId` to all SQL queries executed in that thread.
4. **Leak Prevention**: The `TenantContext` is cleared in a `finally` block at the end of the request-response lifecycle to ensure thread-pool hygiene.

---

## 🕒 SLA Calculation & Overdue Escalation

### 1. SLA Due Date Calculation
When a resident submits a request, the system automatically calculates the deadline (`dueAt`) by checking the tenant's configured resolution policies:
* **HIGH / URGENT Priority**: Default 4 hours resolution target
* **MEDIUM Priority**: Default 24 hours resolution target
* **LOW Priority**: Default 72 hours resolution target

Managers can customize these times per priority in their dashboard.

### 2. Overdue Scheduler
The backend runs a background cron scheduler (`@Scheduled`) to detect overdue requests across all tenants:
* Because this scheduler thread runs out-of-context (unauthenticated), it queries the entire database without tenant filtering.
* If a ticket passes its due date and is not completed, it is flagged as `overdue = true`, its priority escalates (e.g., `LOW` ➔ `MEDIUM` ➔ `HIGH`), and an audit log is saved to `overdue_events`.

> [!NOTE]
> The overdue scheduler requires a persistent backend Java running process to execute cron tasks in the background.

---

## 🔑 Role & Permissions Matrix

| Feature / Action | MANAGER | STAFF | USER (Resident) |
| :--- | :---: | :---: | :---: |
| Report Maintenance Problem | ❌ | ❌ | **Allowed** |
| View Own Reported Requests | ❌ | ❌ | **Allowed** |
| View Assigned Request Details | ❌ | **Allowed** | ❌ |
| Update Assigned Status & Notes | ❌ | **Allowed** | ❌ |
| View All Tenant Requests & Details | **Allowed** | ❌ | ❌ |
| Assign Requests to Staff | **Allowed** | ❌ | ❌ |
| Change Request Priority | **Allowed** | ❌ | ❌ |
| View Tenant Overdue Tickets | **Allowed** | ❌ | ❌ |
| Manage People (Create/Deactivate Staff/Users) | **Allowed** | ❌ | ❌ |
| Configure Resolution Policies (SLA) | **Allowed** | ❌ | ❌ |

---

## ⚙️ Local Development Setup

### Prerequisites
* **Java**: JDK 17+ (Fully tested on JDK 17 - 25)
* **Node.js**: v18+ and npm v9+
* **Database**: PostgreSQL 14+

### Step 1: PostgreSQL Setup
Create a local database named `maintenance_db`:
```sql
CREATE DATABASE maintenance_db;
```

### Step 2: Backend Configuration & Start
1. Navigate to the `backend/` directory.
2. Build and run using Maven:
   ```bash
   mvn clean spring-boot:run
   ```
The backend will launch on **port 8081** by default (configured in `application.yml`).

### Step 3: Frontend Configuration & Start
1. Navigate to the `frontend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Copy `.env.example` to `.env` and configure the URL to point to the backend server:
   ```bash
   VITE_API_BASE_URL=http://localhost:8081
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
The frontend will launch on **port 5173** (accessible via [http://localhost:5173](http://localhost:5173)).

---

## 🌐 Environment Variables

### Backend Configuration (Spring Boot)
The following environment variables can be set for cloud deployment:
* `SERVER_PORT`: Port on which the Spring Boot Tomcat container will listen (Defaults to `8081`).
* `SPRING_DATASOURCE_URL`: PostgreSQL JDBC connection string (e.g. `jdbc:postgresql://<db-host>:<port>/<db-name>`).
* `SPRING_DATASOURCE_USERNAME`: Database username.
* `SPRING_DATASOURCE_PASSWORD`: Database password.
* `APP_JWT_SECRET`: The secret key used to sign JWT authorization tokens.
* `APP_CORS_ALLOWED_ORIGINS`: Comma-separated list of permitted frontend origins (Defaults to `http://localhost:5173,http://localhost:3000`).

### Frontend Configuration (Vite)
* `VITE_API_BASE_URL`: The fully qualified origin URL of the backend API (e.g. `https://api.yourdomain.com`).

---

## 📦 Production Deployment Notes

### Frontend (Static Site Hosting)
The frontend compiles into standard static HTML, CSS, and JS assets. It can be hosted on Vercel, Netlify, AWS S3/CloudFront, or GitHub Pages.
1. Run the build command:
   ```bash
   npm run build
   ```
2. Deploy the generated `dist/` directory.

### Backend (Application Servers)
The backend compiles into a runnable JAR file. It can be deployed to Render, AWS Elastic Beanstalk, Heroku, or a Docker container.
1. Build the production package:
   ```bash
   mvn clean package -DskipTests
   ```
2. Run the compiled jar:
   ```bash
   java -jar target/maintenance-system-0.0.1-SNAPSHOT.jar
   ```
