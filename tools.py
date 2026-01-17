import sqlite3
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import io
import os

def query_housing_db(sql_query: str):
    """
    Executes a SQL query against the real estate database and returns the result as a string.
    The database contains the following tables:
    - jurisdictions: jurisdiction_id, jurisdiction_name, rent_control_status (boolean), annual_increase_cap
    - properties: property_id, property_address, city, county, total_units, jurisdiction_id (link to jurisdictions)
    - units: unit_id, property_id, unit_number, unit_type, bedrooms, bathrooms
    - rent_roll: unit_id, current_rent, market_rent, lease_expiration, tenant_move_in_date
    - maintenance_tickets: ticket_id, property_id, issue_type (e.g. 'plumbing', 'hvac'), cost, resolved_date, emergency_flag
    - violations: violation_id, violation_type, fine_amount, status ('new', 'in progress', 'resolved'), compliance_deadline
    - compliance_calendar: due_date, completion_status, compliance_type

    CRITICAL VALUES:
    - Maintenance Issues: 'plumbing', 'appliance', 'electrical', 'hvac', 'pest control', 'other'
    - Violation Status: 'new', 'in progress', 'resolved'
    - Rent Control: Found ONLY in jurisdictions table.
    """
    try:
        conn = sqlite3.connect('California Housing Dataset.db')
        # Simple security check: only allow SELECT
        if not sql_query.strip().upper().startswith("SELECT"):
            return "Error: Only SELECT queries are allowed."
            
        df = pd.read_sql_query(sql_query, conn)
        conn.close()
        return df.to_string()
    except Exception as e:
        return f"Error executing SQL: {str(e)}"

import uuid

# ... imports ...

def visualize_housing_data(python_code: str):
    """
    Executes Python code to generate a visualization.
    Follows strict visualization rules:
    - Time trend: Line chart (Area chart secondary)
    - Distribution: Histogram or Box plot
    - Comparison: Horizontal Bar chart or Radar chart
    - Geographic: Choropleth map or Heat map
    - Correlation: Scatter plot + trend line
    - Scheduling: Gantt chart or Timeline

    The code should save the figure to a unique filename (e.g., 'plot_<uuid>.png').
    """
    try:
        # Generate unique filename
        filename = f"plot_{uuid.uuid4().hex}.png"
        
        # Pre-process code if it's in markdown blocks
        code = python_code.replace("```python", "").replace("```", "").strip()
        
        # Add boilerplate to save the figure
        # We replace any existing savefig calls or append the new one
        if "plt.savefig" in code:
            # Simple heuristic replacement (might need regex for robustness, but sufficient for agent code)
            pass 
            # Ideally agent follows instructions, but let's force the filename
            # For this prototype, we'll append the specific save command and assume it overrides or works alongside
        
        code += f"\nplt.savefig('{filename}')\nplt.close()"
        
        # Create a local context for execution
        exec_globals = {
            'pd': pd,
            'plt': plt,
            'sns': sns,
            'sqlite3': sqlite3
        }
        
        exec(code, exec_globals)
        
        if os.path.exists(filename):
            return f"Visualization generated and saved to '{filename}'."
        else:
            return "Code executed but no plot was saved."
    except Exception as e:
        return f"Error generating visualization: {str(e)}"

# Tool definitions for OpenAI
tools_schema = [
    {
        "type": "function",
        "function": {
            "name": "query_housing_db",
            "description": "Execute a SQL query against the real estate database. Use this to access portfolio, rent roll, maintenance, violations, compliance, market, and financial data.",
            "parameters": {
                "type": "object",
                "properties": {
                    "sql_query": {
                        "type": "string",
                        "description": "The SQL query to execute. Always join on property_id and jurisdiction_id."
                    }
                },
                "required": ["sql_query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "visualize_housing_data",
            "description": "Generate a chart or plot based on the data analysis guidelines (Line for trends, Bar for comparison, etc.).",
            "parameters": {
                "type": "object",
                "properties": {
                    "python_code": {
                        "type": "string",
                        "description": "Python code using matplotlib/seaborn to create a plot."
                    }
                },
                "required": ["python_code"]
            }
        }
    }
]
