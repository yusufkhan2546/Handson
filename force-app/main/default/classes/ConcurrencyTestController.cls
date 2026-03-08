public with sharing class ConcurrencyTestController {
    
    // ❌ THE BAD METHOD: Synchronous (Will cause ConcurrentPerOrgLongTxn limits)
    @AuraEnabled
    public static String slowSynchronousCall() {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://httpbin.org/delay/20');
        req.setMethod('GET');
        
        Http http = new Http();
        // This line freezes the Salesforce server thread for 8 seconds
        HttpResponse res = http.send(req); 
        
        return res.getBody();
    }

    // ✅ THE GOOD METHOD: Asynchronous Continuation (Safe for high traffic)
    @AuraEnabled(continuation=true)
    public static Object startContinuationCall() {
        // Create a Continuation with a 40-second timeout
        Continuation con = new Continuation(40);
        con.continuationMethod = 'processResponse';
        
        HttpRequest req = new HttpRequest();
        req.setMethod('GET');
        req.setEndpoint('https://httpbin.org/delay/20');
        con.addHttpRequest(req);
        
        // Return the continuation object to put the thread to sleep
        return con;
    }

    // ✅ THE CALLBACK: Wakes up when httpbin.org finally responds
    @AuraEnabled
    public static Object processResponse(List<String> labels, Object state) {
        HttpResponse response = Continuation.getResponse(labels[0]);
        return response.getBody();
    }
}