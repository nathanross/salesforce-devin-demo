import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import RATING_FIELD from '@salesforce/schema/Experience__c.Rating__c';
import TOTAL_REVIEWS_FIELD from '@salesforce/schema/Experience__c.Total_Guest_Reviews__c';
import getReviewsForExperience from '@salesforce/apex/GuestReviewController.getReviewsForExperience';

const DEFAULT_AVATAR =
    'https://s3-us-west-2.amazonaws.com/dev-or-devrl-s3-bucket/sample-apps/coral-clouds/ntbg5p1mwixury672dxy.png';

const RATING_MAP = {
    star1: 1,
    star2: 2,
    star3: 3,
    star4: 4,
    star5: 5
};

export default class ExperienceReviews extends LightningElement {
    @api recordId;
    reviews;
    error;
    sortBy = 'newest';

    @wire(getRecord, {
        recordId: '$recordId',
        fields: [RATING_FIELD, TOTAL_REVIEWS_FIELD]
    })
    experience;

    @wire(getReviewsForExperience, { experienceId: '$recordId' })
    wiredReviews({ error, data }) {
        if (data) {
            this.reviews = data.map((review) => {
                const r = { ...review };
                r.ratingValue = RATING_MAP[r.Rating__c] || 0;
                r.stars = this.buildStars(r.ratingValue);
                r.reviewerName = r.Contact__r?.Name || 'Anonymous Guest';
                r.reviewerPhoto = r.Contact__r?.Photo_URL__c || DEFAULT_AVATAR;
                return r;
            });
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.reviews = undefined;
        }
    }

    buildStars(rating) {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push({
                key: i,
                class: i <= rating ? 'star filled' : 'star empty'
            });
        }
        return stars;
    }

    get averageRating() {
        const rating = getFieldValue(this.experience?.data, RATING_FIELD);
        return rating ? rating.toFixed(1) : '0.0';
    }

    get totalReviewCount() {
        return getFieldValue(this.experience?.data, TOTAL_REVIEWS_FIELD) || 0;
    }

    get averageStars() {
        return this.buildStars(Math.round(parseFloat(this.averageRating)));
    }

    get sortOptions() {
        return [
            { label: 'Newest First', value: 'newest' },
            { label: 'Oldest First', value: 'oldest' },
            { label: 'Highest Rated', value: 'highest' },
            { label: 'Lowest Rated', value: 'lowest' }
        ];
    }

    get sortedReviews() {
        if (!this.reviews) {
            return [];
        }
        const sorted = [...this.reviews];
        switch (this.sortBy) {
            case 'oldest':
                sorted.sort(
                    (a, b) => new Date(a.CreatedDate) - new Date(b.CreatedDate)
                );
                break;
            case 'highest':
                sorted.sort((a, b) => b.ratingValue - a.ratingValue);
                break;
            case 'lowest':
                sorted.sort((a, b) => a.ratingValue - b.ratingValue);
                break;
            default:
                sorted.sort(
                    (a, b) => new Date(b.CreatedDate) - new Date(a.CreatedDate)
                );
        }
        return sorted;
    }

    get hasReviews() {
        return this.sortedReviews.length > 0;
    }

    get hasNoReviews() {
        return this.reviews !== undefined && this.sortedReviews.length === 0;
    }

    get reviewCountLabel() {
        const count = this.totalReviewCount;
        if (count === 1) {
            return '1 review';
        }
        return `${count} reviews`;
    }

    handleSortChange(event) {
        this.sortBy = event.detail.value;
    }
}
