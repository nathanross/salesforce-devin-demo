public with sharing class DataTreeImporter {
    private static final String GITHUB_BASE_URL = 'https://raw.githubusercontent.com/trailheadapps/coral-cloud/main/data';

    @TestVisible
    private static final String GITHUB_CONTACTS_URL =
        GITHUB_BASE_URL + '/data-Contact.json';
    @TestVisible
    private static final String GITHUB_EXPERIENCE_URL =
        GITHUB_BASE_URL + '/data-Experience__c.json';
    @TestVisible
    private static final String GITHUB_GUEST_REVIEW_URL =
        GITHUB_BASE_URL + '/data-Guest_Review__c.json';
    @TestVisible
    private static final String GITHUB_CASE_URL =
        GITHUB_BASE_URL + '/data-Case.json';

    private static final String REVIEW_EXPERIENCE_NAME = 'Tropical Snorkel Adventure';
    private static final String CASE_CONTACT_LAST_NAME = 'Rodriguez';

    public class SObjectTree {
        public List<SObject> records;
    }

    @AuraEnabled
    public static void importData() {
        try {
            validateObjectPermissions();

            List<Contact> contacts = (List<Contact>) fetchRecordsFromGitHub(
                GITHUB_CONTACTS_URL
            );
            List<Experience__c> experiences = (List<Experience__c>) fetchRecordsFromGitHub(
                GITHUB_EXPERIENCE_URL
            );
            List<Guest_Review__c> reviews = (List<Guest_Review__c>) fetchRecordsFromGitHub(
                GITHUB_GUEST_REVIEW_URL
            );
            List<Case> cases = (List<Case>) fetchRecordsFromGitHub(
                GITHUB_CASE_URL
            );

            insert as user contacts;
            insert as user experiences;

            linkReviewsToExperienceAndContact(reviews, contacts[0].Id);
            insert as user reviews;

            linkCasesToContact(cases);
            insert as user cases;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    private static void validateObjectPermissions() {
        if (!Schema.sObjectType.Experience__c.isAccessible()) {
            throw new SecurityException(
                'Insufficient permissions to access Experience__c'
            );
        }
        if (!Schema.sObjectType.Contact.isAccessible()) {
            throw new SecurityException(
                'Insufficient permissions to access Contact'
            );
        }
    }

    private static void linkReviewsToExperienceAndContact(
        List<Guest_Review__c> reviews,
        Id contactId
    ) {
        Experience__c experience = [
            SELECT Id
            FROM Experience__c
            WHERE Name = :REVIEW_EXPERIENCE_NAME
            WITH USER_MODE
        ];

        for (Guest_Review__c review : reviews) {
            review.Experience__c = experience.Id;
            review.Contact__c = contactId;
        }
    }

    private static void linkCasesToContact(List<Case> cases) {
        Contact caseContact = [
            SELECT Id
            FROM Contact
            WHERE LastName = :CASE_CONTACT_LAST_NAME
            WITH USER_MODE
        ];

        for (Case c : cases) {
            c.ContactId = caseContact.Id;
        }
    }

    private static List<sObject> fetchRecordsFromGitHub(String url) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint(url);
        req.setMethod('GET');

        Http http = new Http();
        HttpResponse res = http.send(req);

        if (res.getStatusCode() != 200) {
            throw new CalloutException(
                'Failed to fetch data from GitHub. Status: ' + res.getStatus()
            );
        }

        SObjectTree treeData = (SObjectTree) JSON.deserialize(
            res.getBody(),
            SObjectTree.class
        );
        return treeData.records;
    }
}
