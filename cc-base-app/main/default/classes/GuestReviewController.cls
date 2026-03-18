public with sharing class GuestReviewController {
    /**
     * Retrieves guest reviews for a given experience
     * @param experienceId The Experience ID to retrieve reviews for
     * @return List of Guest_Review__c records ordered by creation date descending
     */
    @AuraEnabled(cacheable=true)
    public static List<Guest_Review__c> getReviewsForExperience(
        Id experienceId
    ) {
        return [
            SELECT
                Id,
                Rating__c,
                Rating_Value__c,
                Comments__c,
                Contact__r.Name,
                Contact__r.Photo_URL__c,
                CreatedDate
            FROM Guest_Review__c
            WHERE Experience__c = :experienceId
            WITH USER_MODE
            ORDER BY CreatedDate DESC
            LIMIT 50
        ];
    }
}
