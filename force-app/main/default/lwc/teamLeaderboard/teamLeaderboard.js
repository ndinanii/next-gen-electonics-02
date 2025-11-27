import { LightningElement, wire } from 'lwc';
import getTeamActivity from '@salesforce/apex/ManagerDashboardController.getTeamActivity';

export default class TeamLeaderboard extends LightningElement {
    @wire(getTeamActivity) teamData;

    get hasData() {
        return this.teamData.data && this.teamData.data.length > 0;
    }
}