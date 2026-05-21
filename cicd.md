# Laboratoriya İşi 7: CI/CD və Deployment Planı

## 1. Git Workflow Təsviri

### Branch Strategy: Git Flow

```mermaid
gitGraph
    commit id: "Initial commit"
    branch develop
    checkout develop
    commit id: "Feature: User Auth"
    
    branch feature/user-auth
    checkout feature/user-auth
    commit id: "Add login endpoint"
    commit id: "Add password hashing"
    
    checkout develop
    merge feature/user-auth
    
    branch feature/payment
    checkout feature/payment
    commit id: "Payment gateway integration"
    commit id: "Payment validation"
    
    checkout develop
    merge feature/payment
    commit id: "Release preparation"
    
    branch release/1.0
    checkout release/1.0
    commit id: "Version bump"
    commit id: "Release notes"
    
    checkout main
    merge release/1.0
    tag v1.0.0
    
    checkout develop
    merge release/1.0
    
    checkout develop
    branch hotfix/payment-bug
    checkout hotfix/payment-bug
    commit id: "Fix payment issue"
    
    checkout main
    merge hotfix/payment-bug
    tag v1.0.1
    
    checkout develop
    merge hotfix/payment-bug
```

### Branch Qaydaları

| Branch | Məqsəd | Elə edən | Birləşdirilir |
|--------|--------|---------|--------------|
| `main` | Production kodu | Release | `release` və `hotfix` |
| `develop` | Inkişaf branch | Dev komandası | Pull Requests-dən |
| `feature/*` | Yeni xüsusiyyətlər | Müənnəf | `develop` |
| `bugfix/*` | Xəta düzəltmə | Müənnəf | `develop` |
| `hotfix/*` | Production xətası | Lead | `main` və `develop` |
| `release/*` | Buraxılış hazırlığı | Release manager | `main` və `develop` |

### Commit Qaydasıfıkasiyası

```
[TYPE] Brief description

Detailed explanation if needed

Fixes: #123
Related: #456
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`

---

## 2. Build Mərhələləri

### 2.1 Build Pipeline Adımları

```mermaid
graph LR
    A["📥 Trigger"] --> B["🔍 Code Checkout"]
    B --> C["📦 Dependencies"]
    C --> D["🔨 Compile/Build"]
    D --> E["⚙️ Config Setup"]
    E --> F["🐳 Docker Build"]
    F --> G["📤 Registry Push"]
    
    style A fill:#e1f5ff
    style G fill:#c8e6c9
```

### 2.2 Build Əmrləri

```bash
# 1. Dependency Installation
pip install -r requirements.txt
npm install

# 2. Environment Configuration
cp .env.example .env.development

# 3. Build Process
python manage.py collectstatic
npm run build

# 4. Docker Image Creation
docker build -t ecommerce-api:latest .
docker build -t ecommerce-web:latest -f Dockerfile.web .

# 5. Push to Registry
docker push registry.example.com/ecommerce-api:latest
```

---

## 3. Test Mərhələləri

### 3.1 Test Piramidası

```
           ▲
          /│\
         / │ \      E2E Tests (5%)
        /  │  \
       /───┼───\
      /    │    \    Integration Tests (15%)
     /─────┼─────\
    /      │      \  Unit Tests (80%)
   /───────┼───────\
  └────────┴────────┘
```

### 3.2 Test Əmrləri

```bash
# Unit Tests
pytest tests/unit --cov=app --cov-report=html

# Integration Tests
pytest tests/integration --cov=app

# E2E Tests
cypress run
npx jest tests/e2e

# Test Coverage Report
coverage report --skip-covered

# Load Testing
locust -f tests/load/locustfile.py --headless -c 100 -r 10 -t 5m
```

### 3.3 Test Kritik Mərhələlər

| Test Tipi | Minimum Coverage | Tool |
|-----------|------------------|------|
| Unit | 80% | pytest, Jest |
| Integration | 60% | pytest, Postman |
| E2E | Critical paths | Cypress, Selenium |
| Performance | < 200ms avg | K6, Locust |
| Security | OWASP Top 10 | SAST tools |

---

## 4. Deployment Addımları

### 4.1 Deployment Pipeline

