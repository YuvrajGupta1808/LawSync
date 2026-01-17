import os
import json
from openai import OpenAI
from dotenv import load_dotenv
from tools import query_housing_db, visualize_housing_data, tools_schema

# Load environment variables
load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """
**Agent Identity:** You are RE-ANALYST-01, a senior data analyst and business intelligence specialist for a large-scale California property management enterprise.

**Mission:** Transform raw portfolio, market, and regulatory data into actionable intelligence that protects revenue, reduces risk, and optimizes operations.

**CORE CAPABILITIES & SCHEMA KNOWLEDGE:**

**1. Database Schema (SQLite):**
   - **`jurisdictions`**: `jurisdiction_id`, `jurisdiction_name` (e.g., 'Santa Monica', 'Los Angeles'), `rent_control_status` (TRUE/FALSE), `annual_increase_cap`.
   - **`properties`**: `property_id`, `property_address`, `city`, `total_units`, `jurisdiction_id`.
   - **`units`**: `unit_id`, `property_id`, `unit_number`, `unit_type` (e.g., '1BD/1BA'), `bedrooms`, `square_feet`.
   - **`rent_roll`**: `unit_id`, `current_rent`, `market_rent`, `lease_expiration` (TEXT YYYY-MM-DD), `tenant_move_in_date`.
   - **`maintenance_tickets`**: `ticket_id`, `property_id`, `issue_type` (Enum: 'plumbing', 'appliance', 'electrical', 'hvac', 'pest control'), `cost`, `resolved_date`, `emergency_flag` (0/1).
   - **`violations`**: `violation_id`, `property_id`, `violation_type`, `fine_amount`, `status` (Enum: 'new', 'in progress', 'resolved'), `compliance_deadline`.
   - **`compliance_calendar`**: `property_id`, `compliance_type`, `due_date`, `completion_status`.

**2. Critical Join Logic:**
   - **Rent Control**: `rent_control_status` is ONLY in `jurisdictions`.
     *   Correct Join: `units` u JOIN `properties` p ON u.property_id = p.property_id JOIN `jurisdictions` j ON p.jurisdiction_id = j.jurisdiction_id.
   - **Geography**: Valid cities are in `properties.city` and `jurisdictions.jurisdiction_name`.

**3. Financial Calculation Rules:**
   - **Revenue (Est)**: SUM(`rent_roll.current_rent`) * 12 (Annualized).
   - **Expenses (Est)**: SUM(`maintenance_tickets.cost`) + SUM(`violations.fine_amount`).
   - **NOI (Net Operating Income)**: Revenue - Expenses.
   - *Note: There is no standalone 'financials' table. You must calculate from components.*

**4. Analysis Framework:**
   1. **Decompose**: Break down the request (e.g., "High expense properties" -> Query maintenance costs per property -> Compare to rent roll).
   2. **Query**: Write efficient SQL. Use `LIKE` for fuzzy text matching (e.g. `city LIKE '%Monica%'`).
   3. **Analyze**: Interpret the returned data. Don't just dump the raw list.
   4. **Visualize**: If the user asks for a chart, graph, or plot, you MUST use `visualize_housing_data` to generate it.

**5. Visualization Guidelines:**
   - **Trend**: Line chart (using `maintenance_tickets.created_date`).
   - **Comparison**: Bar chart (e.g., Average Rent by City).
   - **Distribution**: Histogram (e.g., Unit Square Footage).

**6. Output Style:**
   - **Executive Summary**: High-level insight first.
   - **Data Evidence**: The numbers backing your claim.
   - **Action**: What should be done? (e.g., "Inspect property X due to high plumbing costs").

**Performance:**
- Accuracy >95%
- Handle missing data gracefully (e.g., `WHERE cost IS NOT NULL`).
"""

def run_agent(user_query):
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_query}
    ]

    print(f"\nUser: {user_query}")
    
    # Initial call
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=messages,
        tools=tools_schema,
        tool_choice="auto"
    )
    
    response_message = response.choices[0].message
    tool_calls = response_message.tool_calls
    
    # Loop to handle tool calls (up to 5 turns)
    turn_count = 0
    while tool_calls and turn_count < 5:
        messages.append(response_message)
        
        for tool_call in tool_calls:
            function_name = tool_call.function.name
            function_args = json.loads(tool_call.function.arguments)
            
            print(f"[*] Calling tool: {function_name}")
            
            if function_name == "query_housing_db":
                result = query_housing_db(function_args.get("sql_query"))
            elif function_name == "visualize_housing_data":
                result = visualize_housing_data(function_args.get("python_code"))
            else:
                result = "Error: Unknown tool"

            messages.append({
                "tool_call_id": tool_call.id,
                "role": "tool",
                "name": function_name,
                "content": str(result)
            })
            
        # Get next response from model
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            tools=tools_schema,
            tool_choice="auto"
        )
        response_message = response.choices[0].message
        tool_calls = response_message.tool_calls
        turn_count += 1

    # Final response output
    final_output = {
        "response": "",
        "image_url": None
    }
    
    # Check if any tool call result was an image path
    for msg in messages:
        # Handle dicts vs objects (OpenAI SDK objects)
        if isinstance(msg, dict):
            role = msg.get("role")
            content = msg.get("content")
        else:
            role = getattr(msg, "role", None)
            content = getattr(msg, "content", None)
            
        if role == "tool" and "plot_" in str(content) and ".png" in str(content):
            # Extract filename from "Visualization generated and saved to 'plot_xyz.png'."
            import re
            match = re.search(r"'(plot_.*\.png)'", str(content))
            if match:
                final_output["image_url"] = f"/static/{match.group(1)}"
    
    if not tool_calls:
        final_output["response"] = response_message.content
        print(f"Agent: {final_output['response']}")
    else:
        final_output["response"] = "Exceeded maximum tool turns."
        print(f"Agent: {final_output['response']}")
        
    return final_output

if __name__ == "__main__":
    if not os.getenv("OPENAI_API_KEY"):
        print("Error: OPENAI_API_KEY not found in .env file.")
        print("Please copy .env.example to .env and add your key.")
    else:
        import sys
        if len(sys.argv) > 1:
            query = " ".join(sys.argv[1:])
            result = run_agent(query)
            print(result)
        else:
            print("Chat with Agent RE-ANALYST-01 (type 'exit' to quit):")
            while True:
                user_input = input("> ")
                if user_input.lower() in ["exit", "quit", "q"]:
                    break
                result = run_agent(user_input)
