# Sewanee Election Portal
**Author:** Aashray Chapagai 
**Course:** CS284: Database Design with Web Applications

## Live Operational Link
[http://warren.sewanee.edu/chapaa0/CS284/SewaneeElection/](http://warren.sewanee.edu/chapaa0/CS284/SewaneeElection/)

*Note: Because the university firewall blocks external API requests, this application utilizes an active Ngrok reverse-proxy tunnel to connect the React frontend (hosted on Warren) to the Flask backend (hosted on Oscar linux computer). The live link above will fully function during my presentation while the tunnel is active. To test the code offline, please see the local recreation steps below.*

## Architecture
* **Frontend:** React.js + Vite + Tailwind CSS (Deployed on Warren)
* **Backend:** Python / Flask (Hosted on the linux computers of Woods: Oscar)
* **Database:** MariaDB (Hosted on the linux computers of Woods: Oscar)
* **Routing:** Ngrok Tunnel bypassing campus firewall restrictions.

---

## Database & Simulation Engine
This project includes a robust data simulation layer to demonstrate system performance at scale.

* **`db-build.sql`**: The core relational schema defining Students, Elections, Positions, Candidates, and Votes. It enforces "Sewanee-Legal" logic (e.g., Gown requirements for OG positions).
* **`generate_data.py`**: A custom simulation engine using the `Faker` library.
    * Generates **1,730 unique student profiles** (mimicking the Sewanee undergraduate population).
    * Simulates an **85% voter turnout**, handling complex eligibility logic for campus-wide vs. class-specific races.
* **`queries.sql`**: A collection of administrative queries for auditing turnout, identifying winners, and cross-referencing voting patterns.
* **`db_setup.py`**: A lightweight utility to verify database handshake and write-permissions.

---

## How to Recreate Locally
If you wish to run this application locally without the Ngrok tunnel:

**1. Database Setup:**
* Execute `db-build.sql` in your local MySQL/MariaDB instance.
* Run `generate_data.py` to seed the tables with simulated data. *Requires `pip install faker mysql-connector-python`.*
* (Optional) The provided `queries.sql` file contains sample operations demonstrating complex joins and aggregations across the database structure.

**2. Backend Setup:**
* Navigate to the `backend` directory.
* Create a virtual environment: `python3 -m venv venv`
* Activate it and install dependencies: `pip install -r requirements.txt`
* Configure your database credentials in a `pyid.py` file or directly in `app.py`.
* Run the server: `python3 app.py`

**3. Frontend Setup:**
* Navigate to the `frontend` directory.
* Run `npm install` to rebuild the `node_modules` folder.
* Open the `.env` file and change `VITE_API_URL` to `http://localhost:5000` (or whichever port Flask is running on).
* Run `npm run dev` to start the local Vite development server.

---

## Deployment Pipeline & Network Routing (Ngrok)
Due to institutional security protocols, the university's Linux server blocks inbound external HTTP requests, preventing the frontend web server from communicating directly with the backend API. To bypass this, I engineered a custom deployment pipeline:

* **Reverse-Proxy Tunneling:** I utilize an **Ngrok** tunnel to securely expose the local Flask server port (5000) on University Lab Computer to the public internet, creating a bridge through the firewall.
* **Build-Time Injection:** The secure Ngrok URL is injected into the React frontend during the Vite build process via environment variables (`VITE_API_URL`).
* **Static Deployment:** The compiled frontend files (`dist`) are deployed to Warren via SFTP, pre-wired to communicate with the active tunnel.
* **System Constraints:** The live database connection is dependent on the Ngrok process remaining actively running on the host Linux machine. If the live operational link above renders the UI but fails to load data, it indicates the proxy tunnel has been spun down for the day.

---

## Key Features
* **The Results Vault:** A dynamic dashboard that automatically aggregates totals and identifies winners only after polls are closed.
* **Eligibility Enforcement:** Real-time checking of student class-year and gowned status against position requirements.
* **DevOps Integration:** Automated build and deployment pipeline for university-hosted environments.