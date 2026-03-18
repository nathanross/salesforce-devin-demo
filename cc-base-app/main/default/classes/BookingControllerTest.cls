@isTest
private class BookingControllerTest {
    @TestSetup
    static void setup() {
        Contact contact = new Contact(
            FirstName = 'Test',
            LastName = 'Guest',
            Email = 'test@example.com'
        );
        insert contact;

        Experience__c experience = new Experience__c(
            Name = 'Sunset Kayaking',
            Type__c = 'Water Sports',
            Activity_Level__c = 'Medium',
            Capacity__c = 20,
            Price__c = 100
        );
        insert experience;

        Session__c session = new Session__c(
            Experience__c = experience.Id,
            Date__c = Date.today(),
            Capacity__c = 20
        );
        insert session;

        Booking__c booking = new Booking__c(
            Contact__c = contact.Id,
            Session__c = session.Id,
            Number_of_Guests__c = 2,
            Status__c = 'Confirmed'
        );
        insert booking;
    }

    @isTest
    static void testGetBookingsForContact() {
        Contact contact = [
            SELECT Id
            FROM Contact
            WHERE LastName = 'Guest'
            LIMIT 1
        ];

        Test.startTest();
        List<Booking__c> bookings = BookingController.getBookingsForContact(
            contact.Id
        );
        Test.stopTest();

        System.assertNotEquals(
            null,
            bookings,
            'Bookings list should not be null'
        );
        System.assertEquals(1, bookings.size(), 'Should return 1 booking');
    }

    @isTest
    static void testGetBookingsForContactNoBookings() {
        Contact contact = new Contact(
            FirstName = 'No',
            LastName = 'Bookings',
            Email = 'nobookings@example.com'
        );
        insert contact;

        Test.startTest();
        List<Booking__c> bookings = BookingController.getBookingsForContact(
            contact.Id
        );
        Test.stopTest();

        System.assertNotEquals(
            null,
            bookings,
            'Bookings list should not be null'
        );
        System.assertEquals(0, bookings.size(), 'Should return 0 bookings');
    }
}
