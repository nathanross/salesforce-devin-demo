import { LightningElement, api, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import getBookingsForContact from '@salesforce/apex/BookingController.getBookingsForContact';

const STATUS_ICONS = {
    Confirmed: 'utility:success',
    Canceled: 'utility:close',
    Completed: 'utility:check'
};

const STATUS_VARIANTS = {
    Confirmed: 'success',
    Canceled: 'error',
    Completed: 'inverse'
};

export default class GuestBookingHistory extends NavigationMixin(
    LightningElement
) {
    @api recordId;
    bookings;
    error;
    filter = 'all';

    @wire(getBookingsForContact, { contactId: '$recordId' })
    wiredBookings({ error, data }) {
        if (data) {
            this.bookings = data.map((booking) => {
                const b = { ...booking };
                b.statusIcon = STATUS_ICONS[b.Status__c] || 'utility:info';
                b.statusVariant = STATUS_VARIANTS[b.Status__c] || 'inverse';
                b.cardClass = b.Is_Canceled__c
                    ? 'booking-card canceled'
                    : 'booking-card';
                b.pictureUrl =
                    b.Session__r?.Experience__r?.Picture_URL__c || '';
                return b;
            });
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.bookings = undefined;
        }
    }

    get filterOptions() {
        return [
            { label: 'All Bookings', value: 'all' },
            { label: 'Confirmed', value: 'Confirmed' },
            { label: 'Completed', value: 'Completed' },
            { label: 'Canceled', value: 'Canceled' }
        ];
    }

    get filteredBookings() {
        if (!this.bookings) {
            return [];
        }
        if (this.filter === 'all') {
            return this.bookings;
        }
        return this.bookings.filter((b) => b.Status__c === this.filter);
    }

    get hasBookings() {
        return this.filteredBookings.length > 0;
    }

    get hasNoBookings() {
        return (
            this.bookings !== undefined && this.filteredBookings.length === 0
        );
    }

    get bookingCountLabel() {
        const count = this.filteredBookings.length;
        if (count === 1) {
            return '1 booking';
        }
        return `${count} bookings`;
    }

    get totalSpent() {
        if (!this.bookings) {
            return '$0.00';
        }
        const total = this.bookings
            .filter((b) => !b.Is_Canceled__c)
            .reduce((sum, b) => sum + (b.Total_Price__c || 0), 0);
        return `$${total.toFixed(2)}`;
    }

    handleFilterChange(event) {
        this.filter = event.detail.value;
    }

    handleBookingClick(event) {
        const bookingId = event.currentTarget.dataset.id;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: bookingId,
                actionName: 'view'
            }
        });
    }
}
