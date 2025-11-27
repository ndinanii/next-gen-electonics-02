public with sharing class SalesPerformanceController {
    // Fetches daily activity count for the logged-in user
    @AuraEnabled(cacheable=true)
    public static Map<String, Integer> getDailyActivityMetrics() {
        // Query tasks completed today by the current user
        List<Task> completedTasks = [
            SELECT Id, Type 
            FROM Task 
            WHERE OwnerId = :UserInfo.getUserId() 
            AND IsClosed = TRUE 
            AND ActivityDate = TODAY 
            AND Type IN ('Call', 'Email', 'Other')
        ];

        Integer calls = 0;
        Integer emails = 0;
        Integer others = 0;

        for (Task t : completedTasks) {
            if (t.Type == 'Call') calls++;
            else if (t.Type == 'Email') emails++;
            else others++;
        }

        Map<String, Integer> metrics = new Map<String, Integer>();
        metrics.put('Calls', calls);
        metrics.put('Emails', emails);
        metrics.put('Total', calls + emails + others);
        
        return metrics;
    }

    @AuraEnabled(cacheable=true)
    public static List<Opportunity> getHighPriorityOpportunities() {
        return [
            SELECT Id, Name, Amount, StageName, CloseDate 
            FROM Opportunity 
            WHERE OwnerId = :UserInfo.getUserId() 
            AND IsClosed = FALSE 
            AND StageName IN ('Proposal Sent', 'Negotiation/Review') 
            ORDER BY Amount DESC 
            LIMIT 5
        ];
    }
}