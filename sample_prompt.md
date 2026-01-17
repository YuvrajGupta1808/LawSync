# 🏠 RE-ANALYST-01: Sample Prompts

Use these prompts to test the various capabilities of the Real Estate Data Analyst Agent. The agent will automatically decide whether to query the SQL database or generate a Python-based visualization.

---

## 🔍 Data Analysis & Insights
*   "What is the total number of properties and units in our portfolio?"
*   "Which city has the highest average market rent for 2-bedroom units?"
*   "Identify the top 5 properties with the most expensive maintenance history."
*   "Calculate the estimated annual revenue for the entire portfolio based on current rents."

## ⚖️ Rent Control & Compliance
*   "List all jurisdictions where rent control is active and what their annual increase caps are."
*   "Find all properties in Santa Monica that are subject to rent control and list their unit types."
*   "Show me all active violations that have a 'severity' of 'High' or 'Critical'."
*   "Check the compliance calendar for any deadlines in the next 30 days."

## 🛠️ Maintenance & Operations
*   "What is the total cost of 'plumbing' tickets across all properties?"
*   "Which properties have the highest number of 'recurring_issue' maintenance tickets?"
*   "Find the average resolution time for maintenance tickets handled by 'ProFix Repairs' (if available)."
*   "Analyze the impact of emergency tickets on last month's operational costs."

## 📈 Visualizations (Graphs & Charts)
*   "Create a bar chart comparing the average current rent vs. market rent by city."
*   "Generate a pie chart showing the distribution of maintenance issues by type (plumbing, electrical, etc.)."
*   "Produce a line chart of total maintenance spending per month for the last trailing year."
*   "Show me a scatter plot of unit square footage vs. current rent to identify outliers."
*   "Create a bar chart showing the count of properties in each county."

---

## 💡 Pro Tips for Best Results
1.  **Be Specific**: Instead of asking "about rent", ask "Which properties have units paying 20% below market rate?".
2.  **Combine Tasks**: You can ask "Find the property with the most violations and then visualize its maintenance costs by type."
3.  **Finance-First**: Always ask the agent to "Quantify the financial impact" when looking at maintenance or violations.
