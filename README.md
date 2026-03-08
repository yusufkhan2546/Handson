# Salesforce Concurrency & Continuation Tester

This project provides a hands-on, deployable demonstration of Salesforce's `ConcurrentPerOrgLongTxn` governor limit and how to protect your org using the Apex Continuation framework (`@AuraEnabled(continuation=true)`).

Rather than just reading about limits, this Lightning Web Component allows you to intentionally stress-test the server using synchronous Apex, and then run the exact same test using asynchronous Continuations to see the performance difference in real-time.

## 📦 Components Included

When you deploy this project, the following metadata is pushed to your org:
1. **`ConcurrencyTestController.cls`**: An Apex controller containing a dangerous synchronous HTTP callout and a safe, scalable Continuation callout.
2. **`concurrencyTester` (LWC)**: A user interface with two testing columns to fire 15 concurrent requests to a delayed API (`httpbin.org`).

## 🚀 Deployment & Setup

### 1. Deploy the Code
Clone this repository and deploy the source to your Developer Edition or Scratch Org:
```bash
sfdx force:source:deploy -p force-app/main/default
```

### 2. Add to App
1. In Setup, search for "Lightning App Builder".
2. Open the "Sales" app (or any app you use).
3. Click "Edit Page".
4. Drag the **"Continuation vs Synchronous Callouts"** component from the Custom Components list onto the canvas.
5. Save and Activate.

## 🧪 How to Run the Test

1. Open the app you just edited.
2. Open your browser's **Developer Tools** (F12) and navigate to the **Console** tab.
3. Click the **"Crash Server (15 Sync Calls)"** button.
4. Watch the logs. You should see the first 10 requests succeed, and the last 5 fail with a `ConcurrentPerOrgLongTxn` error.
5. Now click **"Safe Test (15 Continuation Calls)"**.
6. Watch the logs. All 15 requests should succeed, even though they are doing the exact same work.

## 💡 The Technical Difference

| Feature | Synchronous Call (`slowSynchronousCall`) | Continuation Call (`startContinuationCall`) |
| :--- | :--- | :--- |
| **Thread Behavior** | **Locks** the server thread for the entire duration (8 seconds). | **Releases** the thread immediately. Salesforce puts the request in a queue. |
| **Governor Limit** | Hits `ConcurrentPerOrgLongTxn` (Limit: 10). | Does **not** count against this limit. |
| **Scalability** | Poor. Cannot handle high traffic. | Excellent. Can handle thousands of concurrent users. |
| **Callback** | None. The method returns immediately. | Requires a callback method (`processResponse`) to handle the response later. |

## 📚 Key Concepts for Learning

If you want to dive deeper into why this works, here are the Salesforce concepts to study:

1. **Governor Limits**: Understand the specific limits that affect Apex execution. (See `ConcurrentPerOrgLongTxn` in the [Apex Limits Cheat Sheet](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_gov_limits.htm)).
2. **Continuation Framework**: Learn how to use `Continuation` and `Continuation.getResponse()` to make long-running HTTP callouts without blocking the server.
3. **AuraEnabled Annotations**: Understand the difference between `@AuraEnabled` and `@AuraEnabled(continuation=true)`.