```mermaid
graph TD
    A["✅ All Tests Pass"] --> B["🏗️ Build Docker Images"]
    B --> C["📤 Push to Registry"]
    C --> D["🔐 Security Scan"]
    D --> E{Approved?}
    E -->|Staging| F["🚀 Deploy to Staging"]
    E -->|Production| G["🚀 Deploy to Production"]
    F --> H["🧪 Smoke Tests"]
    G --> I["🧪 Smoke Tests"]
    H --> J["✓ Staging Ready"]
    I --> K["✓ Production Ready"]
    
    style A fill:#a5d6a7
    style J fill:#81c784
    style K fill:#4caf50
```

### 4.2 Deployment Mühitləri

#### Staging Mühiti
```bash
# Deploy to Staging
kubectl set image deployment/ecommerce-api \
  ecommerce-api=registry.example.com/ecommerce-api:latest \
  -n staging

# Verify Deployment
kubectl rollout status deployment/ecommerce-api -n staging

# Run Smoke Tests
pytest tests/smoke --target=staging
```

#### Production Mühiti
```bash
# Blue-Green Deployment
kubectl set image deployment/ecommerce-api-green \
  ecommerce-api=registry.example.com/ecommerce-api:latest \
  -n production

# Health Check
curl https://api.example.com/health

# Switch Traffic (if successful)
kubectl patch service ecommerce-api -p '{"spec":{"selector":{"version":"green"}}}' -n production

# Rollback Plan
kubectl patch service ecommerce-api -p '{"spec":{"selector":{"version":"blue"}}}' -n production
```

### 4.3 Database Migration

```bash
# Pre-deployment checks
python manage.py makemigrations --check --dry-run

# Backup Database
pg_dump ecommerce_prod > backup_$(date +%Y%m%d_%H%M%S).sql

# Run Migrations
python manage.py migrate --no-input

# Verify Data Integrity
python scripts/validate_migration.py

# Rollback (if needed)
pg_restore -d ecommerce_prod backup_20260519_120000.sql
```

---

## 5. CI/CD Pipeline Şeması (GitHub Actions)

### 5.1 Complete CI/CD Workflow

```mermaid
graph LR
    A["📝 Git Push"] --> B["🔀 Pull Request"]
    B --> C["🧹 Lint & Format"]
    C --> D["🏗️ Build"]
    D --> E["🧪 Unit Tests"]
    E --> F["🔐 Security Scan"]
    F --> G{Tests Pass?}
    G -->|No| H["❌ Failed"]
    G -->|Yes| I["✅ Approved for Merge"]
    I --> J["Merge to develop"]
    J --> K["🚀 Deploy Staging"]
    K --> L["E2E Tests"]
    L --> M{Ready for Prod?}
    M -->|Manual Approval| N["🚀 Deploy Production"]
    M -->|No| O["⏸️ Hold"]
    N --> P["🧪 Smoke Tests"]
    P --> Q["📊 Monitor"]
    
    style H fill:#ffcdd2
    style P fill:#a5d6a7
    style Q fill:#81c784
```

### 5.2 GitHub Actions Workflow Fayli

