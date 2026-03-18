import { LightningElement, wire, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { getPicklistValues } from 'lightning/uiObjectInfoApi';
import EXPERIENCE_TYPE_FIELD from '@salesforce/schema/Experience__c.Type__c';
import getExperiences from '@salesforce/apex/ExperienceController.getExperiences';

export default class ExperienceGallery extends NavigationMixin(
    LightningElement
) {
    @track experiences;
    type = '';
    types = [];
    pageNumber = 1;
    pageSize;
    totalItemCount;
    error;

    @wire(getPicklistValues, {
        recordTypeId: '012000000000000AAA',
        fieldApiName: EXPERIENCE_TYPE_FIELD
    })
    wiredTypes({ error, data }) {
        if (data) {
            this.types = [
                { label: 'All Types', value: '' },
                ...data.values.map((item) => ({
                    label: item.label,
                    value: item.value
                }))
            ];
            if (!this.type && data.values.length > 0) {
                this.type = data.values[0].value;
            }
        } else if (error) {
            this.error = error;
        }
    }

    @wire(getExperiences, { type: '$type', pageNumber: '$pageNumber' })
    wiredExperiences({ error, data }) {
        if (data) {
            this.pageSize = data.pageSize;
            this.totalItemCount = data.totalItemCount;
            this.experiences = data.records.map((record) => {
                const exp = { ...record };
                exp.ratingStars = this.buildStars(exp.Rating__c);
                exp.ratingDisplay = exp.Rating__c
                    ? `${exp.Rating__c.toFixed(1)}/5`
                    : 'No ratings';
                return exp;
            });
            this.error = undefined;
        } else if (error) {
            this.experiences = undefined;
            this.error = error;
        }
    }

    buildStars(rating) {
        const stars = [];
        const fullStars = Math.floor(rating || 0);
        const hasHalf = (rating || 0) - fullStars >= 0.5;
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars.push({ key: i, icon: 'utility:favorite', class: 'star' });
            } else if (i === fullStars + 1 && hasHalf) {
                stars.push({
                    key: i,
                    icon: 'utility:favorite',
                    class: 'star half'
                });
            } else {
                stars.push({
                    key: i,
                    icon: 'utility:favorite',
                    class: 'star empty'
                });
            }
        }
        return stars;
    }

    handleTypeChange(event) {
        this.type = event.detail.value;
        this.pageNumber = 1;
    }

    handleExperienceClick(event) {
        const experienceId = event.currentTarget.dataset.id;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: experienceId,
                actionName: 'view'
            }
        });
    }

    handlePreviousPage() {
        this.pageNumber = this.pageNumber - 1;
    }

    handleNextPage() {
        this.pageNumber = this.pageNumber + 1;
    }

    get hasExperiences() {
        return this.experiences && this.experiences.length > 0;
    }

    get hasNoExperiences() {
        return this.experiences && this.experiences.length === 0;
    }

    get isNotFirstPage() {
        return this.pageNumber > 1;
    }

    get isNotLastPage() {
        return this.pageNumber < this.totalPages;
    }

    get totalPages() {
        return Math.ceil(this.totalItemCount / this.pageSize);
    }

    get pageInfo() {
        return `Page ${this.pageNumber} of ${this.totalPages}`;
    }
}
