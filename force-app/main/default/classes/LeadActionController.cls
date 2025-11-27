public with sharing class LeadActionController {
    // Fetch Leads owned by the user that are NOT converted
    @AuraEnabled(cacheable=true)
    public static List<Lead> getMyLeads() {
        return [SELECT Id, Name, Company, Phone, Email, Status, ProductInterest__c 
                FROM Lead 
                WHERE OwnerId = :UserInfo.getUserId() 
                AND IsConverted = FALSE 
                ORDER BY CreatedDate DESC 
                LIMIT 10];
    }

    // Custom Convert Method
    @AuraEnabled
    public static String convertLead(Id leadId) {
        Database.LeadConvert lc = new Database.LeadConvert();
        lc.setLeadId(leadId);
        
        // Dynamically find the correct "Converted" status
        LeadStatus convertStatus = [SELECT MasterLabel FROM LeadStatus WHERE IsConverted=true LIMIT 1];
        lc.setConvertedStatus(convertStatus.MasterLabel);
        

        try {
            Database.LeadConvertResult lcr = Database.convertLead(lc);
            return lcr.isSuccess() ? 'Success' : 'Error';
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
}