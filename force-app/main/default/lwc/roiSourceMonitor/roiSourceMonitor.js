import { LightningElement, wire } from 'lwc';
import getRevenueBySource from '@salesforce/apex/ManagerDashboardController.getRevenueBySource';

export default class RoiSourceMonitor extends LightningElement {
    @wire(getRevenueBySource) sources;

    get hasData() {
        return this.sources.data && this.sources.data.length > 0;
    }
}