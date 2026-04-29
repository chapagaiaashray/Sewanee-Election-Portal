# db_setup.py
import mysql.connector
import pyid

def main():
    try:
        # Connect using the ADM account
        print("Connecting to the database...")
        connection = mysql.connector.connect(
            user=pyid.admin_user, 
            password=pyid.admin_pw,
            host=pyid.host,
            database=pyid.database
        )
        cursor = connection.cursor()

        # Insert a new test student to prove the script works
        add_student = """
            INSERT INTO students (email, first_name, last_name, class_year, is_gowned, tos_agreed) 
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        student_data = ('newstudent@sewanee.edu', 'Test', 'User', 'Class of 2027', False, True)
        
        cursor.execute(add_student, student_data)
        connection.commit()
        
        print(f"Successfully inserted {cursor.rowcount} row(s).")

    except mysql.connector.Error as err:
        print(f"Error: {err}")
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'connection' in locals() and connection.is_connected():
            connection.close()
            print("Database connection closed.")

if __name__ == "__main__":
    main()