# **Eubrics Part 2: Automated AI Lead Profiling & Routing Workflow**

An end-to-end automated lead processing pipeline built with **n8n**, powered by **Groq (Llama 3.3 70B)** and **LangChain**. This system ingests incoming lead enquiries via webhook, validates payload integrity, generates custom trackable identifiers, classifies intent using an LLM, and routes lead data dynamically to Google Sheets and Gmail based on confidence scores.

## **🛠️ Tech Stack & Integrations**

* **Orchestration Engine:** n8n (v2 Execution Engine)  
* **LLM & AI Framework:** LangChain Nodes, Groq API (llama-3.3-70b-versatile), Structured Output Parser  
* **Data Validation & Transformation:** n8n Code Node (JavaScript), IF Conditions  
* **Integrations:** Google Sheets API, Gmail API, Webhook (HTTP POST)

## **📐 Architecture & Workflow Diagram**

                       ┌─────────────────────────┐  
                       │  POST /lead-enquiry     │  
                       └────────────┬────────────┘  
                                    │  
                                    ▼  
                             \[ Webhook Node \]  
                                    │  
                                    ▼  
                             \[ If\_valid Node \]  
                               /         \\  
                 (Valid Input)/           \\(Invalid Input)  
                             /             \\  
                            ▼               ▼  
        \[ Code Node: ID & Timestamp \]    \[ Respond 400: Error \]  
                            │  
                            ▼  
      \[ Basic LLM Chain \+ Groq Llama 3.3 \]  
                            │  
                            ▼  
              \[ Structured Output Parser \]  
                            │  
                            ▼  
                \[ Edit Fields Node \]  
                            │  
                            ▼  
            \[ If\_high\_confidence Node \]  
               /                      \\  
      (Score ≥ 85\)                     (Score \< 85\)  
             /                          \\  
            ▼                            ▼  
  \[ Google Sheet: High \]       \[ Google Sheet: Manual \]  
            │                            │  
            ▼                            ▼  
  \[ Gmail: High Alert \]        \[ Gmail: Manual Alert \]  
            \\                            /  
             \\                          /  
              ▼                        ▼  
        \[ Respond 200: Success Payload \]

## **✨ Key Features**

1. **Robust Payload Validation (If\_valid & Error Handling)**  
   * Validates required payload fields (name, email, query).  
   * Validates email formatting by checking for presence of @ and ..  
   * Automatically responds with **HTTP 400 Bad Request** JSON if input criteria fail.  
2. **Automated Tracking Generation (code for lead id and timestamp)**  
   * Appends an ISO 8601 UTC timestamp.  
   * Generates a unique tracking key (LEAD-\<timestamp\>) for auditability.  
3. **AI Intent Classification & Confidence Scoring (Basic LLM Chain)**  
   * Powered by **Groq (llama-3.3-70b-versatile)** with temperature \= 0 for consistent output.  
   * Leverages LangChain's **Structured Output Parser** to enforce strict JSON structure:  
     * category (Sales Bots, Organizational Development, or Unrelated)  
     * confidence\_score (0–100)  
     * reason (Brief justification)  
4. **Dynamic Dual-Path Routing (If\_high\_confidence)**  
   * **High Confidence Path (≥ 85%):**  
     * Logged to Google Sheets with Priority \= High.  
     * Sends an immediate HTML-formatted high-priority sales alert email via Gmail.  
   * **Manual Review Path (\< 85%):**  
     * Logged to Google Sheets with Priority \= Manual review needed.  
     * Sends a notification email requesting human verification before taking sales action.  
5. **Synchronous Client Feedback (Respond to Webhook\_valid i/p)**  
   * Returns an immediate HTTP 200 JSON payload containing classification outcome and confidence score to the requesting client.

## **📡 API Endpoint & Payload Specifications**

### **Ingest Endpoint**

* **HTTP Method:** POST  
* **Path:** /webhook/lead-enquiry

### **Request Body Example**

{  
  "name": "Alex Mercer",  
  "email": "alex.mercer@enterprise.com",  
  "query": "Looking for automated AI sales agents to handle lead qualification and CRM updates.",  
  "visitedPages": "/pricing, /sales-automation"  
}

### **Response Payloads**

#### **1\. Success Response (200 OK)**

{  
  "success": true,  
  "message": "Lead profiled successfully.",  
  "category": "Sales Bots",  
  "confidence": "98"  
}

#### **2\. Validation Error Response (400 Bad Request)**

{  
  "success": false,  
  "message": "Put valid inputs only."  
}

## **⚙️ Setup & Installation Instructions**

1. **Import Workflow:**  
   * Open your n8n workspace.  
   * Click **Import from File** and select Eubrics part 2.json.  
2. **Configure Credentials:**  
   * **Groq API:** Connect your Groq API credentials in the Groq Chat Model node.  
   * **Google Sheets:** Authenticate via OAuth2 and select your destination Spreadsheet ID.  
   * **Gmail:** Authenticate your Gmail OAuth2 account for sending lead notification emails.  
3. **Activate & Test:**  
   * Toggle the workflow switch to **Active**.  
   * Send a POST request to your n8n webhook URL to start profiling leads automatically.