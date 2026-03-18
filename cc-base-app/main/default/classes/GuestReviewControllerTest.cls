@isTest
private class GuestReviewControllerTest {
    @TestSetup
    static void setup() {
        Contact contact = new Contact(
            FirstName = 'Jane',
            LastName = 'Reviewer',
            Email = 'jane@example.com'
        );
        insert contact;

        Experience__c experience = new Experience__c(
            Name = 'Sunset Yoga',
            Type__c = 'Wellness',
            Activity_Level__c = 'Low',
            Capacity__c = 15,
            Price__c = 50
        );
        insert experience;

        Guest_Review__c review = new Guest_Review__c(
            Experience__c = experience.Id,
            Contact__c = contact.Id,
            Rating__c = 'star5',
            Comments__c = 'Amazing experience!'
        );
        insert review;
    }

    @isTest
    static void testGetReviewsForExperience() {
        Experience__c experience = [
            SELECT Id
            FROM Experience__c
            WHERE Name = 'Sunset Yoga'
            LIMIT 1
        ];

        Test.startTest();
        List<Guest_Review__c> reviews = GuestReviewController.getReviewsForExperience(
            experience.Id
        );
        Test.stopTest();

        System.assertNotEquals(
            null,
            reviews,
            'Reviews list should not be null'
        );
        System.assertEquals(1, reviews.size(), 'Should return 1 review');
        System.assertEquals(
            'Amazing experience!',
            reviews[0].Comments__c,
            'Comment should match'
        );
    }

    @isTest
    static void testGetReviewsForExperienceNoReviews() {
        Experience__c experience = new Experience__c(
            Name = 'No Reviews Activity',
            Type__c = 'Wellness',
            Activity_Level__c = 'Low',
            Capacity__c = 10,
            Price__c = 30
        );
        insert experience;

        Test.startTest();
        List<Guest_Review__c> reviews = GuestReviewController.getReviewsForExperience(
            experience.Id
        );
        Test.stopTest();

        System.assertNotEquals(
            null,
            reviews,
            'Reviews list should not be null'
        );
        System.assertEquals(0, reviews.size(), 'Should return 0 reviews');
    }
}
