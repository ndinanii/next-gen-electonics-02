public with sharing class ManagerDashboardController {
    
    // 1. ROI Monitor: Returns Revenue grouped by Lead Source
    @AuraEnabled(cacheable=true)
    public static List<AggregateResult> getRevenueBySource() {
        return [
            SELECT LeadSource, SUM(Amount) TotalRevenue, COUNT(Id) DealCount
            FROM Opportunity
            WHERE IsWon = TRUE 
            AND LeadSource != null
            GROUP BY LeadSource
            ORDER BY SUM(Amount) DESC
        ];
    }

    // 2. Team Leaderboard: Activity counts by Rep for the current week
    @AuraEnabled(cacheable=true)
    public static List<UserActivityWrapper> getTeamActivity() {
        // Aggregate tasks by owner
        List<AggregateResult> results = [
            SELECT Owner.Name OwnerName, TaskSubtype, COUNT(Id) ActivityCount
            FROM Task
            WHERE CreatedDate = THIS_WEEK
            GROUP BY Owner.Name, TaskSubtype
        ];

        // Process results in Apex to create a clean structure for LWC
        Map<String, UserActivityWrapper> userMap = new Map<String, UserActivityWrapper>();
        
        for (AggregateResult ar : results) {
            String name = (String)ar.get('OwnerName');
            String type = (String)ar.get('TaskSubtype'); // 'Call', 'Email'
            Integer count = (Integer)ar.get('ActivityCount');
            
            if (!userMap.containsKey(name)) {
                userMap.put(name, new UserActivityWrapper(name));
            }
            userMap.get(name).addCount(type, count);
        }
        
        return userMap.values();
    }

    // Wrapper Class to make JSON handling in LWC easier
    public class UserActivityWrapper {
        @AuraEnabled public String name;
        @AuraEnabled public Integer calls = 0;
        @AuraEnabled public Integer emails = 0;
        @AuraEnabled public Integer total = 0;

        public UserActivityWrapper(String n) { this.name = n; }
        
        public void addCount(String type, Integer count) {
            if (type == 'Call') this.calls += count;
            else if (type == 'Email') this.emails += count;
            this.total += count;
        }
    }
}