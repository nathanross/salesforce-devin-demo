public with sharing class BookingController {
    /**
     * Retrieves the booking history for a given contact
     * @param contactId The Contact ID to retrieve bookings for
     * @return List of Booking__c records ordered by date descending
     */
    @AuraEnabled(cacheable=true)
    public static List<Booking__c> getBookingsForContact(Id contactId) {
        return [
            SELECT
                Id,
                Experience_Name__c,
                Date__c,
                Start_Time__c,
                End_Time__c,
                Number_of_Guests__c,
                Total_Price__c,
                Status__c,
                Is_Canceled__c,
                Session__r.Experience__r.Picture_URL__c
            FROM Booking__c
            WHERE Contact__c = :contactId
            WITH USER_MODE
            ORDER BY Date__c DESC
            LIMIT 50
        ];
    }
}
