import { LightningElement, wire, track } from 'lwc';
import getMyLeads from '@salesforce/apex/LeadActionController.getMyLeads';
import convertLead from '@salesforce/apex/LeadActionController.convertLead';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

export default class SalesRepFocus extends NavigationMixin(LightningElement) {
    @wire(getMyLeads) leads;

    get hasLeads() {
        return this.leads.data && this.leads.data.length > 0;
    }

    handleNavigate(event) {
        // Navigate to the standard Record Page
        const leadId = event.currentTarget.dataset.id;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: leadId,
                objectApiName: 'Lead',
                actionName: 'view'
            }
        });
    }

    handleConvert(event) {
        const leadId = event.target.dataset.id;
        convertLead({ leadId: leadId })
            .then(() => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Lead Converted to Opportunity!',
                        variant: 'success'
                    })
                );
                return refreshApex(this.leads); // Refresh list
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error converting lead',
                        message: error.body.message,
                        variant: 'error'
                    })
                );
            });
    }
}