```yaml
name: E-Commerce CI/CD Pipeline

on:
  push:
    branches: [ main, develop, release/* ]
  pull_request:
    branches: [ develop ]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_DB: ecommerce_test
          POSTGRES_USER: test_user
          POSTGRES_PASSWORD: test_pass
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    
    steps:
    - uses: actions/checkout@v3
      with:
        fetch-depth: 0
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
        cache: 'pip'
    
    - name: Install dependencies
      run: |
        python -m pip install --upgrade pip
        pip install -r requirements-dev.txt
    
    - name: Lint with flake8
      run: |
        flake8 app --count --select=E9,F63,F7,F82 --show-source --statistics
    
    - name: Format check with black
      run: black --check app
    
    - name: Type check with mypy
      run: mypy app
    
    - name: Run unit tests
      run: |
        pytest tests/unit --cov=app --cov-report=xml --cov-report=term
      env:
        DATABASE_URL: postgresql://test_user:test_pass@localhost:5432/ecommerce_test
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage.xml
        fail_ci_if_error: false
    
    - name: Security scan with bandit
      run: bandit -r app -f json -o bandit.json || true
      
    - name: SAST with semgrep
      run: semgrep --config=p/security-audit --json --output=semgrep.json app || true

  build-and-push:
    needs: lint-and-test
    runs-on: ubuntu-latest
    if: github.event_name == 'push'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Login to Registry
      uses: docker/login-action@v2
      with:
        registry: ${{ secrets.DOCKER_REGISTRY }}
        username: ${{ secrets.DOCKER_USERNAME }}
        password: ${{ secrets.DOCKER_PASSWORD }}
    
    - name: Build and push API image
      uses: docker/build-push-action@v4
      with:
        context: .
        file: ./Dockerfile.api
        push: true
        tags: |
          ${{ secrets.DOCKER_REGISTRY }}/ecommerce-api:${{ github.sha }}
          ${{ secrets.DOCKER_REGISTRY }}/ecommerce-api:latest
        cache-from: type=registry,ref=${{ secrets.DOCKER_REGISTRY }}/ecommerce-api:buildcache
        cache-to: type=registry,ref=${{ secrets.DOCKER_REGISTRY }}/ecommerce-api:buildcache,mode=max

  deploy-staging:
    needs: build-and-push
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to Staging
      run: |
        kubectl set image deployment/ecommerce-api \
          ecommerce-api=${{ secrets.DOCKER_REGISTRY }}/ecommerce-api:${{ github.sha }} \
          -n staging
      env:
        KUBECONFIG: ${{ secrets.KUBECONFIG }}
    
    - name: Wait for rollout
      run: |
        kubectl rollout status deployment/ecommerce-api -n staging --timeout=5m
      env:
        KUBECONFIG: ${{ secrets.KUBECONFIG }}
    
    - name: Run smoke tests
      run: |
        pytest tests/smoke --target=staging
      env:
        API_URL: https://api-staging.example.com

  deploy-production:
    needs: build-and-push
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment:
      name: production
      url: https://api.example.com
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to Production
      run: |
        kubectl set image deployment/ecommerce-api-green \
          ecommerce-api=${{ secrets.DOCKER_REGISTRY }}/ecommerce-api:${{ github.sha }} \
          -n production
      env:
        KUBECONFIG: ${{ secrets.KUBECONFIG }}
    
    - name: Health check
      run: |
        curl --fail https://api.example.com/health
        sleep 5
    
    - name: Switch traffic
      run: |
        kubectl patch service ecommerce-api \
          -p '{"spec":{"selector":{"version":"green"}}}' \
          -n production
      env:
        KUBECONFIG: ${{ secrets.KUBECONFIG }}
    
    - name: Smoke tests
      run: |
        pytest tests/smoke --target=production
      env:
        API_URL: https://api.example.com
    
    - name: Create release
      uses: actions/create-release@v1
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      with:
        tag_name: v${{ github.run_number }}
        release_name: Release v${{ github.run_number }}
        body: Deployed to production

  monitoring:
    needs: deploy-production
    runs-on: ubuntu-latest
    
    steps:
    - name: Check application health
      run: |
        for i in {1..5}; do
          curl -f https://api.example.com/health || exit 1
          sleep 10
        done
    
    - name: Alert if issues
      if: failure()
      uses: 8398a7/action-slack@v3
      with:
        status: ${{ job.status }}
        text: 'Production deployment health check failed!'
        webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

---

## 6. Monitoring və Alert Sistemi

```mermaid
graph TB
    A["Application"] --> B["Prometheus"]
    A --> C["ELK Stack"]
    B --> D["Grafana"]
    C --> E["Kibana"]
    D --> F["Alert Manager"]
    E --> F
    F --> G["Slack/Email"]
    
    style G fill:#ffab91
```

### Key Metrics
- API Response Time: < 200ms
- Error Rate: < 0.5%
- Availability: > 99.9%
- Database Connection Pool: < 80% utilization

---

## 7. Rollback Stratejisi

```mermaid
graph TD
    A["Production Issue Detected"] --> B{Severity?}
    B -->|Critical| C["Immediate Rollback"]
    B -->|Non-Critical| D["Rollback Plan"]
    C --> E["Switch to Previous Version"]
    D --> E
    E --> F["Database Rollback"]
    F --> G["Clear Cache"]
    G --> H["Notify Team"]
    H --> I["Post-Mortem Analysis"]
    
    style A fill:#ffcdd2
    style H fill:#fff9c4
    style I fill:#e1bee7
```

---

## 8. Nəticə

"E-ticarət sistemi" üçün CI/CD pipeline:
- **Otomatik Testing**: Hər push-da unit, integration və E2E testləri
- **Staging Deployment**: Əsas branch-ə merge-dən sonra avtomatik
- **Production Deployment**: Manual approval ilə həyata keçirilir
- **Monitoring**: Real-time health checks və alert-lər
- **Rollback**: Zəruriyyət halında tez geri dönmə imkanı

Bu pipeline **DevOps best practices** və **Continuous Delivery** prinsiplərinə əməl edir.

