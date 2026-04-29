Name: Aashray Chapagai
Project: Sewanee Election Portal
Class: CSci 284
Milestone: 3A - Preliminary Scripts

Project Overview:
This folder contains the preliminary Python and Flask scripts to demonstrate that the web application can successfully interact with the MariaDB database. These scripts were tested and run on the university's oscar Linux lab environment using a virtual environment.

File Breakdown:

1. app.py
This is the core Flask application. It demonstrates the following required database interactions:
- Register/Login (Requirement A): The '/register' route contains an HTML form that requires a user to input their name and email, and agree to the Terms of Service. It uses regular expressions (regex) to enforce that only valid "@sewanee.edu" emails are accepted. If successful, it inserts the new user into the database.

- Information Analysis (Requirement F): The '/results' route connects to the database and executes a grouping query to calculate the live voter turnout for SGA positions. It dynamically generates an HTML list with the results.

2. db_setup.py
This script connects to the database using the _ADM account to insert a test student. This fulfills the requirement to write a Python program to populate the database. 

3. pyid.py
This module stores the database connection credentials (host, database name, and usernames) to keep them separate from the main application logic. Note: The actual passwords have been replaced with dummy text in this submitted version for security purposes.

4. db-build.sql & queries.sql
Included from Milestone 2 for reference, showing the table structures and exact queries being executed by the Flask application.