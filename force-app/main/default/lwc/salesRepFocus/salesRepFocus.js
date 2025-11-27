import { LightningElement, wire } from 'lwc';
import getMyLeads from '@salesforce/apex/LeadActionController.getMyLeads';
import convertLead from '@salesforce/apex/LeadActionController.convertLead';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import { encodeDefaultFieldValues } from 'lightning/pageReferenceUtils';
import { NavigationMixin } from 'lightning/navigation';

export default class SalesRepFocus extends NavigationMixin(LightningElement) {
    @wire(getMyLeads) leads;

    get hasLeads() {
        return this.leads.data && this.leads.data.length > 0;
    }

    handleNavigate(event) {
        event.preventDefault();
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
        convertLead({ leadId })
            .then(() => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Lead converted successfully.',
                        variant: 'success'
                    })
                );
                return refreshApex(this.leads);
            })
            .catch(error => {
                const message =
                    (error && error.body && error.body.message) ||
                    (error && error.message) ||
                    'An unexpected error occurred during conversion.';
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error converting lead',
                        message,
                        variant: 'error'
                    })
                );
            });
    }

    handleLogCall(event) {
        const leadId = event.target.dataset.id;
        // Try standard Log a Call quick action for Lead if available
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__quickAction',
                attributes: {
                    apiName: 'Lead.LogACall'
                },
                state: {
                    recordId: leadId
                }
            });
        } catch (e) {
            // Fallback: open new Task with WhoId prefilled to the Lead
            const defaultValues = encodeDefaultFieldValues({
                WhoId: leadId,
                Subject: 'Call'
            });
            this[NavigationMixin.Navigate]({
                type: 'standard__objectPage',
                attributes: {
                    objectApiName: 'Task',
                    actionName: 'new'
                },
                state: {
                    defaultFieldValues: defaultValues
                }
            });
        }
    }
}
